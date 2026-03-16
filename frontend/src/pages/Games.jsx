import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Games.css'

const games = [
  {
    id: 'memory',
    name: 'Memory Match',
    icon: '🧠',
    desc: 'Find all matching pairs of cards as quickly as possible!',
    color: '#00F5FF',
    path: '/games/memory',
    difficulty: 'Easy',
    players: '1 Player'
  },
  {
    id: 'reaction',
    name: 'Reaction Speed',
    icon: '⚡',
    desc: 'Click as fast as you can when the screen turns green!',
    color: '#A100FF',
    path: '/games/reaction',
    difficulty: 'Medium',
    players: '1 Player'
  },
  {
    id: 'math',
    name: 'Math Rush',
    icon: '🔢',
    desc: 'Solve math problems before time runs out!',
    color: '#FFD400',
    path: '/games/math',
    difficulty: 'Hard',
    players: '1 Player'
  }
]

export default function Games() {
  const { user } = useAuth()
  const username = user?.username || 'Player'

  return (
    <div className="games-page">
      <div className="games-header animate-in">
        <h1>🎮 Choose Your Game</h1>
        <p>Welcome back, {username}!</p>
      </div>

      <div className="games-list">
        {games.map((game, idx) => (
          <Link 
            to={game.path} 
            key={game.id} 
            className="game-item animate-in"
            style={{ '--delay': idx * 0.1 + 's', '--game-color': game.color }}
          >
            <div className="game-icon-wrapper">
              <span className="game-icon">{game.icon}</span>
            </div>
            <div className="game-info">
              <h2 className="game-title">{game.name}</h2>
              <p className="game-desc">{game.desc}</p>
              <div className="game-meta">
                <span className="meta-tag difficulty">{game.difficulty}</span>
                <span className="meta-tag">{game.players}</span>
              </div>
            </div>
            <div className="game-action">
              <span className="play-btn">▶</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
