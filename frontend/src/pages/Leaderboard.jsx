import { useState, useEffect } from 'react'
import { getLeaderboard } from '../api'
import './Leaderboard.css'

export default function Leaderboard() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    loadLeaderboard()
  }, [filter])

  const loadLeaderboard = async () => {
    setLoading(true)
    try {
      const { data } = await getLeaderboard(filter)
      setEntries(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getRankStyle = (rank) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return rank
  }

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header animate-in">
        <h1>🏆 Leaderboard</h1>
        <p>Top players across all games</p>
      </div>

      <div className="filter-bar">
        <button 
          className={`filter-btn ${filter === '' ? 'active' : ''}`}
          onClick={() => setFilter('')}
        >
          All Games
        </button>
        <button 
          className={`filter-btn ${filter === 'memory' ? 'active' : ''}`}
          onClick={() => setFilter('memory')}
        >
          🧠 Memory
        </button>
        <button 
          className={`filter-btn ${filter === 'reaction' ? 'active' : ''}`}
          onClick={() => setFilter('reaction')}
        >
          ⚡ Reaction
        </button>
        <button 
          className={`filter-btn ${filter === 'math' ? 'active' : ''}`}
          onClick={() => setFilter('math')}
        >
          🔢 Math
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading leaderboard...</div>
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🎮</span>
          <p>No scores yet. Be the first to play!</p>
        </div>
      ) : (
        <div className="leaderboard-table animate-in">
          {entries.map((entry, idx) => (
            <div 
              key={entry.userId} 
              className={`leaderboard-row rank-${entry.rank <= 3 ? entry.rank : 'other'}`}
              style={{ '--delay': idx * 0.05 + 's' }}
            >
              <div className="rank-cell">
                <span className="rank-num">{getRankStyle(entry.rank)}</span>
              </div>
              <div className="player-cell">
                <div className="player-avatar">
                  {entry.username[0].toUpperCase()}
                </div>
                <span className="player-name">{entry.username}</span>
              </div>
              <div className="score-cell">
                <span className="score-value">{entry.totalScore.toLocaleString()}</span>
                <span className="score-label">points</span>
              </div>
              <div className="games-cell">
                <span>{entry.gamesPlayed}</span>
                <span className="games-label">games</span>
              </div>
              <div className="best-cell">
                <span className="best-game">{entry.bestGame || '-'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
