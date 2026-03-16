import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const register = (data) => api.post('/register', data)
export const login = (data) => api.post('/login', data)
export const getMe = () => api.get('/me')
export const submitScore = (data) => api.post('/scores', data)
export const getMyScores = () => api.get('/scores')
export const getLeaderboard = (gameId = '') =>
  api.get(`/leaderboard${gameId ? `?gameId=${gameId}` : ''}`)

export default api
