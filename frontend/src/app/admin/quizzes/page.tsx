'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import {
  fetchAdminLessons,
  fetchAdminQuestions,
  fetchAdminQuizAttempts,
  createAdminQuestion,
  updateAdminQuestion,
  deleteAdminQuestion,
  generateAdminQuestions,
} from '@/lib/api'
import { AdminQuizAttempt, Lesson, Question } from '@/types'
import { ArrowLeft, Plus, Save, Trash2, Edit2, ChevronDown, ChevronUp, CheckCircle, AlertCircle, Sparkles, Loader2, X, ChevronRight } from 'lucide-react'

// ─── AI-generated question preview type ──────────────────────────────────────
interface AiQuestion {
  questionText: string
  explanation: string
  xpReward: number
  orderIndex: number
  answers: { answerText: string; isCorrect: boolean }[]
  selected: boolean
}

interface QuestionForm {
  questionText: string
  explanation: string
  orderIndex: string
  xpReward: string
  answers: { id?: number; answerText: string; isCorrect: boolean }[]
}

const EMPTY_Q_FORM: QuestionForm = {
  questionText: '',
  explanation: '',
  orderIndex: '0',
  xpReward: '10',
  answers: [
    { answerText: '', isCorrect: false },
    { answerText: '', isCorrect: false },
    { answerText: '', isCorrect: false },
    { answerText: '', isCorrect: false },
  ],
}

export default function AdminQuizzesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [selectedLesson, setSelectedLesson] = useState<number | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [attempts, setAttempts] = useState<AdminQuizAttempt[]>([])
  const [fetchingQ, setFetchingQ] = useState(false)
  const [fetchingAttempts, setFetchingAttempts] = useState(false)
  const [expandedQ, setExpandedQ] = useState<number | null>(null)
  const [editingQ, setEditingQ] = useState<number | 'new' | null>(null)
  const [qForm, setQForm] = useState<QuestionForm>(EMPTY_Q_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // AI generation state
  const [showAiPanel, setShowAiPanel] = useState(false)
  const [aiCount, setAiCount] = useState(5)
  const [aiAdditionalText, setAiAdditionalText] = useState('')
  const [aiUrls, setAiUrls] = useState<string[]>([''])
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiQuestions, setAiQuestions] = useState<AiQuestion[]>([])
  const [aiError, setAiError] = useState('')
  const [aiSaving, setAiSaving] = useState(false)

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminLessons().then((r) => setLessons(r.data))
    }
  }, [user])

  useEffect(() => {
    if (selectedLesson) {
      setFetchingQ(true)
      fetchAdminQuestions(selectedLesson)
        .then((r) => setQuestions(r.data))
        .finally(() => setFetchingQ(false))
      setFetchingAttempts(true)
      fetchAdminQuizAttempts(selectedLesson)
        .then((r) => setAttempts(r.data))
        .finally(() => setFetchingAttempts(false))
    }
  }, [selectedLesson])

  const startEdit = (q: Question) => {
    setEditingQ(q.id)
    setQForm({
      questionText: q.questionText,
      explanation: q.explanation || '',
      orderIndex: String(q.orderIndex),
      xpReward: String(q.xpReward ?? 10),
      answers: q.answers.map((a) => ({
        id: a.id,
        answerText: a.answerText,
        isCorrect: a.isCorrect || false,
      })),
    })
    setExpandedQ(q.id)
  }

  const startNew = () => {
    setEditingQ('new')
    setQForm({ ...EMPTY_Q_FORM, orderIndex: String(questions.length) })
    setExpandedQ(null)
  }

  const handleAnswerChange = (i: number, field: 'answerText' | 'isCorrect', val: string | boolean) => {
    const updated = qForm.answers.map((a, idx) =>
      idx === i
        ? { ...a, [field]: val }
        : field === 'isCorrect' && val === true
        ? { ...a, isCorrect: false }
        : a
    )
    setQForm({ ...qForm, answers: updated })
  }

  const addAnswer = () => setQForm({ ...qForm, answers: [...qForm.answers, { answerText: '', isCorrect: false }] })
  const removeAnswer = (i: number) => setQForm({ ...qForm, answers: qForm.answers.filter((_, idx) => idx !== i) })

  const handleSaveQ = async () => {
    setError('')
    setSuccessMsg('')
    if (!qForm.questionText.trim()) return setError('Vui lòng nhập câu hỏi')
    if (qForm.answers.some((a) => !a.answerText.trim())) return setError('Vui lòng điền đầy đủ các đáp án')
    if (!qForm.answers.some((a) => a.isCorrect)) return setError('Phải chọn ít nhất một đáp án đúng')

    setSaving(true)
    const payload = {
      ...qForm,
      quizId: selectedLesson,
      orderIndex: Number(qForm.orderIndex),
      xpReward: Number(qForm.xpReward || 10),
      answers: qForm.answers.map((a) => ({ ...a })),
    }
    try {
      if (editingQ === 'new') {
        const res = await createAdminQuestion({ ...payload, lessonId: selectedLesson })
        setQuestions((prev) => [...prev, res.data])
        setSuccessMsg('Tạo câu hỏi thành công!')
      } else if (typeof editingQ === 'number') {
        const res = await updateAdminQuestion(editingQ, payload)
        setQuestions((prev) => prev.map((q) => q.id === editingQ ? res.data : q))
        setSuccessMsg('Cập nhật câu hỏi thành công!')
      }
      setEditingQ(null)
      setQForm(EMPTY_Q_FORM)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg || 'Có lỗi xảy ra')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteQ = async (qId: number) => {
    if (!confirm('Xác nhận xóa câu hỏi này?')) return
    await deleteAdminQuestion(qId)
    setQuestions((prev) => prev.filter((q) => q.id !== qId))
  }

  const handleGenerateAi = async () => {
    if (!selectedLesson) return
    setAiGenerating(true)
    setAiError('')
    setAiQuestions([])
    try {
      const validUrls = aiUrls.map((u) => u.trim()).filter((u) => u.startsWith('http'))
      const res = await generateAdminQuestions(
        selectedLesson,
        aiCount,
        aiAdditionalText.trim() || undefined,
        validUrls.length > 0 ? validUrls : undefined,
      )
      setAiQuestions((res.data as Omit<AiQuestion, 'selected'>[]).map((q) => ({ ...q, selected: true })))
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setAiError(msg || 'Có lỗi xảy ra khi gọi AI. Kiểm tra OPENAI_API_KEY.')
    } finally {
      setAiGenerating(false)
    }
  }

  const toggleAiSelect = (idx: number) =>
    setAiQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, selected: !q.selected } : q)))

  const removeAiQuestion = (idx: number) =>
    setAiQuestions((prev) => prev.filter((_, i) => i !== idx))

  const handleSaveAiQuestions = async () => {
    const toSave = aiQuestions.filter((q) => q.selected)
    if (toSave.length === 0) return
    setAiSaving(true)
    setAiError('')
    try {
      const saved: Question[] = []
      for (let i = 0; i < toSave.length; i++) {
        const q = toSave[i]
        const res = await createAdminQuestion({
          lessonId: selectedLesson,
          questionText: q.questionText,
          explanation: q.explanation,
          xpReward: q.xpReward,
          orderIndex: questions.length + i,
          answers: q.answers,
        })
        saved.push(res.data)
      }
      setQuestions((prev) => [...prev, ...saved])
      setSuccessMsg(`Đã lưu ${saved.length} câu hỏi từ AI thành công!`)
      setAiQuestions([])
      setShowAiPanel(false)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setAiError(msg || 'Lưu thất bại. Vui lòng thử lại.')
    } finally {
      setAiSaving(false)
    }
  }

  if (loading || !user || user.role !== 'admin') return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-5xl mx-auto px-4 py-6">
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-3 transition-colors">
            <ArrowLeft size={14} /> Quay lại Admin
          </Link>
          <h1 className="font-playfair text-2xl font-bold text-amber-50">Quản lý Quiz</h1>
          <p className="text-amber-100/80 text-sm">Chọn bài học để quản lý câu hỏi</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 flex-1 w-full">
        {/* Lesson selector */}
        <div className="dark-card rounded-xl p-5 mb-6">
          <label className="block text-amber-800 text-xs font-semibold mb-2 uppercase tracking-wide">Chọn bài học</label>
          <select
            value={selectedLesson || ''}
            onChange={(e) => { setSelectedLesson(Number(e.target.value)); setEditingQ(null); setQuestions([]); setAttempts([]) }}
            className="input-hist max-w-lg"
          >
            <option value="">-- Chọn bài học --</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>{l.year} · {l.title}</option>
            ))}
          </select>
        </div>

        {error && (
          <div className="alert-error flex items-center gap-2 p-3 rounded-xl mb-4 text-sm">
            <AlertCircle size={14} /> {error}
          </div>
        )}
        {successMsg && (
          <div className="alert-success flex items-center gap-2 p-3 rounded-xl mb-4 text-sm">
            <CheckCircle size={14} /> {successMsg}
          </div>
        )}

        {selectedLesson && (
          <div>
            <QuizAttemptAdminPanel attempts={attempts} loading={fetchingAttempts} />

            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <h2 className="font-playfair font-bold text-red-900 text-lg">
                {fetchingQ ? 'Đang tải...' : `${questions.length} câu hỏi`}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setShowAiPanel(!showAiPanel); setAiQuestions([]); setAiError('') }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={showAiPanel
                    ? { background: '#7F1D1D', color: '#FEF3C7', border: '1px solid #B91C1C' }
                    : { background: 'linear-gradient(135deg, #7F1D1D, #B45309)', color: '#FEF3C7', border: '1px solid #D97706' }
                  }
                >
                  <Sparkles size={14} /> AI sinh câu hỏi
                </button>
                <button onClick={startNew} className="btn-gold flex items-center gap-2 text-sm">
                  <Plus size={15} /> Thêm thủ công
                </button>
              </div>
            </div>

            {/* AI Generation Panel */}
            {showAiPanel && (
              <AiGeneratePanel
                count={aiCount}
                setCount={setAiCount}
                additionalText={aiAdditionalText}
                setAdditionalText={setAiAdditionalText}
                urls={aiUrls}
                setUrls={setAiUrls}
                onGenerate={handleGenerateAi}
                generating={aiGenerating}
                questions={aiQuestions}
                onToggle={toggleAiSelect}
                onRemove={removeAiQuestion}
                onSave={handleSaveAiQuestions}
                saving={aiSaving}
                error={aiError}
              />
            )}

            {/* New question form */}
            {editingQ === 'new' && (
              <QuestionFormBlock
                form={qForm}
                setForm={setQForm}
                onSave={handleSaveQ}
                onCancel={() => setEditingQ(null)}
                saving={saving}
                handleAnswerChange={handleAnswerChange}
                addAnswer={addAnswer}
                removeAnswer={removeAnswer}
                isNew
              />
            )}

            {/* Questions list */}
            <div className="space-y-3">
              {questions.map((q, i) => (
                <div key={q.id} className="dark-card rounded-xl overflow-hidden">
                  <div className="flex items-start gap-3 px-5 py-4">
                    <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-amber-50 flex-shrink-0 mt-0.5" style={{ background: 'linear-gradient(135deg, #B91C1C, #7F1D1D)' }}>
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-stone-800 text-sm font-medium leading-snug">{q.questionText}</p>
                      <p className="text-stone-500 text-xs mt-1">{q.answers.length} đáp án · {q.xpReward ?? 10} XP</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => setExpandedQ(expandedQ === q.id ? null : q.id)}
                        className="text-stone-500 hover:text-red-800 transition-colors p-1"
                      >
                        {expandedQ === q.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                      <button onClick={() => startEdit(q)} className="text-amber-700 hover:text-amber-900 transition-colors p-1">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDeleteQ(q.id)} className="text-red-600 hover:text-red-800 transition-colors p-1">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {expandedQ === q.id && editingQ !== q.id && (
                    <div className="px-5 pb-4 pt-0 border-t" style={{ borderColor: 'rgba(180, 83, 9, 0.18)' }}>
                      <div className="space-y-2 mt-3">
                        {q.answers.map((a) => (
                          <div key={a.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs`} style={a.isCorrect ? { background: '#DCFCE7', border: '1px solid rgba(34, 197, 94, 0.4)' } : { background: '#FFFAEC', border: '1px solid rgba(180, 83, 9, 0.15)' }}>
                            <span className={a.isCorrect ? 'text-emerald-700 font-bold' : 'text-stone-400'}>
                              {a.isCorrect ? '✓' : '○'}
                            </span>
                            <span className={a.isCorrect ? 'text-emerald-800 font-medium' : 'text-stone-700'}>{a.answerText}</span>
                          </div>
                        ))}
                      </div>
                      {q.explanation && (
                        <p className="text-stone-600 text-xs mt-3 italic font-lora">💡 {q.explanation}</p>
                      )}
                    </div>
                  )}

                  {editingQ === q.id && expandedQ === q.id && (
                    <div className="px-5 pb-5 pt-0 border-t" style={{ borderColor: 'rgba(180, 83, 9, 0.18)' }}>
                      <QuestionFormBlock
                        form={qForm}
                        setForm={setQForm}
                        onSave={handleSaveQ}
                        onCancel={() => { setEditingQ(null); setExpandedQ(null) }}
                        saving={saving}
                        handleAnswerChange={handleAnswerChange}
                        addAnswer={addAnswer}
                        removeAnswer={removeAnswer}
                        isNew={false}
                      />
                    </div>
                  )}
                </div>
              ))}

              {!fetchingQ && questions.length === 0 && (
                <div className="text-center py-12 dark-card rounded-xl">
                  <div className="text-4xl mb-3 opacity-40">❓</div>
                  <p className="text-red-900 font-playfair">Chưa có câu hỏi nào</p>
                  <p className="text-stone-500 text-xs mt-1">Nhấn "Thêm câu hỏi" để bắt đầu</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}

function QuestionFormBlock({ form, setForm, onSave, onCancel, saving, handleAnswerChange, addAnswer, removeAnswer, isNew }: {
  form: QuestionForm
  setForm: (f: QuestionForm) => void
  onSave: () => void
  onCancel: () => void
  saving: boolean
  handleAnswerChange: (i: number, f: 'answerText' | 'isCorrect', v: string | boolean) => void
  addAnswer: () => void
  removeAnswer: (i: number) => void
  isNew: boolean
}) {
  return (
    <div className="mt-4 space-y-4 p-4 rounded-xl" style={{ background: 'rgba(245, 230, 200, 0.5)', border: '1px solid rgba(180, 83, 9, 0.22)' }}>
      <div>
        <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">Câu hỏi *</label>
        <textarea
          value={form.questionText}
          onChange={(e) => setForm({ ...form, questionText: e.target.value })}
          rows={3}
          placeholder="Nhập nội dung câu hỏi..."
          className="input-hist"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">XP khi trả lời đúng</label>
          <input
            type="number"
            value={form.xpReward}
            onChange={(e) => setForm({ ...form, xpReward: e.target.value })}
            min="0"
            max="10000"
            className="input-hist"
          />
        </div>
        <div>
          <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">Thứ tự</label>
          <input
            type="number"
            value={form.orderIndex}
            onChange={(e) => setForm({ ...form, orderIndex: e.target.value })}
            min="0"
            className="input-hist"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-amber-800 text-xs font-semibold uppercase tracking-wide">Đáp án *</label>
          <button type="button" onClick={addAnswer} className="text-amber-800 hover:text-red-800 text-xs flex items-center gap-1 font-semibold">
            <Plus size={12} /> Thêm đáp án
          </button>
        </div>
        <div className="space-y-2">
          {form.answers.map((a, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAnswerChange(i, 'isCorrect', !a.isCorrect)}
                className={`w-5 h-5 rounded flex-shrink-0 flex items-center justify-center transition-all ${a.isCorrect ? 'bg-emerald-500 border-emerald-600' : 'bg-white'}`}
                style={!a.isCorrect ? { border: '1px solid rgba(180, 83, 9, 0.4)' } : { border: '1px solid #15803d' }}
                title="Đánh dấu đáp án đúng"
              >
                {a.isCorrect && <CheckCircle size={12} className="text-white" />}
              </button>
              <input
                type="text"
                value={a.answerText}
                onChange={(e) => handleAnswerChange(i, 'answerText', e.target.value)}
                placeholder={`Đáp án ${i + 1}`}
                className="input-hist flex-1"
                style={a.isCorrect ? { borderColor: 'rgba(34, 197, 94, 0.5)', background: '#F0FDF4' } : undefined}
              />
              {form.answers.length > 2 && (
                <button type="button" onClick={() => removeAnswer(i)} className="text-red-600 hover:text-red-800 flex-shrink-0">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="text-stone-500 text-xs mt-1">Nhấn ô vuông để đánh dấu đáp án đúng</p>
      </div>

      <div>
        <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">Giải thích (tùy chọn)</label>
        <textarea
          value={form.explanation}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
          rows={2}
          placeholder="Giải thích tại sao đáp án đúng..."
          className="input-hist"
        />
      </div>

      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="btn-outline text-xs">Hủy</button>
        <button type="button" onClick={onSave} disabled={saving} className="btn-gold flex items-center gap-1.5 text-xs disabled:opacity-60">
          {saving ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={13} />}
          {saving ? 'Đang lưu...' : isNew ? 'Tạo câu hỏi' : 'Lưu'}
        </button>
      </div>
    </div>
  )
}

// ─── AI Generate Panel ───────────────────────────────────────────────────────

function AiGeneratePanel({
  count, setCount,
  additionalText, setAdditionalText,
  urls, setUrls,
  onGenerate, generating,
  questions, onToggle, onRemove, onSave, saving, error,
}: {
  count: number
  setCount: (n: number) => void
  additionalText: string
  setAdditionalText: (v: string) => void
  urls: string[]
  setUrls: (v: string[]) => void
  onGenerate: () => void
  generating: boolean
  questions: AiQuestion[]
  onToggle: (i: number) => void
  onRemove: (i: number) => void
  onSave: () => void
  saving: boolean
  error: string
}) {
  const COUNT_OPTIONS = [5, 10, 15, 20]
  const selectedCount = questions.filter((q) => q.selected).length
  const hasResults = questions.length > 0

  const addUrl = () => setUrls([...urls, ''])
  const removeUrl = (i: number) => setUrls(urls.filter((_, idx) => idx !== i))
  const setUrl = (i: number, val: string) => setUrls(urls.map((u, idx) => (idx === i ? val : u)))

  const validUrlCount = urls.filter((u) => u.trim().startsWith('http')).length

  return (
    <div
      className="rounded-xl mb-6 overflow-hidden"
      style={{ border: '2px solid rgba(180, 83, 9, 0.4)', background: '#FFFAEC' }}
    >
      {/* ── Header ── */}
      <div
        className="flex items-center gap-3 px-5 py-4"
        style={{ background: 'linear-gradient(135deg, rgba(127,29,29,0.08), rgba(180,83,9,0.05))' }}
      >
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #7F1D1D, #B45309)', color: '#FEF3C7' }}
        >
          <Sparkles size={17} />
        </div>
        <div className="flex-1">
          <p className="font-playfair font-bold text-red-900">AI sinh câu hỏi tự động</p>
          <p className="text-stone-500 text-xs">
            GPT-4o-mini tạo câu hỏi <strong>dựa trên nội dung bài học</strong>
            {additionalText.trim() && ' + tài liệu bổ sung'}
            {validUrlCount > 0 && ` + ${validUrlCount} URL`}
          </p>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* ── Số câu ── */}
        <div>
          <label className="block text-amber-800 text-xs font-semibold uppercase tracking-wide mb-2">
            Số câu hỏi cần sinh
          </label>
          <div className="flex gap-2">
            {COUNT_OPTIONS.map((n) => (
              <button
                key={n}
                onClick={() => setCount(n)}
                className="w-12 h-9 rounded-lg text-sm font-bold transition-all"
                style={
                  count === n
                    ? { background: '#B91C1C', color: '#FEF2F2', border: '2px solid #B91C1C' }
                    : { background: 'rgba(245,230,200,0.7)', color: '#78350F', border: '1px solid rgba(180,83,9,0.35)' }
                }
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* ── Tài liệu bổ sung: văn bản ── */}
        <div>
          <label className="block text-amber-800 text-xs font-semibold uppercase tracking-wide mb-1.5">
            Tài liệu văn bản bổ sung <span className="text-stone-400 normal-case font-normal">(tùy chọn)</span>
          </label>
          <p className="text-stone-500 text-xs mb-2">
            Dán thêm tài liệu tham khảo, ghi chú, giáo án... để AI sinh câu hỏi chính xác hơn.
          </p>
          <textarea
            value={additionalText}
            onChange={(e) => setAdditionalText(e.target.value)}
            rows={4}
            placeholder="Dán nội dung văn bản tham khảo vào đây (tối đa 2000 ký tự)..."
            className="input-hist resize-y text-sm"
            maxLength={2000}
          />
          <p className="text-stone-400 text-xs text-right mt-0.5">{additionalText.length}/2000</p>
        </div>

        {/* ── Tài liệu bổ sung: URL ── */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-amber-800 text-xs font-semibold uppercase tracking-wide">
              Link URL tham khảo <span className="text-stone-400 normal-case font-normal">(tùy chọn, tối đa 3)</span>
            </label>
            {urls.length < 3 && (
              <button
                onClick={addUrl}
                className="flex items-center gap-1 text-amber-800 hover:text-red-800 text-xs font-semibold transition-colors"
              >
                <Plus size={12} /> Thêm URL
              </button>
            )}
          </div>
          <p className="text-stone-500 text-xs mb-2">
            Backend sẽ tự động truy cập và đọc nội dung từ các trang web này.
          </p>
          <div className="space-y-2">
            {urls.map((url, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(i, e.target.value)}
                  placeholder={`https://vi.wikipedia.org/wiki/...`}
                  className="input-hist flex-1 text-sm"
                  style={
                    url.trim() && !url.trim().startsWith('http')
                      ? { borderColor: 'rgba(220,38,38,0.5)' }
                      : url.trim().startsWith('http')
                      ? { borderColor: 'rgba(34,197,94,0.4)' }
                      : {}
                  }
                />
                {urls.length > 1 && (
                  <button onClick={() => removeUrl(i)} className="text-stone-400 hover:text-red-600 transition-colors">
                    <X size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {validUrlCount > 0 && (
            <p className="text-emerald-700 text-xs mt-1">
              ✓ {validUrlCount} URL hợp lệ sẽ được đọc khi sinh câu hỏi
            </p>
          )}
        </div>

        {/* ── Nút sinh ── */}
        <div className="flex items-center gap-3 pt-1 border-t" style={{ borderColor: 'rgba(180,83,9,0.18)' }}>
          <button
            onClick={onGenerate}
            disabled={generating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-white transition-all disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #B91C1C, #B45309)', boxShadow: '0 2px 8px rgba(185,28,28,0.3)' }}
          >
            {generating ? (
              <><Loader2 size={15} className="animate-spin" /> Đang gọi AI...</>
            ) : (
              <><Sparkles size={15} /> Sinh {count} câu hỏi</>
            )}
          </button>
          {generating && (
            <p className="text-stone-500 text-xs">Có thể mất 10–30 giây...</p>
          )}
        </div>

        {/* ── Lỗi ── */}
        {error && (
          <div
            className="flex items-start gap-2 p-3 rounded-lg text-sm text-red-700"
            style={{ background: '#FEE2E2', border: '1px solid rgba(220,38,38,0.3)' }}
          >
            <AlertCircle size={15} className="flex-shrink-0 mt-0.5" /> {error}
          </div>
        )}

        {/* ── Preview & Confirm ── */}
        {hasResults && (
          <div>
            {/* Confirm bar */}
            <div
              className="flex items-center justify-between px-4 py-3 rounded-xl mb-3"
              style={{ background: 'linear-gradient(135deg, rgba(21,128,61,0.1), rgba(21,128,61,0.05))', border: '1px solid rgba(21,128,61,0.3)' }}
            >
              <div>
                <p className="text-emerald-800 font-semibold text-sm">
                  Đã sinh {questions.length} câu hỏi — chọn câu muốn import
                </p>
                <p className="text-stone-500 text-xs mt-0.5">
                  Tick chọn câu ✓, bỏ tick câu không muốn lưu. Đã chọn{' '}
                  <strong className="text-emerald-800">{selectedCount}</strong>/{questions.length} câu.
                </p>
              </div>
              <button
                onClick={onSave}
                disabled={saving || selectedCount === 0}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold text-white transition-all disabled:opacity-50 flex-shrink-0 ml-4"
                style={{ background: '#15803D' }}
              >
                {saving ? (
                  <><Loader2 size={13} className="animate-spin" /> Đang lưu...</>
                ) : (
                  <><Save size={13} /> Import {selectedCount} câu</>
                )}
              </button>
            </div>

            {/* Question cards */}
            <div className="space-y-2">
              {questions.map((q, idx) => (
                <div
                  key={idx}
                  className="rounded-xl overflow-hidden transition-all duration-150"
                  style={{
                    border: q.selected ? '1px solid rgba(21,128,61,0.4)' : '1px solid rgba(180,83,9,0.15)',
                    background: q.selected ? '#FFFAEC' : '#F5F5F4',
                    opacity: q.selected ? 1 : 0.55,
                  }}
                >
                  <div className="flex items-start gap-3 p-3">
                    {/* Checkbox */}
                    <button
                      onClick={() => onToggle(idx)}
                      className="w-5 h-5 rounded flex-shrink-0 flex items-center justify-center transition-all mt-0.5"
                      style={
                        q.selected
                          ? { background: '#16A34A', border: '1px solid #15803D' }
                          : { background: 'white', border: '1px solid rgba(180,83,9,0.45)' }
                      }
                    >
                      {q.selected && <CheckCircle size={12} className="text-white" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      {/* Question + delete */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-stone-800 text-sm font-medium leading-snug">{q.questionText}</p>
                        <button
                          onClick={() => onRemove(idx)}
                          className="text-stone-400 hover:text-red-600 transition-colors flex-shrink-0 p-0.5"
                          title="Xóa câu này"
                        >
                          <X size={13} />
                        </button>
                      </div>

                      {/* Answers */}
                      <div className="grid sm:grid-cols-2 gap-1 mb-1.5">
                        {q.answers.map((a, ai) => (
                          <div
                            key={ai}
                            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs"
                            style={
                              a.isCorrect
                                ? { background: '#DCFCE7', color: '#166534', border: '1px solid rgba(34,197,94,0.3)' }
                                : { background: 'rgba(245,230,200,0.4)', color: '#57534E' }
                            }
                          >
                            <span className="font-bold w-3 flex-shrink-0">{a.isCorrect ? '✓' : String.fromCharCode(65 + ai)}</span>
                            {a.answerText}
                          </div>
                        ))}
                      </div>

                      {q.explanation && (
                        <p className="text-stone-500 text-xs italic font-lora">💡 {q.explanation}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom save bar */}
            <div className="flex justify-end mt-3">
              <button
                onClick={onSave}
                disabled={saving || selectedCount === 0}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-bold text-white transition-all disabled:opacity-50"
                style={{ background: '#15803D' }}
              >
                {saving ? (
                  <><Loader2 size={13} className="animate-spin" /> Đang import...</>
                ) : (
                  <><Save size={13} /> Import {selectedCount}/{questions.length} câu vào quiz</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function QuizAttemptAdminPanel({ attempts, loading }: { attempts: AdminQuizAttempt[]; loading: boolean }) {
  const uniqueUsers = new Set(attempts.map((attempt) => attempt.userId)).size
  const avgScore = attempts.length
    ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.score, 0) / attempts.length)
    : null

  return (
    <div className="dark-card rounded-xl p-5 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-playfair font-bold text-red-900 text-lg">Lịch sử làm quiz</h2>
          <p className="text-stone-500 text-xs">Theo dõi số lượt làm, người làm và thời điểm nộp bài</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-800 font-semibold">{attempts.length} lượt làm</span>
          <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-800 font-semibold">{uniqueUsers} học viên</span>
          <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-800 font-semibold">TB {avgScore !== null ? `${toScore10(avgScore)}/10` : '–'}</span>
        </div>
      </div>

      {loading ? (
        <p className="text-stone-500 text-sm">Đang tải lượt làm...</p>
      ) : attempts.length === 0 ? (
        <p className="text-stone-500 text-sm">Chưa có học viên nào làm quiz bài này.</p>
      ) : (
        <div className="max-h-80 overflow-y-auto rounded-lg border border-amber-200">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-amber-50">
              <tr className="text-left text-xs uppercase tracking-wide text-amber-800">
                <th className="px-3 py-2">Học viên</th>
                <th className="px-3 py-2 text-center">Điểm</th>
                <th className="px-3 py-2 text-center">Đúng</th>
                <th className="px-3 py-2 text-center">XP</th>
                <th className="px-3 py-2 text-right">Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((attempt, index) => (
                <tr key={attempt.id} className={index < attempts.length - 1 ? 'border-b border-amber-100' : ''}>
                  <td className="px-3 py-2">
                    <p className="font-semibold text-red-900">{attempt.username || `User #${attempt.userId}`}</p>
                    <p className="text-xs text-stone-500">{attempt.email || `ID ${attempt.userId}`}</p>
                  </td>
                  <td className="px-3 py-2 text-center font-semibold text-red-900">{toScore10(attempt.score)}/10</td>
                  <td className="px-3 py-2 text-center text-stone-700">{attempt.correctCount}/{attempt.questionCount}</td>
                  <td className="px-3 py-2 text-center text-amber-700 font-semibold">+{attempt.xpEarned}</td>
                  <td className="px-3 py-2 text-right text-stone-500 text-xs">{new Date(attempt.submittedAt).toLocaleString('vi-VN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
        <p className="text-red-900 font-playfair">Đang tải...</p>
      </div>
    </div>
  )
}
