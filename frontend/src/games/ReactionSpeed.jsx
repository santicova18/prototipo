import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { submitScore } from '../api'
import './Game.css'

const GAME_ID = 'reaction'
const GAME_NAME = 'Reaction Speed'
const ROUNDS = 5

export default function ReactionSpeed() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [gameState, setGameState] = useState('ready') // ready, waiting, click, won
  const [reactionTime, setReactionTime] = useState(null)
  const [times, setTimes] = useState([])
  const [round, setRound] = useState(0)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const startTimeRef = useRef(null)
  const timeoutRef = useRef(null)

  const startRound = () => {
    setGameState('waiting')
    const delay = 1500 + Math.random() * 3000
    timeoutRef.current = setTimeout(() => {
      startTimeRef.current = Date.now()
      setGameState('click')
    }, delay)
  }

  const startGame = () => {
    setTimes([])
    setRound(0)
    setReactionTime(null)
    startRound()
  }

  const handleClick = () => {
    if (gameState === 'waiting') {
      clearTimeout(timeoutRef.current)
      setReactionTime(null)
      setGameState('too-early')
      return
    }
    if (gameState === 'click' && startTimeRef.current) {
      const time = Date.now() - startTimeRef.current
      setReactionTime(time)
      setTimes(prev => [...prev, time])
      setRound(r => r + 1)
      if (round + 1 >= ROUNDS) {
        const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length)
        const score = Math.max(50, 500 - avg)
        handleWin(score)
      } else {
        setTimeout(startRound, 1000)
      }
      setGameState('result')
    }
  }

  const handleWin = async (score) => {
    setGameState('won')
    if (user) {
      try {
        await submitScore({ gameId: GAME_ID, gameName: GAME_NAME, points: score, level: Math.floor(score / 50) })
        setUser({ ...user, totalScore: user.totalScore + score, gamesPlayed: user.gamesPlayed + 1 })
      } catch (e) { console.error(e) }
    }
  }

  const getAverage = () => times.length ? Math.round(times.reduce((a,b) => a + b, 0) / times.length) : 0
  const getBest = () => times.length ? Math.min(...times) : 0

  if (!user && showAuthModal) {
    return (
      <div className="game-modal">
        <div className="modal-content">
          <h2>⚡ Sign In Required</h2>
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
        <h1>⚡ Reaction Speed</h1>
        <div className="game-stats">
          <span>Round: {round}/{ROUNDS}</span>
        </div>
      </div>

      {gameState === 'ready' && (
        <div className="game-start">
          <p>Click as fast as you can when the screen turns GREEN!</p>
          <p className="hint">Too early clicks count as a miss.</p>
          <button className="btn-play" onClick={startGame}>Start</button>
        </div>
      )}

      {(gameState === 'waiting' || gameState === 'click' || gameState === 'result' || gameState === 'too-early') && (
        <div 
          className={`reaction-area ${gameState}`}
          onClick={handleClick}
        >
          {gameState === 'waiting' && <span className="reaction-text">Wait for green...</span>}
          {gameState === 'click' && <span className="reaction-text click-now">CLICK NOW!</span>}
          {gameState === 'result' && reactionTime !== null && (
            <span className="reaction-text">{reactionTime}ms</span>
          )}
          {gameState === 'too-early' && <span className="reaction-text too-early">Too Early!</span>}
        </div>
      )}

      {gameState === 'won' && (
        <div className="game-won">
          <h2>🎯 All Rounds Complete!</h2>
          <div className="win-stats">
            <p>Average: <strong>{getAverage()}ms</strong></p>
            <p>Best: <strong>{getBest()}ms</strong></p>
            <p className="score-result">Score: <strong>{Math.max(50, 500 - getAverage())}</strong></p>
          </div>
          <button className="btn-play" onClick={startGame}>Play Again</button>
        </div>
      )}
    </div>
  )
}
