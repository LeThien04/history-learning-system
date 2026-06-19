'use client'

import { Fragment, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import XPProgressBar from '@/components/XPProgressBar'
import BadgeCard from '@/components/BadgeCard'
import { authChangePassword, fetchUserProgress, fetchUserBadges, fetchLeaderboard, fetchQuizAttempts, fetchUserXpHistory, fetchExamAttemptDetail } from '@/lib/api'
import { UserProgress, UserBadge, LeaderboardEntry, QuizAttemptHistory, XpTransaction, ExamAttemptHistory } from '@/types'
import { Trophy, BookOpen, CheckCircle, Star, Award, TrendingUp, Calendar, Lock, AlertCircle, Save, History, XCircle } from 'lucide-react'

export default function ProfilePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [progress, setProgress] = useState<UserProgress[]>([])
  const [badges, setBadges] = useState<UserBadge[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [xpHistory, setXpHistory] = useState<XpTransaction[]>([])
  const [fetching, setFetching] = useState(true)
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [openLessonId, setOpenLessonId] = useState<number | null>(null)
  const [attemptsByLesson, setAttemptsByLesson] = useState<Record<number, QuizAttemptHistory[]>>({})
  const [loadingAttempts, setLoadingAttempts] = useState<number | null>(null)
  const [examAttemptDetails, setExamAttemptDetails] = useState<Record<number, ExamAttemptHistory>>({})
  const [openExamAttemptId, setOpenExamAttemptId] = useState<number | null>(null)
  const [loadingExamAttemptId, setLoadingExamAttemptId] = useState<number | null>(null)

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      Promise.all([fetchUserProgress(), fetchUserBadges(), fetchLeaderboard(), fetchUserXpHistory()])
        .then(([pRes, bRes, lbRes, xpRes]) => {
          setProgress(pRes.data)
          setBadges(bRes.data)
          setLeaderboard(lbRes.data)
          setXpHistory(xpRes.data)
        })
        .finally(() => setFetching(false))
    }
  }, [user])

  if (loading || !user) return <LoadingScreen />

  const completed = progress.filter((p) => p.isCompleted).length
  const quizDone = progress.filter((p) => p.quizCompleted).length
  const avgScore = quizDone > 0
    ? Math.round(progress.filter((p) => p.quizCompleted && p.quizScore !== null).reduce((sum, p) => sum + (p.quizScore || 0), 0) / quizDone)
    : null
  const avgScore10 = avgScore !== null ? toScore10(avgScore) : null
  const examTransactions = xpHistory.filter((item) => item.sourceType === 'exam_attempt' && item.examAttempt)
  const examDone = examTransactions.length
  const avgExamScore = examDone > 0
    ? Math.round(examTransactions.reduce((sum, item) => sum + (item.examAttempt?.score || 0), 0) / examDone)
    : null
  const avgExamScore10 = avgExamScore !== null ? toScore10(avgExamScore) : null
  const myRank = leaderboard.findIndex((e) => e.id === user.id) + 1

  const memberSince = new Date(user.createdAt).toLocaleDateString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Xác nhận mật khẩu mới không khớp')
      return
    }

    setPasswordLoading(true)
    try {
      const res = await authChangePassword(passwordForm.currentPassword, passwordForm.newPassword)
      setPasswordSuccess(res.data.message || 'Đổi mật khẩu thành công')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
      setPasswordError(Array.isArray(msg) ? msg.join(', ') : msg || 'Không thể đổi mật khẩu')
    } finally {
      setPasswordLoading(false)
    }
  }

  const toggleQuizHistory = async (lessonId: number) => {
    if (openLessonId === lessonId) {
      setOpenLessonId(null)
      return
    }
    setOpenLessonId(lessonId)
    if (attemptsByLesson[lessonId]) return
    setLoadingAttempts(lessonId)
    try {
      const res = await fetchQuizAttempts(lessonId)
      setAttemptsByLesson((prev) => ({ ...prev, [lessonId]: res.data }))
    } finally {
      setLoadingAttempts(null)
    }
  }

  const toggleExamAttempt = async (attemptId?: number) => {
    if (!attemptId) return
    if (openExamAttemptId === attemptId) {
      setOpenExamAttemptId(null)
      return
    }
    setOpenExamAttemptId(attemptId)
    if (examAttemptDetails[attemptId]) return
    setLoadingExamAttemptId(attemptId)
    try {
      const res = await fetchExamAttemptDetail(attemptId)
      setExamAttemptDetails((prev) => ({ ...prev, [attemptId]: res.data }))
    } finally {
      setLoadingExamAttemptId(null)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="absolute right-0 top-0 h-full w-1/4 pointer-events-none select-none flex items-center justify-end pr-8 text-[10rem] font-bold text-amber-200/10">★</div>

        <div className="relative max-w-5xl mx-auto px-4 py-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-red-900 shadow-lg" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '3px solid rgba(255, 250, 236, 0.7)', boxShadow: '0 8px 24px rgba(120, 53, 15, 0.3)' }}>
                {user.username[0].toUpperCase()}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <h1 className="font-playfair text-3xl font-bold text-amber-50 mb-1">{user.username}</h1>
              <p className="text-amber-100/80 text-sm mb-4 flex items-center gap-2 justify-center sm:justify-start">
                <Calendar size={13} />
                Tham gia từ {memberSince}
              </p>
              <div className="max-w-sm">
                <XPProgressBar xp={user.xp} level={user.level} showDetails />
              </div>
            </div>

            {/* Rank */}
            {myRank > 0 && (
              <div className="text-center px-6 py-4 rounded-xl" style={{ background: 'rgba(255, 250, 236, 0.15)', border: '1px solid rgba(252, 211, 77, 0.4)', backdropFilter: 'blur(4px)' }}>
                <p className="text-amber-200/80 text-xs font-semibold uppercase tracking-wide mb-1">Xếp hạng</p>
                <p className="font-playfair text-3xl font-bold text-amber-50">#{myRank}</p>
                <p className="text-amber-200/70 text-xs mt-1">/ {leaderboard.length} người</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 flex-1 w-full">
        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-10">
          <StatCard icon={<BookOpen size={20} />} value={completed} label="Bài đã học" color="#B91C1C" />
          <StatCard icon={<CheckCircle size={20} />} value={quizDone} label="Quiz hoàn thành" color="#B45309" />
          <StatCard icon={<Star size={20} fill="currentColor" />} value={user.xp} label="Điểm XP" color="#D97706" unit="XP" />
          {avgScore10 !== null && (
            <StatCard icon={<TrendingUp size={20} />} value={`${avgScore10}/10`} label="Điểm quiz TB" color="#7F1D1D" />
          )}
          <StatCard icon={<Award size={20} />} value={examDone} label="Bài kiểm tra" color="#92400E" />
          {avgExamScore10 !== null && (
            <StatCard icon={<TrendingUp size={20} />} value={`${avgExamScore10}/10`} label="Điểm kiểm tra TB" color="#78350F" />
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Badges */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-5">
              <Award size={18} className="text-red-800" />
              <h2 className="font-playfair font-bold text-red-900 text-xl">Thành tích đạt được</h2>
              {badges.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs text-amber-800 font-semibold" style={{ background: '#FEF3C7', border: '1px solid rgba(217, 119, 6, 0.4)' }}>
                  {badges.length}
                </span>
              )}
            </div>
            {fetching ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {[...Array(4)].map((_, i) => <div key={i} className="h-28 rounded-xl animate-pulse" style={{ background: 'rgba(180, 83, 9, 0.1)' }} />)}
              </div>
            ) : badges.length === 0 ? (
              <div className="dark-card rounded-xl p-8 text-center">
                <div className="text-5xl mb-3 opacity-40">🏅</div>
                <p className="text-red-900 font-playfair">Chưa có thành tích nào</p>
                <p className="text-stone-500 text-xs mt-1">Hoàn thành bài học và quiz để nhận badge</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {badges.map((ub) => <BadgeCard key={ub.id} userBadge={ub} size="md" />)}
              </div>
            )}

            <ProgressHistory
              progress={progress}
              openLessonId={openLessonId}
              attemptsByLesson={attemptsByLesson}
              loadingAttempts={loadingAttempts}
              onToggleQuizHistory={toggleQuizHistory}
            />
            <ExamHistoryPanel
              transactions={examTransactions}
              openAttemptId={openExamAttemptId}
              loadingAttemptId={loadingExamAttemptId}
              details={examAttemptDetails}
              onToggleDetail={toggleExamAttempt}
            />
            <XpHistoryPanel transactions={xpHistory} />
          </div>

          {/* Leaderboard */}
          <div className="space-y-8 lg:sticky lg:top-4">
            <div>
            <div className="flex items-center gap-2 mb-5">
              <Trophy size={18} className="text-red-800" />
              <h2 className="font-playfair font-bold text-red-900 text-xl">Bảng xếp hạng</h2>
            </div>
            <div className="dark-card rounded-xl overflow-hidden">
              {leaderboard.slice(0, 10).map((entry, i) => (
                <Link
                  key={entry.id}
                  href={`/users/${entry.id}`}
                  className={`flex items-center gap-3 px-4 py-3 ${i < leaderboard.length - 1 ? 'border-b' : ''} ${entry.id === user.id ? 'bg-amber-200/50' : ''}`}
                  style={{ borderColor: 'rgba(180, 83, 9, 0.18)' }}
                >
                  <span className="w-7 text-sm font-bold text-center">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : <span className="text-stone-500">{i + 1}</span>}
                  </span>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-amber-50 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #B91C1C, #7F1D1D)' }}>
                    {entry.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${entry.id === user.id ? 'text-red-900 font-bold' : 'text-stone-800'}`}>
                      {entry.username} {entry.id === user.id && '(bạn)'}
                    </p>
                    <p className="text-stone-500 text-xs">Lv.{entry.level}</p>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-700 text-xs font-semibold">
                    <Star size={10} fill="currentColor" />
                    {entry.xp}
                  </div>
                </Link>
              ))}
            </div>
            </div>

            <div>
            <div className="flex items-center gap-2 mb-5">
              <Lock size={18} className="text-red-800" />
              <h2 className="font-playfair font-bold text-red-900 text-xl">Đổi mật khẩu</h2>
            </div>
            <form onSubmit={handleChangePassword} className="dark-card rounded-xl p-5 space-y-4">
              {passwordError && (
                <div className="alert-error flex items-start gap-2 p-3 rounded-lg text-xs">
                  <AlertCircle size={14} className="flex-shrink-0 mt-0.5" /> {passwordError}
                </div>
              )}
              {passwordSuccess && (
                <div className="alert-success flex items-start gap-2 p-3 rounded-lg text-xs">
                  <CheckCircle size={14} className="flex-shrink-0 mt-0.5" /> {passwordSuccess}
                </div>
              )}

              <PasswordField
                label="Mật khẩu hiện tại"
                value={passwordForm.currentPassword}
                onChange={(value) => setPasswordForm((prev) => ({ ...prev, currentPassword: value }))}
              />
              <PasswordField
                label="Mật khẩu mới"
                value={passwordForm.newPassword}
                onChange={(value) => setPasswordForm((prev) => ({ ...prev, newPassword: value }))}
                minLength={6}
              />
              <PasswordField
                label="Xác nhận mật khẩu mới"
                value={passwordForm.confirmPassword}
                onChange={(value) => setPasswordForm((prev) => ({ ...prev, confirmPassword: value }))}
                minLength={6}
              />
              <button type="submit" disabled={passwordLoading} className="btn-gold w-full flex items-center justify-center gap-2 text-sm disabled:opacity-60">
                {passwordLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                {passwordLoading ? 'Đang lưu...' : 'Lưu mật khẩu mới'}
              </button>
            </form>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

function ProgressHistory({
  progress,
  openLessonId,
  attemptsByLesson,
  loadingAttempts,
  onToggleQuizHistory,
}: {
  progress: UserProgress[]
  openLessonId: number | null
  attemptsByLesson: Record<number, QuizAttemptHistory[]>
  loadingAttempts: number | null
  onToggleQuizHistory: (lessonId: number) => void
}) {
  if (progress.length === 0) return null

  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-5">
        <BookOpen size={18} className="text-red-800" />
        <h2 className="font-playfair font-bold text-red-900 text-xl">Tiến độ bài học</h2>
      </div>
      <div className="dark-card rounded-xl overflow-hidden">
        <div className="max-h-[520px] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10">
              <tr style={{ borderBottom: '1px solid rgba(180, 83, 9, 0.25)', background: 'rgba(245, 230, 200, 0.95)' }}>
                <th className="text-left px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Bài học</th>
                <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Trạng thái</th>
                <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Quiz</th>
                <th className="text-right px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Ngày hoàn thành</th>
              </tr>
            </thead>
            <tbody>
              {progress.map((p, i) => (
                <Fragment key={p.id}>
                  <tr style={{ borderBottom: i < progress.length - 1 ? '1px solid rgba(180, 83, 9, 0.15)' : 'none' }}>
                    <td className="px-4 py-3 text-stone-800 text-xs">{p.lesson?.title || `Bài #${p.lessonId}`}</td>
                    <td className="px-4 py-3 text-center">
                      {p.isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-semibold"><CheckCircle size={11} /> Đã học</span>
                      ) : (
                        <span className="text-stone-500 text-xs">Chưa học</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {p.quizCompleted ? (
                        <button
                          type="button"
                          onClick={() => onToggleQuizHistory(p.lessonId)}
                          className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                          style={{ color: (p.quizScore || 0) >= 70 ? '#15803d' : '#b91c1c' }}
                        >
                          <History size={11} /> {toScore10(p.quizScore || 0)}/10
                        </button>
                      ) : (
                        <span className="text-stone-400 text-xs">–</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-stone-500 text-xs">
                      {p.completedAt ? new Date(p.completedAt).toLocaleDateString('vi-VN') : '–'}
                    </td>
                  </tr>
                  {openLessonId === p.lessonId && (
                    <tr>
                      <td colSpan={4} className="px-4 py-4 bg-amber-50/70">
                        <QuizAttemptList
                          attempts={attemptsByLesson[p.lessonId] || []}
                          loading={loadingAttempts === p.lessonId}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function XpHistoryPanel({ transactions }: { transactions: XpTransaction[] }) {
  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-5">
        <Star size={18} className="text-red-800" fill="currentColor" />
        <h2 className="font-playfair font-bold text-red-900 text-xl">Lịch sử XP</h2>
      </div>
      <div className="dark-card rounded-xl overflow-hidden">
        {transactions.length === 0 ? (
          <p className="p-5 text-stone-500 text-sm">Chưa có lịch sử cộng XP.</p>
        ) : (
          <div className="max-h-[420px] overflow-y-auto">
            {transactions.map((item, index) => (
              <div
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 px-4 py-3"
                style={{ borderBottom: index < transactions.length - 1 ? '1px solid rgba(180, 83, 9, 0.15)' : 'none' }}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-red-900">{xpSourceLabel(item)}</p>
                  <p className="text-xs text-stone-600">{item.description || item.lesson?.title || 'Cộng XP hệ thống'}</p>
                  <p className="text-xs text-stone-400 mt-1">{new Date(item.createdAt).toLocaleString('vi-VN')}</p>
                </div>
                <div className="text-right">
                  <p className="font-playfair text-lg font-bold text-amber-700">+{item.amount} XP</p>
                  <p className="text-xs text-stone-500">Sau cộng: {item.balanceAfter} XP</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ExamHistoryPanel({
  transactions,
  openAttemptId,
  loadingAttemptId,
  details,
  onToggleDetail,
}: {
  transactions: XpTransaction[]
  openAttemptId: number | null
  loadingAttemptId: number | null
  details: Record<number, ExamAttemptHistory>
  onToggleDetail: (attemptId?: number) => void
}) {
  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-5">
        <Award size={18} className="text-red-800" />
        <h2 className="font-playfair font-bold text-red-900 text-xl">Lịch sử bài kiểm tra</h2>
      </div>
      <div className="dark-card rounded-xl overflow-hidden">
        {transactions.length === 0 ? (
          <p className="p-5 text-stone-500 text-sm">Chưa có lịch sử làm bài kiểm tra.</p>
        ) : (
          <div className="max-h-[420px] overflow-y-auto">
            {transactions.map((item, index) => {
              const attempt = item.examAttempt
              return (
                <div
                  key={item.id}
                  className="px-4 py-3"
                  style={{ borderBottom: index < transactions.length - 1 ? '1px solid rgba(180, 83, 9, 0.15)' : 'none' }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-red-900">{attempt?.exam?.title || 'Bài kiểm tra'}</p>
                      <p className="text-xs text-stone-600">
                        {attempt ? `${attempt.correctCount}/${attempt.questionCount} câu đúng · ${toScore10(attempt.score)}/10 điểm` : item.description}
                      </p>
                      <p className="text-xs text-stone-500 mt-1">
                        Thời gian làm: {formatDuration(attempt?.durationSeconds || 0)} · {attempt?.isValid ? 'Hợp lệ' : 'Không hợp lệ'}
                      </p>
                      <p className="text-xs text-stone-400 mt-1">{new Date(item.createdAt).toLocaleString('vi-VN')}</p>
                      <button
                        type="button"
                        onClick={() => onToggleDetail(attempt?.id)}
                        className="mt-2 text-xs font-semibold text-amber-800 hover:text-red-800"
                      >
                        {openAttemptId === attempt?.id ? 'Ẩn chi tiết' : 'Xem chi tiết'}
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-playfair text-lg font-bold text-amber-700">+{item.amount} XP</p>
                      <p className="text-xs text-stone-500">Sau cộng: {item.balanceAfter} XP</p>
                    </div>
                  </div>
                  {openAttemptId === attempt?.id && (
                    <ExamAttemptDetail attempt={attempt?.id ? details[attempt.id] : undefined} loading={loadingAttemptId === attempt?.id} />
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function ExamAttemptDetail({ attempt, loading }: { attempt?: ExamAttemptHistory; loading: boolean }) {
  if (loading) return <p className="mt-3 text-xs text-stone-500">Đang tải chi tiết bài kiểm tra...</p>
  if (!attempt) return <p className="mt-3 text-xs text-stone-500">Chưa có chi tiết.</p>

  return (
    <div className="mt-3 space-y-2 rounded-lg border border-amber-200 bg-amber-50/60 p-3">
      {(attempt.answers || []).map((answer, index) => (
        <div
          key={answer.id}
          className="rounded-lg border p-3 text-xs"
          style={answer.isCorrect ? { background: '#F0FDF4', borderColor: '#BBF7D0' } : { background: '#FEF2F2', borderColor: '#FECACA' }}
        >
          <div className="flex items-start gap-2">
            {answer.isCorrect ? <CheckCircle size={14} className="mt-0.5 text-emerald-600" /> : <XCircle size={14} className="mt-0.5 text-red-600" />}
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-stone-800">Câu {index + 1}: {answer.question?.questionText}</p>
              <p className={answer.isCorrect ? 'mt-1 text-emerald-700' : 'mt-1 text-red-700'}>
                Bạn chọn: {answer.selectedAnswer?.answerText || 'Không rõ'}
              </p>
              {!answer.isCorrect && (
                <p className="mt-1 text-emerald-700">Đáp án đúng: {answer.correctAnswer?.answerText || 'Không rõ'}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function xpSourceLabel(item: XpTransaction) {
  if (item.sourceType === 'lesson_complete') return 'Hoàn thành bài học'
  if (item.sourceType === 'quiz_attempt') return 'Làm quiz'
  if (item.sourceType === 'exam_attempt') return 'Làm bài kiểm tra'
  if (item.sourceType === 'admin_adjustment') return 'Điều chỉnh từ admin'
  return 'Cộng XP'
}

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

function PasswordField({
  label,
  value,
  onChange,
  minLength,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  minLength?: number
}) {
  return (
    <div>
      <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">{label}</label>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        minLength={minLength}
        className="input-hist"
      />
    </div>
  )
}

function QuizAttemptList({ attempts, loading }: { attempts: QuizAttemptHistory[]; loading: boolean }) {
  if (loading) return <p className="text-stone-500 text-xs">Đang tải lịch sử làm quiz...</p>
  if (attempts.length === 0) return <p className="text-stone-500 text-xs">Chưa có lịch sử làm quiz cho bài này.</p>

  return (
    <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
      {attempts.map((attempt, index) => (
        <details key={attempt.id} className="rounded-lg border border-amber-200 bg-white/70 p-3">
          <summary className="cursor-pointer list-none">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-red-900 text-sm">Lần làm {attempts.length - index}</p>
                <p className="text-stone-500 text-xs">{new Date(attempt.submittedAt).toLocaleString('vi-VN')}</p>
              </div>
              <div className="text-right">
                <p className="font-playfair text-lg font-bold text-red-900">{toScore10(attempt.score)}/10</p>
                <p className="text-xs text-stone-600">{attempt.correctCount}/{attempt.questionCount} đúng · +{attempt.xpEarned} XP</p>
              </div>
            </div>
            <p className="mt-2 text-xs font-semibold text-amber-800">Xem chi tiết câu trả lời</p>
          </summary>

          <div className="mt-3 space-y-2">
            {(attempt.answers || []).map((answer, answerIndex) => (
              <div
                key={answer.id}
                className="rounded-lg border p-3 text-xs"
                style={answer.isCorrect ? { background: '#F0FDF4', borderColor: '#BBF7D0' } : { background: '#FEF2F2', borderColor: '#FECACA' }}
              >
                <div className="flex items-start gap-2">
                  {answer.isCorrect ? <CheckCircle size={14} className="mt-0.5 text-emerald-600" /> : <XCircle size={14} className="mt-0.5 text-red-600" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-stone-800">Câu {answerIndex + 1}: {answer.question?.questionText}</p>
                    <p className={answer.isCorrect ? 'mt-1 text-emerald-700' : 'mt-1 text-red-700'}>
                      Bạn chọn: {answer.selectedAnswer?.answerText || 'Không rõ'}
                    </p>
                    {!answer.isCorrect && (
                      <p className="mt-1 text-emerald-700">Đáp án đúng: {answer.correctAnswer?.answerText || 'Không rõ'}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </details>
      ))}
    </div>
  )
}

function StatCard({ icon, value, label, color, unit }: { icon: React.ReactNode; value: string | number; label: string; color: string; unit?: string }) {
  return (
    <div className="rounded-xl p-4 text-center" style={{ background: `linear-gradient(135deg, ${color}1F, ${color}0A), #FFFAEC`, border: `1px solid ${color}40` }}>
      <div className="flex justify-center mb-2" style={{ color }}>{icon}</div>
      <p className="font-playfair text-2xl font-bold text-red-900">
        {value}{unit && <span className="text-sm text-amber-700 ml-1">{unit}</span>}
      </p>
      <p className="text-stone-600 text-xs mt-0.5">{label}</p>
    </div>
  )
}

function toScore10(score100: number) {
  return (score100 / 10).toFixed(1).replace(/\.0$/, '')
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#FBF4E2' }}>
      <div className="text-center">
        <div className="text-5xl animate-pulse mb-4 text-red-700">★</div>
        <p className="text-red-900 font-playfair">Đang tải hồ sơ...</p>
      </div>
    </div>
  )
}
