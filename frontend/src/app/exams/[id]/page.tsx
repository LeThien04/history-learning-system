'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import clsx from 'clsx'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import { fetchExam, submitExamAnswers, explainAnswer } from '@/lib/api'
import { Exam } from '@/types'
import { ArrowLeft, Award, CheckCircle, XCircle, Clock, FileQuestion, Sparkles, Loader2 } from 'lucide-react'

type ResultItem = {
  questionId: number
  questionText: string
  selectedAnswer: string
  correctAnswer: string
  isCorrect: boolean
  xpReward: number
  explanation?: string
}
type Result = {
  score: number
  correctCount: number
  total: number
  xpEarned: number
  isValid: boolean
  results?: ResultItem[]
}

export default function ExamTakePage() {
  const { id } = useParams<{ id: string }>()
  const { user, loading, refreshUser } = useAuth()
  const router = useRouter()
  const [exam, setExam] = useState<Exam | null>(null)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [selected, setSelected] = useState<Record<number, number>>({})
  const [result, setResult] = useState<Result | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (user && id) fetchExam(id).then((res) => setExam(res.data))
  }, [user, id])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const remaining = useMemo(() => {
    if (!exam || !startedAt) return exam ? exam.durationMinutes * 60 : 0
    return Math.max(0, exam.durationMinutes * 60 - Math.floor((now - startedAt) / 1000))
  }, [exam, startedAt, now])

  const start = () => setStartedAt(Date.now())

  const submit = async () => {
    if (!exam || !startedAt) return
    setError('')
    const answers = (exam.questions || []).map((q) => ({ questionId: q.id, answerId: selected[q.id] })).filter((a) => a.answerId)
    if (answers.length !== exam.questions?.length) return setError('Vui lòng trả lời đầy đủ tất cả câu hỏi.')
    setSubmitting(true)
    try {
      const durationSeconds = Math.floor((Date.now() - startedAt) / 1000)
      const res = await submitExamAnswers(id, answers, durationSeconds)
      setResult(res.data)
      refreshUser()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg || 'Không nộp được bài kiểm tra.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || !user || !exam) return <div className="min-h-screen flex items-center justify-center" style={{ background: '#FBF4E2' }}><p className="text-red-900 font-playfair">Đang tải...</p></div>

  if (result) {
    const score10 = (result.score / 10).toFixed(1).replace(/\.0$/, '')
    const isPassed = result.score >= 70
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-10 w-full space-y-6">
          {/* Score hero */}
          <div className={clsx('rounded-2xl p-8 text-center', isPassed ? 'red-card' : 'dark-card')}>
            <div className="text-5xl mb-3">{isPassed ? '🏆' : '📚'}</div>
            <h1 className={clsx('font-playfair text-3xl font-bold mb-1', isPassed ? 'text-amber-50' : 'text-red-900')}>
              {score10}/10 điểm
            </h1>
            <p className={clsx('text-sm mb-4', isPassed ? 'text-amber-100/85' : 'text-stone-600')}>
              Đúng {result.correctCount}/{result.total} câu · +{result.xpEarned} XP
            </p>
            {!result.isValid && (
              <p className="mt-2 rounded-lg p-2 text-sm" style={{ background: 'rgba(220,38,38,0.18)', color: '#FEF2F2' }}>
                Bài nộp quá thời gian nên không hợp lệ để nhận XP.
              </p>
            )}
            <Link href="/exams"><button className="btn-red mt-5">Quay lại danh sách</button></Link>
          </div>

          {/* Per-question breakdown */}
          {result.results && result.results.length > 0 && (
            <div>
              <h2 className="font-playfair text-red-900 font-bold text-lg mb-4">Chi tiết kết quả</h2>
              <div className="space-y-4">
                {result.results.map((r, i) => (
                  <div
                    key={r.questionId}
                    className="rounded-xl p-5"
                    style={r.isCorrect
                      ? { background: '#F0FDF4', border: '1px solid #BBF7D0' }
                      : { background: '#FEF2F2', border: '1px solid #FCA5A5' }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {r.isCorrect
                          ? <CheckCircle size={18} className="text-emerald-600" />
                          : <XCircle size={18} className="text-red-600" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-stone-800 text-sm font-medium mb-2">
                          <span className="text-amber-700 mr-2">Câu {i + 1}.</span>{r.questionText}
                        </p>
                        <p className="text-xs font-semibold text-amber-700 mb-2">
                          {r.isCorrect ? `+${r.xpReward} XP` : `0/${r.xpReward} XP`}
                        </p>
                        <div className="space-y-1 text-xs mb-2">
                          <p className="text-stone-600">
                            Bạn chọn:{' '}
                            <span className={r.isCorrect ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                              {r.selectedAnswer || 'Không trả lời'}
                            </span>
                          </p>
                          {!r.isCorrect && (
                            <p className="text-stone-600">
                              Đáp án đúng:{' '}
                              <span className="text-emerald-700 font-semibold">{r.correctAnswer}</span>
                            </p>
                          )}
                        </div>
                        {r.explanation && (
                          <div className="mt-2 p-2.5 rounded-lg text-xs text-stone-700 italic"
                            style={{ background: '#FFFAEC', border: '1px solid rgba(180,83,9,0.2)' }}>
                            💡 {r.explanation}
                          </div>
                        )}
                        {!r.isCorrect && (
                          <AiExplainBtn
                            questionText={r.questionText}
                            correctAnswer={r.correctAnswer}
                            wrongAnswer={r.selectedAnswer || ''}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-5xl mx-auto px-4 py-6">
          <Link href="/exams" className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-4"><ArrowLeft size={14} /> Danh sách bài kiểm tra</Link>
          <h1 className="font-playfair text-2xl font-bold text-amber-50">{exam.title}</h1>
          <div className="mt-3 flex flex-wrap gap-3 text-amber-100 text-sm">
            <span className="inline-flex items-center gap-1"><Clock size={14} /> {exam.durationMinutes} phút</span>
            <span className="inline-flex items-center gap-1"><FileQuestion size={14} /> {exam.questions?.length || 0} câu</span>
            <span className="inline-flex items-center gap-1"><Award size={14} /> Tổng {exam.totalXp || 0} XP</span>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 py-8 flex-1 w-full">
        {!startedAt ? (
          <div className="dark-card rounded-xl p-8 text-center">
            <p className="text-stone-700 mb-5">Khi bắt đầu, đồng hồ sẽ chạy. Nộp trong thời gian hợp lệ để nhận XP.</p>
            <button onClick={start} className="btn-gold">Bắt đầu làm bài</button>
          </div>
        ) : (
          <>
            <div className="sticky top-0 z-20 mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center justify-between">
              <span className="font-semibold text-red-900">Thời gian còn lại</span>
              <span className={clsx('font-playfair text-xl font-bold', remaining <= 60 ? 'text-red-700' : 'text-amber-700')}>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</span>
            </div>
            <div className="space-y-5">
              {(exam.questions || []).map((q, index) => (
                <div key={q.id} className="dark-card rounded-xl p-5">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <h2 className="font-playfair text-red-900 font-semibold">Câu {index + 1}: {q.questionText}</h2>
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-1 text-xs font-bold text-amber-800">+{q.xpReward ?? 10} XP</span>
                  </div>
                  <div className="space-y-2">
                    {q.answers.map((answer) => (
                      <button key={answer.id} onClick={() => setSelected((prev) => ({ ...prev, [q.id]: answer.id }))} className={clsx('w-full rounded-lg border px-4 py-3 text-left text-sm', selected[q.id] === answer.id ? 'border-amber-500 bg-amber-100 text-red-900' : 'border-amber-200 bg-amber-50 text-stone-700')}>
                        {answer.answerText}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {error && <div className="alert-error mt-4 p-3 rounded-lg text-sm">{error}</div>}
            <div className="mt-6 flex justify-end">
              <button onClick={submit} disabled={submitting || remaining <= 0} className="btn-gold disabled:opacity-60">{submitting ? 'Đang nộp...' : 'Nộp bài kiểm tra'}</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function AiExplainBtn({
  questionText,
  correctAnswer,
  wrongAnswer,
}: {
  questionText: string
  correctAnswer: string
  wrongAnswer: string
}) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [text, setText] = useState('')

  const explain = async () => {
    setState('loading')
    try {
      const res = await explainAnswer(questionText, correctAnswer, wrongAnswer)
      setText(res.data.explanation)
      setState('done')
    } catch {
      setState('error')
    }
  }

  if (state === 'idle')
    return (
      <button
        onClick={explain}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
        style={{ background: 'rgba(127,29,29,0.07)', color: '#7F1D1D', border: '1px solid rgba(127,29,29,0.18)' }}
      >
        <Sparkles size={11} /> Hỏi AI tại sao
      </button>
    )

  if (state === 'loading')
    return (
      <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
        <Loader2 size={12} className="animate-spin" /> AI đang giải thích...
      </div>
    )

  if (state === 'error')
    return (
      <div className="mt-3 text-xs text-red-600">
        Không lấy được giải thích.{' '}
        <button onClick={explain} className="underline">Thử lại</button>
      </div>
    )

  return (
    <div
      className="mt-3 rounded-lg p-3 text-xs leading-relaxed text-stone-700"
      style={{ background: 'linear-gradient(135deg,rgba(127,29,29,0.06),rgba(180,83,9,0.06))', border: '1px solid rgba(127,29,29,0.15)' }}
    >
      <p className="mb-1 flex items-center gap-1 font-semibold text-red-900">
        <Sparkles size={11} /> Giải thích từ AI
      </p>
      {text}
    </div>
  )
}
