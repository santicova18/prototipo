import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
  const { user, authLogout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    authLogout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="logo-icon">🐶</span>
        <Link to="/">Toby's Minigames</Link>
      </div>
      <div className="nav-links">
        <Link to="/games" className="nav-link">🎮 Games</Link>
        <Link to="/leaderboard" className="nav-link">🏆 Leaderboard</Link>
      </div>
      <div className="nav-auth">
        {user ? (
          <>
            <Link to="/profile" className="user-badge">
              <span className="user-avatar">{user.username?.[0]?.toUpperCase() || 'U'}</span>
              <span className="user-name">{user.username || 'User'}</span>
              <span className="user-score">{user.totalScore || 0} pts</span>
            </Link>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-nav">Login</Link>
            <Link to="/register" className="btn-nav btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  )
}
