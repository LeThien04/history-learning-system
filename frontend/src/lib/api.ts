import axios from 'axios'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

// Auth
export const authLogin = (email: string, password: string) => api.post('/auth/login', { email, password })
export const authRegister = (username: string, email: string, password: string) => api.post('/auth/register', { username, email, password })
export const authMe = () => api.get('/auth/me')
export const authForgotPassword = (email: string) => api.post('/auth/forgot-password', { email })
export const authChangePassword = (currentPassword: string, newPassword: string) => api.post('/auth/change-password', { currentPassword, newPassword })

// Lessons
export const fetchLessons = () => api.get('/lessons')
export const fetchLesson = (id: number | string) => api.get(`/lessons/${id}`)
export const fetchLessonQuiz = (id: number | string, count?: number) =>
  api.get(`/lessons/${id}/quiz`, { params: count ? { count } : undefined })
export const markLessonComplete = (id: number | string) => api.post(`/lessons/${id}/complete`)

// Topics
export const fetchTopics = () => api.get('/topics')

// Quiz
export const submitQuizAnswers = (lessonId: number | string, answers: { questionId: number; answerId: number }[]) => api.post(`/quizzes/${lessonId}/submit`, { answers })
export const fetchQuizAttempts = (lessonId: number | string) => api.get(`/quizzes/${lessonId}/attempts`)

// Exams
export const fetchExams = () => api.get('/exams')
export const fetchExam = (id: number | string) => api.get(`/exams/${id}`)
export const fetchExamAttempts = (id: number | string) => api.get(`/exams/${id}/attempts`)
export const fetchExamAttemptDetail = (id: number | string) => api.get(`/exam-attempts/${id}`)
export const submitExamAnswers = (id: number | string, answers: { questionId: number; answerId: number }[], durationSeconds: number) =>
  api.post(`/exams/${id}/submit`, { answers, durationSeconds })

// Chatbot
export const askBot = (question: string) => api.post('/chatbot/ask', { question })
export const explainAnswer = (questionText: string, correctAnswer: string, wrongAnswer: string) =>
  api.post('/chatbot/explain-answer', { questionText, correctAnswer, wrongAnswer })

// User
export const fetchUserProfile = () => api.get('/user/me')
export const fetchUserProgress = () => api.get('/user/progress')
export const fetchUserBadges = () => api.get('/user/badges')
export const fetchUserXpHistory = () => api.get('/user/xp-history')
export const fetchLeaderboard = () => api.get('/user/leaderboard')
export const fetchPublicUserProfile = (id: number | string) => api.get(`/user/${id}/public`)

// Admin
export const fetchAdminStats = () => api.get('/admin/stats')
export const fetchAdminUsers = () => api.get('/admin/users')
export const fetchAdminUserProgress = () => api.get('/admin/user-progress')
export const fetchAdminXpHistory = () => api.get('/admin/xp-history')
export const fetchAdminBadges = () => api.get('/admin/badges')
export const createAdminBadge = (data: unknown) => api.post('/admin/badges', data)
export const updateAdminBadge = (id: number | string, data: unknown) => api.put(`/admin/badges/${id}`, data)
export const deleteAdminBadge = (id: number | string) => api.delete(`/admin/badges/${id}`)
export const fetchAdminExams = () => api.get('/admin/exams')
export const createAdminExam = (data: unknown) => api.post('/admin/exams', data)
export const updateAdminExam = (id: number | string, data: unknown) => api.put(`/admin/exams/${id}`, data)
export const deleteAdminExam = (id: number | string) => api.delete(`/admin/exams/${id}`)
export const fetchAdminExamQuestions = (id: number | string) => api.get(`/admin/exams/${id}/questions`)
export const createAdminExamQuestion = (id: number | string, data: unknown) => api.post(`/admin/exams/${id}/questions`, data)
export const deleteAdminExamQuestion = (id: number | string) => api.delete(`/admin/exam-questions/${id}`)
export const importAdminExamQuestions = (id: number | string, questionIds: number[]) => api.post(`/admin/exams/${id}/import-questions`, { questionIds })
export const fetchAdminExamAttempts = (id: number | string) => api.get(`/admin/exams/${id}/attempts`)
export const fetchAdminExamAttemptDetail = (id: number | string) => api.get(`/admin/exam-attempts/${id}`)
export const createAdminUser = (data: unknown) => api.post('/admin/users', data)
export const updateAdminUser = (id: number | string, data: unknown) => api.put(`/admin/users/${id}`, data)
export const deleteAdminUser = (id: number | string) => api.delete(`/admin/users/${id}`)
export const fetchAdminLessons = () => api.get('/admin/lessons')
export const createAdminLesson = (data: unknown) => api.post('/admin/lessons', data)
export const updateAdminLesson = (id: number | string, data: unknown) => api.put(`/admin/lessons/${id}`, data)
export const deleteAdminLesson = (id: number | string) => api.delete(`/admin/lessons/${id}`)
export const fetchAdminQuestions = (lessonId: number | string) => api.get(`/admin/lessons/${lessonId}/questions`)
export const generateAdminQuestions = (
  lessonId: number | string,
  count: number,
  additionalText?: string,
  urls?: string[],
) => api.post(`/admin/lessons/${lessonId}/generate-questions`, { count, additionalText, urls })
export const fetchAdminQuizAttempts = (lessonId: number | string) => api.get(`/admin/lessons/${lessonId}/quiz-attempts`)
export const createAdminQuestion = (data: unknown) => api.post('/admin/questions', data)
export const updateAdminQuestion = (id: number | string, data: unknown) => api.put(`/admin/questions/${id}`, data)
export const deleteAdminQuestion = (id: number | string) => api.delete(`/admin/questions/${id}`)
export const getAdminChunkStats = () => api.get('/admin/chunks/stats')
export const rebuildAdminChunks = () => api.post('/admin/chunks/rebuild')
export const rebuildAdminLessonChunks = (id: number | string) => api.post(`/admin/chunks/rebuild/${id}`)
export const fetchAdminTopics = () => api.get('/admin/topics')
export const fetchAdminLevels = () => api.get('/admin/levels')
export const createAdminLevel = (data: unknown) => api.post('/admin/levels', data)
export const updateAdminLevel = (id: number | string, data: unknown) => api.put(`/admin/levels/${id}`, data)
export const deleteAdminLevel = (id: number | string) => api.delete(`/admin/levels/${id}`)
export const uploadAdminFile = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export default api
