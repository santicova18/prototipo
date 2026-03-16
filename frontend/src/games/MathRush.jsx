import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { submitScore } from '../api'
import './Game.css'

const GAME_ID = 'math'
const GAME_NAME = 'Math Rush'
const GAME_DURATION = 60

function generateProblem() {
  const ops = ['+', '-', '*']
  const op = ops[Math.floor(Math.random() * ops.length)]
  let a, b, answer
  if (op === '+') {
    a = Math.floor(Math.random() * 50) + 1
    b = Math.floor(Math.random() * 50) + 1
    answer = a + b
  } else if (op === '-') {
    a = Math.floor(Math.random() * 50) + 10
    b = Math.floor(Math.random() * a)
    answer = a - b
  } else {
    a = Math.floor(Math.random() * 10) + 2
    b = Math.floor(Math.random() * 10) + 2
    answer = a * b
  }
  const wrongAnswers = new Set()
  while (wrongAnswers.size < 3) {
    const wa = answer + Math.floor(Math.random() * 10) - 5
    if (wa !== answer && wa > 0) wrongAnswers.add(wa)
  }
  return {
    text: `${a} ${op} ${b} = ?`,
    answer,
    options: [...wrongAnswers, answer].sort(() => Math.random() - 0.5)
  }
}

export default function MathRush() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [gameState, setGameState] = useState('ready')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [problem, setProblem] = useState(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const timerRef = useRef(null)

  const startGame = () => {
    setScore(0)
    setTimeLeft(GAME_DURATION)
    setProblem(generateProblem())
    setGameState('playing')
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current)
          handleEnd()
          return 0
        }
        return t - 1
      })
    }, 1000)
  }

  const handleAnswer = (ans) => {
    if (!problem) return
    if (ans === problem.answer) {
      setScore(s => s + 10 + Math.floor(timeLeft / 10))
      setProblem(generateProblem())
    } else {
      setScore(s => Math.max(0, s - 5))
    }
  }

  const handleEnd = async () => {
    setGameState('won')
    if (user) {
      try {
        await submitScore({ gameId: GAME_ID, gameName: GAME_NAME, points: score, level: Math.floor(score / 100) })
        setUser({ ...user, totalScore: user.totalScore + score, gamesPlayed: user.gamesPlayed + 1 })
      } catch (e) { console.error(e) }
    }
  }

  useEffect(() => {
    return () => clearInterval(timerRef.current)
  }, [])

  if (!user && showAuthModal) {
    return (
      <div className="game-modal">
        <div className="modal-content">
          <h2>🔢 Sign In Required</h2>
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
        <h1>🔢 Math Rush</h1>
        <div className="game-stats">
          <span>⏱️ {timeLeft}s</span>
          <span>⭐ {score} pts</span>
        </div>
      </div>

      {gameState === 'ready' && (
        <div className="game-start">
          <p>Solve math problems before time runs out!</p>
          <p className="hint">+10 pts for correct, -5 for wrong</p>
          <button className="btn-play" onClick={startGame}>Start</button>
        </div>
      )}

      {gameState === 'playing' && problem && (
        <div className="math-game">
          <div className="problem-box">
            <span className="problem-text">{problem.text}</span>
          </div>
          <div className="options-grid">
            {problem.options.map((opt, idx) => (
              <button key={idx} className="option-btn" onClick={() => handleAnswer(opt)}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {gameState === 'won' && (
        <div className="game-won">
          <h2>⏱️ Time's Up!</h2>
          <div className="win-stats">
            <p>Final Score: <strong>{score}</strong></p>
            <p className="score-result">Points Earned: <strong>{score}</strong></p>
          </div>
          <button className="btn-play" onClick={startGame}>Play Again</button>
        </div>
      )}
    </div>
  )
}
