package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/rs/cors"
	"golang.org/x/crypto/bcrypt"
)

var jwtSecret = []byte("tobys-minigames-secret-2024")

// Models
type User struct {
	ID           string    `json:"id"`
	Username     string    `json:"username"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	CreatedAt    time.Time `json:"createdAt"`
	TotalScore   int       `json:"totalScore"`
	GamesPlayed  int       `json:"gamesPlayed"`
}

type Score struct {
	ID        string    `json:"id"`
	UserID    string    `json:"userId"`
	Username  string    `json:"username"`
	GameID    string    `json:"gameId"`
	GameName  string    `json:"gameName"`
	Points    int       `json:"points"`
	Level     int       `json:"level"`
	CreatedAt time.Time `json:"createdAt"`
}

type LeaderboardEntry struct {
	Rank        int    `json:"rank"`
	UserID      string `json:"userId"`
	Username    string `json:"username"`
	TotalScore  int    `json:"totalScore"`
	GamesPlayed int    `json:"gamesPlayed"`
	BestGame    string `json:"bestGame"`
}

// In-memory store
type Store struct {
	mu     sync.RWMutex
	users  map[string]*User  // id -> user
	byName map[string]string // username -> id
	scores []*Score
	nextID int
}

var store = &Store{
	users:  make(map[string]*User),
	byName: make(map[string]string),
	scores: []*Score{},
	nextID: 1,
}

func (s *Store) NewID() string {
	s.nextID++
	return fmt.Sprintf("%d", s.nextID)
}

// Handlers
type registerReq struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type loginReq struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

type submitScoreReq struct {
	GameID   string `json:"gameId"`
	GameName string `json:"gameName"`
	Points   int    `json:"points"`
	Level    int    `json:"level"`
}

type authResponse struct {
	Token string `json:"token"`
	User  *User  `json:"user"`
}

func respondJSON(w http.ResponseWriter, code int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(data)
}

func respondError(w http.ResponseWriter, code int, msg string) {
	respondJSON(w, code, map[string]string{"error": msg})
}

func generateToken(userID string) (string, error) {
	claims := jwt.MapClaims{
		"sub": userID,
		"exp": time.Now().Add(72 * time.Hour).Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(jwtSecret)
}

func getUserFromToken(r *http.Request) (*User, error) {
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" {
		return nil, fmt.Errorf("no token")
	}
	parts := strings.SplitN(authHeader, " ", 2)
	if len(parts) != 2 || parts[0] != "Bearer" {
		return nil, fmt.Errorf("invalid token format")
	}
	token, err := jwt.Parse(parts[1], func(t *jwt.Token) (interface{}, error) {
		return jwtSecret, nil
	})
	if err != nil || !token.Valid {
		return nil, fmt.Errorf("invalid token")
	}
	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, fmt.Errorf("invalid claims")
	}
	userID := fmt.Sprintf("%v", claims["sub"])
	store.mu.RLock()
	user, exists := store.users[userID]
	store.mu.RUnlock()
	if !exists {
		return nil, fmt.Errorf("user not found")
	}
	return user, nil
}

func handleRegister(w http.ResponseWriter, r *http.Request) {
	var req registerReq
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, 400, "Invalid request")
		return
	}
	if req.Username == "" || req.Password == "" {
		respondError(w, 400, "Username and password required")
		return
	}

	store.mu.Lock()
	if _, exists := store.byName[strings.ToLower(req.Username)]; exists {
		store.mu.Unlock()
		respondError(w, 409, "Username already taken")
		return
	}

	hash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), 10)
	user := &User{
		ID:           store.NewID(),
		Username:     req.Username,
		Email:        req.Email,
		PasswordHash: string(hash),
		CreatedAt:    time.Now(),
	}
	store.users[user.ID] = user
	store.byName[strings.ToLower(req.Username)] = user.ID
	store.mu.Unlock()

	token, _ := generateToken(user.ID)
	respondJSON(w, 201, authResponse{Token: token, User: user})
}

func handleLogin(w http.ResponseWriter, r *http.Request) {
	var req loginReq
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, 400, "Invalid request")
		return
	}

	store.mu.RLock()
	id, exists := store.byName[strings.ToLower(req.Username)]
	var user *User
	if exists {
		user = store.users[id]
	}
	store.mu.RUnlock()

	if !exists || bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)) != nil {
		respondError(w, 401, "Invalid username or password")
		return
	}

	token, _ := generateToken(user.ID)
	respondJSON(w, 200, authResponse{Token: token, User: user})
}

func handleMe(w http.ResponseWriter, r *http.Request) {
	user, err := getUserFromToken(r)
	if err != nil {
		respondError(w, 401, "Unauthorized")
		return
	}
	respondJSON(w, 200, user)
}

func handleSubmitScore(w http.ResponseWriter, r *http.Request) {
	user, err := getUserFromToken(r)
	if err != nil {
		respondError(w, 401, "Unauthorized")
		return
	}
	var req submitScoreReq
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, 400, "Invalid request")
		return
	}

	store.mu.Lock()
	score := &Score{
		ID:        store.NewID(),
		UserID:    user.ID,
		Username:  user.Username,
		GameID:    req.GameID,
		GameName:  req.GameName,
		Points:    req.Points,
		Level:     req.Level,
		CreatedAt: time.Now(),
	}
	store.scores = append(store.scores, score)
	user.TotalScore += req.Points
	user.GamesPlayed++
	store.mu.Unlock()

	respondJSON(w, 201, score)
}

func handleLeaderboard(w http.ResponseWriter, r *http.Request) {
	gameID := r.URL.Query().Get("gameId")

	store.mu.RLock()
	defer store.mu.RUnlock()

	// Aggregate by user
	type userStats struct {
		TotalScore  int
		GamesPlayed int
		BestGame    string
	}
	stats := make(map[string]*userStats)
	names := make(map[string]string)

	for _, s := range store.scores {
		if gameID != "" && s.GameID != gameID {
			continue
		}
		if _, ok := stats[s.UserID]; !ok {
			stats[s.UserID] = &userStats{}
		}
		stats[s.UserID].TotalScore += s.Points
		stats[s.UserID].GamesPlayed++
		if stats[s.UserID].BestGame == "" {
			stats[s.UserID].BestGame = s.GameName
		}
		names[s.UserID] = s.Username
	}

	// Build entries
	var entries []LeaderboardEntry
	for uid, st := range stats {
		entries = append(entries, LeaderboardEntry{
			UserID:      uid,
			Username:    names[uid],
			TotalScore:  st.TotalScore,
			GamesPlayed: st.GamesPlayed,
			BestGame:    st.BestGame,
		})
	}
	sort.Slice(entries, func(i, j int) bool {
		return entries[i].TotalScore > entries[j].TotalScore
	})
	for i := range entries {
		entries[i].Rank = i + 1
	}

	respondJSON(w, 200, entries)
}

func handleUserScores(w http.ResponseWriter, r *http.Request) {
	user, err := getUserFromToken(r)
	if err != nil {
		respondError(w, 401, "Unauthorized")
		return
	}

	store.mu.RLock()
	var userScores []*Score
	for _, s := range store.scores {
		if s.UserID == user.ID {
			userScores = append(userScores, s)
		}
	}
	store.mu.RUnlock()

	sort.Slice(userScores, func(i, j int) bool {
		return userScores[i].CreatedAt.After(userScores[j].CreatedAt)
	})
	respondJSON(w, 200, userScores)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/register", handleRegister)
	mux.HandleFunc("/api/login", handleLogin)
	mux.HandleFunc("/api/me", handleMe)
	mux.HandleFunc("/api/scores", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodPost:
			handleSubmitScore(w, r)
		case http.MethodGet:
			handleUserScores(w, r)
		default:
			respondError(w, 405, "Method not allowed")
		}
	})
	mux.HandleFunc("/api/leaderboard", handleLeaderboard)

	handler := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://localhost:3000"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Authorization", "Content-Type"},
		AllowCredentials: true,
	}).Handler(mux)

	fmt.Println("🐶 Toby's Minigames backend running on :8080")
	log.Fatal(http.ListenAndServe(":8080", handler))
}
