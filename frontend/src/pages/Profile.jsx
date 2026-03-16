import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMyScores } from '../api'
import './Profile.css'

export default function Profile() {
  const { user } = useAuth()
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      getMyScores()
        .then(r => setScores(r.data))
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [user])

  if (!user) return null

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  }

  const getGameIcon = (gameId) => {
    const icons = { memory: '🧠', reaction: '⚡', math: '🔢' }
    return icons[gameId] || '🎮'
  }

  return (
    <div className="profile-page">
      <div className="profile-header animate-in">
        <div className="profile-avatar">
          {user.username[0].toUpperCase()}
        </div>
        <div className="profile-info">
          <h1>{user.username}</h1>
          <p>Playing since {new Date(user.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="stats-grid animate-in">
        <div className="stat-card">
          <span className="stat-icon">⭐</span>
          <span className="stat-value">{user.totalScore.toLocaleString()}</span>
          <span className="stat-label">Total Score</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🎮</span>
          <span className="stat-value">{user.gamesPlayed}</span>
          <span className="stat-label">Games Played</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">📊</span>
          <span className="stat-value">
            {user.gamesPlayed > 0 ? Math.round(user.totalScore / user.gamesPlayed) : 0}
          </span>
          <span className="stat-label">Avg Score</span>
        </div>
      </div>

      <div className="recent-scores animate-in">
        <h2>📜 Recent Games</h2>
        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : scores.length === 0 ? (
          <p className="empty-text">No games played yet. Start playing!</p>
        ) : (
          <div className="scores-list">
            {scores.slice(0, 10).map((score) => (
              <div key={score.id} className="score-row">
                <span className="score-icon">{getGameIcon(score.gameId)}</span>
                <span className="score-game">{score.gameName}</span>
                <span className="score-points">+{score.points} pts</span>
                <span className="score-date">{formatDate(score.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
