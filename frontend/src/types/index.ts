export interface User {
  id: number
  username: string
  email: string
  role: 'user' | 'admin'
  xp: number
  level: number
  createdAt: string
}

export interface Topic {
  id: number
  name: string
  description: string
  period: string
  orderIndex: number
  lessons?: Lesson[]
}

export interface Lesson {
  id: number
  topicId: number
  title: string
  slug: string
  content: string
  summary: string
  period: string
  year: number
  thumbnailUrl?: string
  linkVideos?: string[]
  linkImages?: string[]
  readingTime: number
  xpReward: number
  orderIndex: number
  topic?: Topic
  quiz?: Quiz
  progress?: UserProgress | null
  chunks?: LessonChunk[]
}

export interface LessonChunk {
  id: number
  lessonId: number
  content: string
  chunkIndex: number
  keywords: string
}

export interface Quiz {
  id: number
  lessonId: number
  title: string
  questions: Question[]
}

export interface Question {
  id: number
  quizId: number
  questionText: string
  explanation: string
  orderIndex: number
  xpReward: number
  answers: Answer[]
}

export interface Answer {
  id: number
  questionId: number
  answerText: string
  isCorrect?: boolean
}

export interface UserProgress {
  id: number
  userId: number
  lessonId: number
  lesson?: Pick<Lesson, 'id' | 'title' | 'year'>
  isCompleted: boolean
  completedAt?: string
  quizScore?: number
  quizCompleted: boolean
  quizCompletedAt?: string
}

export interface Badge {
  id: number
  name: string
  description: string
  icon: string
  conditionType: string
  conditionValue: number
  earnedCount?: number
}

export interface UserBadge {
  id: number
  badge: Badge
  earnedAt: string
}

export interface ChatSource {
  lessonId: number
  lessonTitle: string
  content: string
  chunkIndex: number
}

export interface RelatedLesson {
  id: number
  title: string
  slug: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: ChatSource[]
  relatedLessons?: RelatedLesson[]
  timestamp: Date
}

export interface QuizResult {
  attemptId: number
  score: number
  total: number
  xpEarned: number
  newBadges: Badge[]
  results: {
    questionId: number
    questionText: string
    xpReward: number
    selectedAnswer: string
    correctAnswer: string
    isCorrect: boolean
    explanation: string
  }[]
}

export interface QuizAttemptHistory {
  id: number
  userId: number
  lessonId: number
  quizId: number
  questionCount: number
  correctCount: number
  score: number
  xpEarned: number
  submittedAt: string
  answers?: {
    id: number
    isCorrect: boolean
    question?: Question
    selectedAnswer?: Answer
    correctAnswer?: Answer
  }[]
}

export interface AdminQuizAttempt {
  id: number
  userId: number
  username?: string
  email?: string
  lessonId: number
  quizId: number
  questionCount: number
  correctCount: number
  score: number
  xpEarned: number
  submittedAt: string
}

export interface XpTransaction {
  id: number
  userId: number
  amount: number
  balanceAfter: number
  sourceType: 'lesson_complete' | 'quiz_attempt' | 'exam_attempt' | 'admin_adjustment' | 'system'
  lessonId?: number
  quizAttemptId?: number
  description?: string
  createdAt: string
  user?: Pick<User, 'id' | 'username' | 'email'>
  lesson?: Pick<Lesson, 'id' | 'title' | 'year'>
  quizAttempt?: Pick<QuizAttemptHistory, 'id' | 'score' | 'correctCount' | 'questionCount'>
  examAttempt?: Pick<ExamAttemptHistory, 'id' | 'score' | 'correctCount' | 'questionCount' | 'xpEarned' | 'durationSeconds' | 'isValid' | 'submittedAt'> & {
    exam?: Pick<Exam, 'id' | 'title' | 'durationMinutes'>
  }
}

export interface Exam {
  id: number
  title: string
  description?: string
  durationMinutes: number
  isActive: boolean
  orderIndex: number
  questionCount?: number
  totalXp?: number
  questions?: ExamQuestion[]
}

export interface ExamQuestion {
  id: number
  examId: number
  questionText: string
  explanation?: string
  xpReward: number
  orderIndex: number
  answers: { id: number; questionId?: number; answerText: string; isCorrect?: boolean }[]
}

export interface ExamAttemptHistory {
  id: number
  userId: number
  examId: number
  questionCount: number
  correctCount: number
  score: number
  xpEarned: number
  durationSeconds: number
  isValid: boolean
  submittedAt: string
  user?: Pick<User, 'id' | 'username' | 'email'>
  answers?: {
    id: number
    isCorrect: boolean
    question?: ExamQuestion
    selectedAnswer?: { id: number; answerText: string }
    correctAnswer?: { id: number; answerText: string }
  }[]
}

export interface AdminStats {
  totalUsers: number
  totalLessons: number
  totalTopics: number
  totalQuizzes: number
  totalQuestions: number
  totalQuizSubmissions: number
  totalExams: number
  activeExams: number
  totalExamSubmissions: number
  validExamSubmissions: number
  completedLessons: number
  completedQuizzes: number
  totalXpAwarded: number
  totalXpTransactions: number
  totalBadges: number
  totalEarnedBadges: number
  averageUserXp: number
  averageQuizScore: number | null
  averageExamScore: number | null
  maxLevel: number
}

export interface LeaderboardEntry {
  id: number
  username: string
  xp: number
  level: number
}

export interface PublicUserProfile {
  user: Pick<User, 'id' | 'username' | 'xp' | 'level' | 'createdAt'>
  rank: number
  stats: {
    completedLessons: number
    quizCompleted: number
    quizAttempts: number
    averageQuizScore: number | null
    examAttempts: number
    averageExamScore: number | null
  }
  badges: UserBadge[]
  recentProgress: UserProgress[]
}

export interface LevelConfig {
  id: number
  level: number
  name: string
  minXp: number
}

export interface AdminUserLearningProgress {
  user: User
  totalLessons: number
  completedLessons: number
  completedQuizzes: number
  progressPercent: number
  averageQuizScore: number | null
  lessons: {
    lessonId: number
    lessonTitle: string
    lessonXpReward: number
    isCompleted: boolean
    completedAt?: string
    quizCompleted: boolean
    quizScore?: number
    quizCompletedAt?: string
  }[]
}
