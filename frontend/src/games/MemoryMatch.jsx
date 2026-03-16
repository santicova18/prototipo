import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { submitScore } from '../api'
import './Game.css'

const emojis = ['🐶', '🐱', '🦊', '🐰', '🐼', '🦁', '🐸', '🦋']
const GAME_ID = 'memory'
const GAME_NAME = 'Memory Match'

export default function MemoryMatch() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [cards, setCards] = useState([])
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)
  const [gameState, setGameState] = useState('ready') // ready, playing, won
  const [time, setTime] = useState(0)
  const [showAuthModal, setShowAuthModal] = useState(false)

  const shuffle = useCallback(() => {
    const pairs = [...emojis, ...emojis]
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]]
    }
    return pairs.map((emoji, idx) => ({ id: idx, emoji, matched: false }))
  }, [])

  const startGame = () => {
    setCards(shuffle())
    setFlipped([])
    setMatched([])
    setMoves(0)
    setTime(0)
    setGameState('playing')
  }

  useEffect(() => {
    if (gameState === 'playing') {
      const timer = setInterval(() => setTime(t => t + 1), 1000)
      return () => clearInterval(timer)
    }
  }, [gameState])

  useEffect(() => {
    if (flipped.length === 2) {
      const [a, b] = flipped
      if (cards[a].emoji === cards[b].emoji) {
        setMatched(prev => [...prev, cards[a].emoji])
        setFlipped([])
        if (matched.length + 1 === emojis.length) {
          const baseScore = 1000 - (moves * 10) - (time * 2)
          const finalScore = Math.max(100, baseScore)
          handleWin(finalScore)
        }
      } else {
        setTimeout(() => setFlipped([]), 800)
      }
      setMoves(m => m + 1)
    }
  }, [flipped])

  const handleWin = async (score) => {
    setGameState('won')
    if (user) {
      try {
        await submitScore({ gameId: GAME_ID, gameName: GAME_NAME, points: score, level: Math.floor(score / 100) })
        setUser({ ...user, totalScore: user.totalScore + score, gamesPlayed: user.gamesPlayed + 1 })
      } catch (e) { console.error(e) }
    }
  }

  const handleCardClick = (idx) => {
    if (!user) { setShowAuthModal(true); return }
    if (flipped.length < 2 && !flipped.includes(idx) && !matched.includes(cards[idx].emoji)) {
      setFlipped(prev => [...prev, idx])
    }
  }

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`

  if (!user && showAuthModal) {
    return (
      <div className="game-modal">
        <div className="modal-content">
          <h2>🎮 Sign In Required</h2>
          <p>Create an account to save your score!</p>
          <div className="modal-actions">
            <button onClick={() => navigate('/login')}>Login</button>
            <button onClick={() => navigate('/register')}>Sign Up</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <button className="back-btn" onClick={() => navigate('/games')}>← Back</button>
        <h1>🧠 Memory Match</h1>
        <div className="game-stats">
          <span>⏱️ {formatTime(time)}</span>
          <span>🔄 {moves} moves</span>
        </div>
      </div>

      {gameState === 'ready' && (
        <div className="game-start">
          <p>Find all matching pairs as fast as you can!</p>
          <button className="btn-play" onClick={startGame}>Start Game</button>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="cards-grid">
          {cards.map((card, idx) => (
            <button
              key={card.id}
              className={`card ${flipped.includes(idx) || matched.includes(card.emoji) ? 'flipped' : ''} ${matched.includes(card.emoji) ? 'matched' : ''}`}
              onClick={() => handleCardClick(idx)}
              disabled={matched.includes(card.emoji)}
            >
              <div className="card-inner">
                <div className="card-front">?</div>
                <div className="card-back">{card.emoji}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {gameState === 'won' && (
        <div className="game-won">
          <h2>🎉 You Won!</h2>
          <div className="win-stats">
            <p>Time: <strong>{formatTime(time)}</strong></p>
            <p>Moves: <strong>{moves}</strong></p>
            <p className="score-result">Score: <strong>{Math.max(100, 1000 - (moves * 10) - (time * 2))}</strong></p>
          </div>
          <button className="btn-play" onClick={startGame}>Play Again</button>
        </div>
      )}
    </div>
  )
}
