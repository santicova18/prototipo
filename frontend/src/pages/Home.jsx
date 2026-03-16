import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Home.css'

const games = [
  {
    id: 'memory',
    name: 'Memory Match',
    icon: '🧠',
    desc: 'Find all matching pairs!',
    color: '#00F5FF',
    path: '/games/memory'
  },
  {
    id: 'reaction',
    name: 'Reaction Speed',
    icon: '⚡',
    desc: 'Test your reflexes!',
    color: '#A100FF',
    path: '/games/reaction'
  },
  {
    id: 'math',
    name: 'Math Rush',
    icon: '🔢',
    desc: 'Solve math problems fast!',
    color: '#FFD400',
    path: '/games/math'
  }
]

export default function Home() {
  const { user } = useAuth()
  const username = user?.username || null

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content animate-in">
          <h1 className="hero-title">
            🐶 Welcome to <span className="highlight">Toby's</span> Minigames
          </h1>
          <p className="hero-subtitle">
            {username 
              ? `Welcome back, ${username}! Let's play some games!` 
              : 'Play epic minigames, compete with friends, climb the leaderboards!'
            }
          </p>
          <div className="hero-actions">
            {!user && (
              <Link to="/register" className="btn-hero btn-primary">
                Start Playing Free
              </Link>
            )}
            <Link to="/games" className="btn-hero">
              Browse Games
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-cards">
            {games.map((g, i) => (
              <div key={g.id} className="float-card" style={{ '--delay': i * 0.2 + 's', '--color': g.color }}>
                <span className="float-icon">{g.icon}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="games-showcase">
        <h2 className="section-title">🔥 Popular Games</h2>
        <div className="games-grid">
          {games.map((game) => (
            <Link to={game.path} key={game.id} className="game-card" style={{ '--game-color': game.color }}>
              <div className="game-icon">{game.icon}</div>
              <h3 className="game-name">{game.name}</h3>
              <p className="game-desc">{game.desc}</p>
              <div className="game-play">Play Now →</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="features">
        <div className="feature">
          <span className="feature-icon">🏆</span>
          <h3>Leaderboards</h3>
          <p>Compete globally and become #1!</p>
        </div>
        <div className="feature">
          <span className="feature-icon">⚡</span>
          <h3>Instant Play</h3>
          <p>No downloads, play right away!</p>
        </div>
        <div className="feature">
          <span className="feature-icon">🎯</span>
          <h3>Daily Challenges</h3>
          <p>New challenges every day!</p>
        </div>
      </section>
    </div>
  )
}
