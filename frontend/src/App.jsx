import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Games from './pages/Games'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import MemoryMatch from './games/MemoryMatch'
import ReactionSpeed from './games/ReactionSpeed'
import MathRush from './games/MathRush'

function LoadingScreen() {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      background: '#0F0F14',
      color: '#FFD400',
      fontFamily: 'Orbitron, sans-serif'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1>🐶 Toby's Minigames</h1>
        <p>Loading...</p>
      </div>
    </div>
  )
}

function AppContent() {
  const { loading } = useAuth()
  
  if (loading) {
    return <LoadingScreen />
  }

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/games" element={<Games />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/games/memory" element={<MemoryMatch />} />
        <Route path="/games/reaction" element={<ReactionSpeed />} />
        <Route path="/games/math" element={<MathRush />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
