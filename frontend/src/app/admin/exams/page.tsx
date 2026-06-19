'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import {
  createAdminExam, createAdminExamQuestion, deleteAdminExam, deleteAdminExamQuestion,
  fetchAdminExamAttemptDetail, fetchAdminExamAttempts, fetchAdminExamQuestions,
  fetchAdminExams, fetchAdminLessons, fetchAdminQuestions, generateAdminQuestions,
  importAdminExamQuestions, updateAdminExam,
} from '@/lib/api'
import { Exam, ExamAttemptHistory, ExamQuestion, Lesson, Question } from '@/types'
import {
  ArrowLeft, Award, CheckCircle, Clock, FileQuestion, Plus, Save, Trash2,
  Users, XCircle, Sparkles, Loader2, X, Download, PenLine, AlertCircle,
} from 'lucide-react'

// ── Types ────────────────────────────────────────────────────────────────────

interface AiGeneratedQuestion {
  questionText: string
  explanation: string
  xpReward: number
  orderIndex: number
  answers: { answerText: string; isCorrect: boolean }[]
  selected: boolean
}

const emptyQuestion = {
  questionText: '',
  explanation: '',
  xpReward: '10',
  answers: [
    { answerText: '', isCorrect: true },
    { answerText: '', isCorrect: false },
    { answerText: '', isCorrect: false },
    { answerText: '', isCorrect: false },
  ],
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function AdminExamsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  // Exam list & selection
  const [exams, setExams] = useState<Exam[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [questions, setQuestions] = useState<ExamQuestion[]>([])
  const [attempts, setAttempts] = useState<ExamAttemptHistory[]>([])
  const [openAttemptId, setOpenAttemptId] = useState<number | null>(null)
  const [attemptDetails, setAttemptDetails] = useState<Record<number, ExamAttemptHistory>>({})
  const [loadingAttemptId, setLoadingAttemptId] = useState<number | null>(null)

  // Import from quiz
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([])
  const [lessonId, setLessonId] = useState('')
  const [importIds, setImportIds] = useState<number[]>([])

  // Exam form
  const [examForm, setExamForm] = useState({ title: '', description: '', durationMinutes: '30', isActive: true })
  const [questionForm, setQuestionForm] = useState(emptyQuestion)

  // Tab states
  const [activePanel, setActivePanel] = useState<'questions' | 'attempts'>('questions')
  const [sideTab, setSideTab] = useState<'import' | 'manual' | 'ai'>('import')

  // AI generation state
  const [aiLessonId, setAiLessonId] = useState('')
  const [aiCount, setAiCount] = useState(5)
  const [aiAdditionalText, setAiAdditionalText] = useState('')
  const [aiUrls, setAiUrls] = useState<string[]>([''])
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiQuestions, setAiQuestions] = useState<AiGeneratedQuestion[]>([])
  const [aiError, setAiError] = useState('')
  const [aiSaving, setAiSaving] = useState(false)
  const [aiSuccess, setAiSuccess] = useState('')

  // ── Effects ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  const loadExams = () => fetchAdminExams().then((res) => setExams(res.data))

  useEffect(() => {
    if (user?.role === 'admin') {
      loadExams()
      fetchAdminLessons().then((res) => setLessons(res.data))
    }
  }, [user])

  // ── Exam handlers ─────────────────────────────────────────────────────────

  const openExam = (exam: Exam) => {
    setSelectedExam(exam)
    setExamForm({ title: exam.title, description: exam.description || '', durationMinutes: String(exam.durationMinutes), isActive: exam.isActive })
    fetchAdminExamQuestions(exam.id).then((res) => setQuestions(res.data))
    fetchAdminExamAttempts(exam.id).then((res) => setAttempts(res.data))
    setOpenAttemptId(null)
    setActivePanel('questions')
    resetAiState()
  }

  const saveExam = async () => {
    const payload = { ...examForm, durationMinutes: Number(examForm.durationMinutes) }
    if (selectedExam) {
      const res = await updateAdminExam(selectedExam.id, payload)
      setSelectedExam(res.data)
    } else {
      const res = await createAdminExam(payload)
      setSelectedExam(res.data)
    }
    await loadExams()
  }

  const addQuestion = async () => {
    if (!selectedExam) return
    await createAdminExamQuestion(selectedExam.id, { ...questionForm, xpReward: Number(questionForm.xpReward || 10) })
    setQuestionForm(emptyQuestion)
    fetchAdminExamQuestions(selectedExam.id).then((res) => setQuestions(res.data))
    await loadExams()
  }

  const loadQuizQuestions = (id: string) => {
    setLessonId(id)
    setImportIds([])
    if (id) fetchAdminQuestions(id).then((res) => setQuizQuestions(res.data))
    else setQuizQuestions([])
  }

  const importQuestions = async () => {
    if (!selectedExam || importIds.length === 0) return
    await importAdminExamQuestions(selectedExam.id, importIds)
    setImportIds([])
    fetchAdminExamQuestions(selectedExam.id).then((res) => setQuestions(res.data))
    await loadExams()
  }

  const removeQuestion = async (questionId: number) => {
    if (!selectedExam) return
    if (!confirm('Xóa câu hỏi này khỏi bài kiểm tra?')) return
    await deleteAdminExamQuestion(questionId)
    setQuestions((prev) => prev.filter((q) => q.id !== questionId))
    await loadExams()
  }

  const toggleAttemptDetail = async (attemptId: number) => {
    if (openAttemptId === attemptId) { setOpenAttemptId(null); return }
    setOpenAttemptId(attemptId)
    if (attemptDetails[attemptId]) return
    setLoadingAttemptId(attemptId)
    try {
      const res = await fetchAdminExamAttemptDetail(attemptId)
      setAttemptDetails((prev) => ({ ...prev, [attemptId]: res.data }))
    } finally { setLoadingAttemptId(null) }
  }

  // ── AI handlers ───────────────────────────────────────────────────────────

  const resetAiState = () => {
    setAiQuestions([])
    setAiError('')
    setAiSuccess('')
  }

  const handleGenerateAi = async () => {
    if (!aiLessonId) { setAiError('Vui lòng chọn bài học để làm nguồn nội dung.'); return }
    setAiGenerating(true)
    setAiError('')
    setAiSuccess('')
    setAiQuestions([])
    try {
      const validUrls = aiUrls.map((u) => u.trim()).filter((u) => u.startsWith('http'))
      const res = await generateAdminQuestions(
        aiLessonId, aiCount,
        aiAdditionalText.trim() || undefined,
        validUrls.length > 0 ? validUrls : undefined,
      )
      setAiQuestions((res.data as Omit<AiGeneratedQuestion, 'selected'>[]).map((q) => ({ ...q, selected: true })))
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setAiError(msg || 'Có lỗi khi gọi AI. Kiểm tra GEMINI_API_KEY.')
    } finally {
      setAiGenerating(false)
    }
  }

  const toggleAiSelect = (idx: number) =>
    setAiQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, selected: !q.selected } : q)))

  const removeAiQuestion = (idx: number) =>
    setAiQuestions((prev) => prev.filter((_, i) => i !== idx))

  const handleSaveAiQuestions = async () => {
    if (!selectedExam) return
    const toSave = aiQuestions.filter((q) => q.selected)
    if (toSave.length === 0) return
    setAiSaving(true)
    setAiError('')
    try {
      for (const q of toSave) {
        await createAdminExamQuestion(selectedExam.id, {
          questionText: q.questionText,
          explanation: q.explanation,
          xpReward: q.xpReward,
          answers: q.answers,
        })
      }
      await fetchAdminExamQuestions(selectedExam.id).then((res) => setQuestions(res.data))
      await loadExams()
      setAiSuccess(`Đã import ${toSave.length} câu hỏi vào đề kiểm tra!`)
      setAiQuestions([])
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setAiError(msg || 'Import thất bại. Vui lòng thử lại.')
    } finally {
      setAiSaving(false)
    }
  }

  if (loading || !user || user.role !== 'admin') return <LoadingScreen />

  const selectedCount = aiQuestions.filter((q) => q.selected).length
  const validUrlCount = aiUrls.filter((u) => u.trim().startsWith('http')).length

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-6xl mx-auto px-4 py-6">
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-4">
            <ArrowLeft size={14} /> Quay lại Admin
          </Link>
          <h1 className="font-playfair text-2xl font-bold text-amber-50">Quản lý bài kiểm tra</h1>
          <p className="text-amber-100/80 text-sm">Tạo đề, import câu từ quiz, sinh câu hỏi bằng AI và cấu hình XP</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full grid lg:grid-cols-[340px_minmax(0,1fr)] gap-6 items-start">
        {/* ── Left sidebar: exam list ── */}
        <aside className="lg:sticky lg:top-20 space-y-4">
          <button
            onClick={() => {
              setSelectedExam(null); setQuestions([]); setAttempts([])
              setOpenAttemptId(null); setActivePanel('questions')
              setExamForm({ title: '', description: '', durationMinutes: '30', isActive: true })
              resetAiState()
            }}
            className="btn-gold w-full flex items-center justify-center gap-2"
          >
            <Plus size={15} /> Tạo bài kiểm tra
          </button>

          <div className="dark-card rounded-xl p-3">
            <div className="flex items-center justify-between px-1 pb-3">
              <h2 className="font-playfair font-bold text-red-900">Danh sách đề</h2>
              <span className="text-xs text-stone-500">{exams.length} đề</span>
            </div>
            <div className="max-h-[620px] overflow-y-auto space-y-2 pr-1">
              {exams.map((exam) => {
                const isSelected = selectedExam?.id === exam.id
                return (
                  <button
                    key={exam.id}
                    onClick={() => openExam(exam)}
                    className={`w-full rounded-lg border p-3 text-left transition-all ${isSelected ? 'border-red-500 bg-red-50 ring-2 ring-red-100' : 'border-amber-200 bg-amber-50 hover:border-amber-400'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-red-900 leading-snug">{exam.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${exam.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-200 text-stone-600'}`}>
                        {exam.isActive ? 'Bật' : 'Tắt'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {exam.durationMinutes} phút · {exam.questions?.length || 0} câu · {exam.totalXp || 0} XP
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        {/* ── Main ── */}
        <main className="space-y-6">
          {/* Exam form */}
          <section className="dark-card rounded-xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                  {selectedExam ? 'Đang chỉnh sửa' : 'Tạo mới'}
                </p>
                <h2 className="font-playfair font-bold text-red-900 text-xl">
                  {selectedExam ? selectedExam.title : 'Bài kiểm tra mới'}
                </h2>
                <p className="text-stone-500 text-sm">Cấu hình thông tin đề, thời gian và trạng thái hiển thị.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={saveExam} className="btn-gold flex items-center gap-2">
                  <Save size={14} /> Lưu
                </button>
                {selectedExam && (
                  <button
                    onClick={async () => {
                      if (!confirm('Xóa bài kiểm tra này?')) return
                      await deleteAdminExam(selectedExam.id)
                      setSelectedExam(null); setQuestions([]); setAttempts([])
                      await loadExams()
                    }}
                    className="btn-outline flex items-center gap-2"
                  >
                    <Trash2 size={14} /> Xóa
                  </button>
                )}
              </div>
            </div>

            <div className="grid lg:grid-cols-[minmax(0,1fr)_260px] gap-5">
              <div className="grid sm:grid-cols-2 gap-3">
                <input value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} placeholder="Tên bài kiểm tra" className="input-hist" />
                <input type="number" value={examForm.durationMinutes} onChange={(e) => setExamForm({ ...examForm, durationMinutes: e.target.value })} min="1" className="input-hist" placeholder="Thời gian (phút)" />
                <textarea value={examForm.description} onChange={(e) => setExamForm({ ...examForm, description: e.target.value })} placeholder="Mô tả" className="input-hist sm:col-span-2" rows={3} />
                <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-stone-700">
                  <input type="checkbox" checked={examForm.isActive} onChange={(e) => setExamForm({ ...examForm, isActive: e.target.checked })} />
                  Cho phép user làm bài
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <MiniStat icon={<FileQuestion size={14} />} label="Câu hỏi" value={questions.length} />
                <MiniStat icon={<Award size={14} />} label="Tổng XP" value={totalExamXp(questions)} />
                <MiniStat icon={<Users size={14} />} label="Lượt làm" value={attempts.length} />
                <MiniStat icon={<Clock size={14} />} label="Phút" value={Number(examForm.durationMinutes) || 0} />
              </div>
            </div>
          </section>

          {selectedExam && (
            <>
              {/* Tab: Questions | Attempts */}
              <div className="flex rounded-xl border border-amber-200 bg-amber-50 p-1">
                {(['questions', 'attempts'] as const).map((panel) => (
                  <button
                    key={panel}
                    onClick={() => setActivePanel(panel)}
                    className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${activePanel === panel ? 'bg-red-800 text-amber-50' : 'text-red-900 hover:bg-amber-100'}`}
                  >
                    {panel === 'questions' ? `Câu hỏi (${questions.length})` : `Lượt làm (${attempts.length})`}
                  </button>
                ))}
              </div>

              {/* Questions tab */}
              {activePanel === 'questions' && (
                <section className="grid xl:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
                  {/* Left: question list */}
                  <div className="dark-card rounded-xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <h2 className="font-playfair font-bold text-red-900 text-lg">Câu hỏi trong đề</h2>
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                        Tổng XP {totalExamXp(questions)}
                      </span>
                    </div>
                    <div className="max-h-[760px] overflow-y-auto space-y-2 pr-1">
                      {questions.length === 0 ? (
                        <div className="text-center py-10 text-stone-500 text-sm">
                          <FileQuestion size={32} className="mx-auto mb-2 opacity-30" />
                          Chưa có câu hỏi. Dùng panel bên phải để thêm.
                        </div>
                      ) : questions.map((q, index) => (
                        <div key={q.id} className="flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-red-900 text-xs mb-0.5">Câu {index + 1}</p>
                            <p className="text-stone-800 leading-snug">{q.questionText || 'Chưa có nội dung câu hỏi'}</p>
                            <p className="mt-1 text-xs font-semibold text-amber-700">+{q.xpReward ?? 10} XP</p>
                          </div>
                          <button onClick={() => removeQuestion(q.id)} className="text-red-600 hover:text-red-800 flex-shrink-0 transition-colors" title="Xóa">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: 3-tab sidebar */}
                  <div className="dark-card rounded-xl overflow-hidden">
                    {/* Tab switcher */}
                    <div className="grid grid-cols-3 border-b" style={{ borderColor: 'rgba(180,83,9,0.2)' }}>
                      <SideTabBtn
                        active={sideTab === 'import'}
                        onClick={() => setSideTab('import')}
                        icon={<Download size={13} />}
                        label="Import Quiz"
                      />
                      <SideTabBtn
                        active={sideTab === 'manual'}
                        onClick={() => setSideTab('manual')}
                        icon={<PenLine size={13} />}
                        label="Thủ công"
                      />
                      <SideTabBtn
                        active={sideTab === 'ai'}
                        onClick={() => { setSideTab('ai'); resetAiState() }}
                        icon={<Sparkles size={13} />}
                        label="AI sinh câu"
                        highlight
                      />
                    </div>

                    {/* Import from quiz */}
                    {sideTab === 'import' && (
                      <div className="p-4 space-y-3">
                        <p className="text-stone-600 text-xs">Chọn bài học để lấy câu hỏi từ quiz tương ứng rồi import vào đề.</p>
                        <select value={lessonId} onChange={(e) => loadQuizQuestions(e.target.value)} className="input-hist">
                          <option value="">Chọn bài học</option>
                          {lessons.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
                        </select>
                        <div className="max-h-64 overflow-y-auto space-y-1.5">
                          {quizQuestions.length === 0 ? (
                            <p className="text-stone-500 text-xs py-2">Chọn bài học để xem câu hỏi quiz.</p>
                          ) : quizQuestions.map((q) => (
                            <label key={q.id} className="flex gap-2 rounded border border-amber-100 bg-amber-50 p-2 text-xs cursor-pointer hover:bg-amber-100 transition-colors">
                              <input
                                type="checkbox"
                                checked={importIds.includes(q.id)}
                                onChange={(e) => setImportIds((prev) => e.target.checked ? [...prev, q.id] : prev.filter((id) => id !== q.id))}
                              />
                              <span className="flex-1 leading-snug">
                                {q.questionText || 'Câu hỏi chưa có nội dung'}
                                <b className="text-amber-700 ml-1">+{q.xpReward ?? 10} XP</b>
                              </span>
                            </label>
                          ))}
                        </div>
                        <button
                          onClick={importQuestions}
                          disabled={importIds.length === 0}
                          className="btn-gold w-full text-sm disabled:opacity-50"
                        >
                          Import {importIds.length > 0 ? `${importIds.length} câu` : 'câu đã chọn'}
                        </button>
                      </div>
                    )}

                    {/* Manual create */}
                    {sideTab === 'manual' && (
                      <div className="p-4 space-y-3">
                        <p className="text-stone-600 text-xs">Nhập tay câu hỏi và 4 đáp án. Chọn radio để đánh dấu đáp án đúng.</p>
                        <textarea
                          value={questionForm.questionText}
                          onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                          placeholder="Nội dung câu hỏi"
                          className="input-hist"
                          rows={3}
                        />
                        <input
                          type="number"
                          value={questionForm.xpReward}
                          onChange={(e) => setQuestionForm({ ...questionForm, xpReward: e.target.value })}
                          className="input-hist"
                          min="0"
                          placeholder="XP khi đúng"
                        />
                        <div className="space-y-1.5">
                          {questionForm.answers.map((answer, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <input
                                type="radio"
                                checked={answer.isCorrect}
                                onChange={() => setQuestionForm({ ...questionForm, answers: questionForm.answers.map((a, i) => ({ ...a, isCorrect: i === index })) })}
                              />
                              <input
                                value={answer.answerText}
                                onChange={(e) => setQuestionForm({ ...questionForm, answers: questionForm.answers.map((a, i) => i === index ? { ...a, answerText: e.target.value } : a) })}
                                placeholder={`Đáp án ${index + 1}`}
                                className="input-hist flex-1"
                              />
                            </div>
                          ))}
                        </div>
                        <button onClick={addQuestion} className="btn-gold w-full text-sm">
                          <Plus size={14} className="inline mr-1" />Thêm câu hỏi
                        </button>
                      </div>
                    )}

                    {/* AI generate */}
                    {sideTab === 'ai' && (
                      <div className="p-4 space-y-4">
                        {/* Header */}
                        <div className="flex items-start gap-2">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{ background: 'linear-gradient(135deg, #7F1D1D, #B45309)', color: '#FEF3C7' }}
                          >
                            <Sparkles size={15} />
                          </div>
                          <div>
                            <p className="font-playfair font-bold text-red-900 text-sm">AI sinh câu hỏi</p>
                            <p className="text-stone-500 text-xs">
                              Gemini đọc nội dung bài học
                              {aiAdditionalText.trim() && ' + tài liệu bổ sung'}
                              {validUrlCount > 0 && ` + ${validUrlCount} URL`}
                              {' '}→ tạo câu trắc nghiệm
                            </p>
                          </div>
                        </div>

                        {/* Lesson selector (required) */}
                        <div>
                          <label className="block text-amber-800 text-xs font-semibold uppercase tracking-wide mb-1">
                            Bài học nguồn <span className="text-red-600">*</span>
                          </label>
                          <select
                            value={aiLessonId}
                            onChange={(e) => { setAiLessonId(e.target.value); resetAiState() }}
                            className="input-hist text-sm"
                          >
                            <option value="">Chọn bài học để lấy nội dung...</option>
                            {lessons.map((l) => (
                              <option key={l.id} value={l.id}>{l.year} · {l.title}</option>
                            ))}
                          </select>
                          <p className="text-stone-400 text-xs mt-1">AI sẽ đọc nội dung bài học này để sinh câu hỏi</p>
                        </div>

                        {/* Count */}
                        <div>
                          <label className="block text-amber-800 text-xs font-semibold uppercase tracking-wide mb-1.5">
                            Số câu cần sinh
                          </label>
                          <div className="flex gap-1.5">
                            {[5, 10, 15, 20].map((n) => (
                              <button
                                key={n}
                                onClick={() => setAiCount(n)}
                                className="flex-1 h-8 rounded-lg text-sm font-bold transition-all"
                                style={
                                  aiCount === n
                                    ? { background: '#B91C1C', color: '#FEF2F2' }
                                    : { background: 'rgba(245,230,200,0.7)', color: '#78350F', border: '1px solid rgba(180,83,9,0.3)' }
                                }
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Additional text (collapsible) */}
                        <details className="group">
                          <summary className="text-amber-800 text-xs font-semibold uppercase tracking-wide cursor-pointer list-none flex items-center justify-between">
                            Tài liệu văn bản bổ sung
                            <span className="text-stone-400 normal-case font-normal">tùy chọn ▾</span>
                          </summary>
                          <div className="mt-2">
                            <textarea
                              value={aiAdditionalText}
                              onChange={(e) => setAiAdditionalText(e.target.value)}
                              rows={3}
                              placeholder="Dán thêm ghi chú, giáo án... (tối đa 2000 ký tự)"
                              className="input-hist resize-y text-sm"
                              maxLength={2000}
                            />
                            <p className="text-stone-400 text-xs text-right">{aiAdditionalText.length}/2000</p>
                          </div>
                        </details>

                        {/* URLs (collapsible) */}
                        <details className="group">
                          <summary className="text-amber-800 text-xs font-semibold uppercase tracking-wide cursor-pointer list-none flex items-center justify-between">
                            Link URL tham khảo
                            <span className="text-stone-400 normal-case font-normal">tối đa 3 ▾</span>
                          </summary>
                          <div className="mt-2 space-y-1.5">
                            {aiUrls.map((url, i) => (
                              <div key={i} className="flex items-center gap-1.5">
                                <input
                                  type="url"
                                  value={url}
                                  onChange={(e) => setAiUrls(aiUrls.map((u, idx) => idx === i ? e.target.value : u))}
                                  placeholder="https://..."
                                  className="input-hist flex-1 text-sm"
                                  style={
                                    url.trim() && !url.trim().startsWith('http')
                                      ? { borderColor: 'rgba(220,38,38,0.5)' }
                                      : url.trim().startsWith('http')
                                      ? { borderColor: 'rgba(34,197,94,0.4)' }
                                      : {}
                                  }
                                />
                                {aiUrls.length > 1 && (
                                  <button onClick={() => setAiUrls(aiUrls.filter((_, idx) => idx !== i))} className="text-stone-400 hover:text-red-600 transition-colors">
                                    <X size={14} />
                                  </button>
                                )}
                              </div>
                            ))}
                            {aiUrls.length < 3 && (
                              <button onClick={() => setAiUrls([...aiUrls, ''])} className="text-amber-700 hover:text-red-800 text-xs font-semibold flex items-center gap-1 transition-colors">
                                <Plus size={11} /> Thêm URL
                              </button>
                            )}
                          </div>
                        </details>

                        {/* Generate button */}
                        <button
                          onClick={handleGenerateAi}
                          disabled={aiGenerating || !aiLessonId}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold text-white transition-all disabled:opacity-55"
                          style={{ background: 'linear-gradient(135deg, #B91C1C, #B45309)' }}
                        >
                          {aiGenerating
                            ? <><Loader2 size={14} className="animate-spin" /> Đang gọi Gemini...</>
                            : <><Sparkles size={14} /> Sinh {aiCount} câu hỏi</>
                          }
                        </button>
                        {aiGenerating && <p className="text-stone-400 text-xs text-center -mt-2">Thường mất 10–30 giây...</p>}

                        {/* Error */}
                        {aiError && (
                          <div className="flex items-start gap-2 p-3 rounded-lg text-xs text-red-700" style={{ background: '#FEE2E2', border: '1px solid rgba(220,38,38,0.3)' }}>
                            <AlertCircle size={13} className="flex-shrink-0 mt-0.5" /> {aiError}
                          </div>
                        )}

                        {/* Success */}
                        {aiSuccess && (
                          <div className="flex items-center gap-2 p-3 rounded-lg text-xs text-emerald-700" style={{ background: '#DCFCE7', border: '1px solid rgba(34,197,94,0.3)' }}>
                            <CheckCircle size={13} className="flex-shrink-0" /> {aiSuccess}
                          </div>
                        )}

                        {/* Preview & confirm */}
                        {aiQuestions.length > 0 && (
                          <div>
                            {/* Confirm bar */}
                            <div
                              className="flex items-center justify-between px-3 py-2.5 rounded-xl mb-3"
                              style={{ background: 'linear-gradient(135deg, rgba(21,128,61,0.12), rgba(21,128,61,0.06))', border: '1px solid rgba(21,128,61,0.3)' }}
                            >
                              <p className="text-emerald-800 text-xs font-semibold">
                                Chọn câu muốn import
                                <span className="text-stone-500 font-normal ml-1">({selectedCount}/{aiQuestions.length})</span>
                              </p>
                              <button
                                onClick={handleSaveAiQuestions}
                                disabled={aiSaving || selectedCount === 0}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all disabled:opacity-50"
                                style={{ background: '#15803D' }}
                              >
                                {aiSaving
                                  ? <><Loader2 size={11} className="animate-spin" /> Lưu...</>
                                  : <><Save size={11} /> Import {selectedCount} câu</>
                                }
                              </button>
                            </div>

                            {/* Question cards */}
                            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-0.5">
                              {aiQuestions.map((q, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-xl transition-all"
                                  style={{
                                    border: q.selected ? '1px solid rgba(21,128,61,0.4)' : '1px solid rgba(180,83,9,0.15)',
                                    background: q.selected ? '#FFFAEC' : '#F5F5F4',
                                    opacity: q.selected ? 1 : 0.55,
                                  }}
                                >
                                  <div className="flex items-start gap-2.5 p-3">
                                    {/* Checkbox */}
                                    <button
                                      onClick={() => toggleAiSelect(idx)}
                                      className="w-4 h-4 rounded flex-shrink-0 flex items-center justify-center transition-all mt-0.5"
                                      style={q.selected ? { background: '#16A34A', border: '1px solid #15803D' } : { background: 'white', border: '1px solid rgba(180,83,9,0.45)' }}
                                    >
                                      {q.selected && <CheckCircle size={10} className="text-white" />}
                                    </button>

                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-start gap-1 mb-1.5">
                                        <p className="text-stone-800 text-xs font-medium leading-snug flex-1">{q.questionText}</p>
                                        <button onClick={() => removeAiQuestion(idx)} className="text-stone-300 hover:text-red-500 transition-colors flex-shrink-0">
                                          <X size={12} />
                                        </button>
                                      </div>

                                      {/* Answers */}
                                      <div className="space-y-1">
                                        {q.answers.map((a, ai) => (
                                          <div
                                            key={ai}
                                            className="flex items-center gap-1 px-2 py-0.5 rounded text-xs"
                                            style={a.isCorrect ? { background: '#DCFCE7', color: '#166534' } : { background: 'rgba(245,230,200,0.4)', color: '#57534E' }}
                                          >
                                            <span className="font-bold w-3 flex-shrink-0">{a.isCorrect ? '✓' : String.fromCharCode(65 + ai)}</span>
                                            <span className="leading-snug">{a.answerText}</span>
                                          </div>
                                        ))}
                                      </div>

                                      {q.explanation && (
                                        <p className="text-stone-400 text-xs italic mt-1">💡 {q.explanation}</p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Bottom save */}
                            <button
                              onClick={handleSaveAiQuestions}
                              disabled={aiSaving || selectedCount === 0}
                              className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold text-white disabled:opacity-50"
                              style={{ background: '#15803D' }}
                            >
                              {aiSaving
                                ? <><Loader2 size={13} className="animate-spin" /> Đang import...</>
                                : <><Save size={13} /> Import {selectedCount}/{aiQuestions.length} câu vào đề</>
                              }
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Attempts tab */}
              {activePanel === 'attempts' && (
                <section className="dark-card rounded-xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h2 className="font-playfair font-bold text-red-900 text-lg">Lượt làm bài kiểm tra</h2>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">{attempts.length} lượt</span>
                  </div>
                  <div className="max-h-[760px] overflow-y-auto space-y-2 pr-1">
                    {attempts.length === 0
                      ? <p className="text-stone-500 text-sm">Chưa có lượt làm.</p>
                      : attempts.map((a) => (
                        <div key={a.id} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                          <button onClick={() => toggleAttemptDetail(a.id)} className="flex w-full flex-wrap items-start justify-between gap-3 text-left">
                            <span>
                              <b className="text-red-900">{a.user?.username || `User #${a.userId}`}</b>
                              <span className="block text-xs text-stone-500">{new Date(a.submittedAt).toLocaleString('vi-VN')}</span>
                            </span>
                            <span className="text-right">
                              <b className="text-red-900">{(a.score / 10).toFixed(1).replace(/\.0$/, '')}/10</b>
                              <span className="block text-xs text-stone-600">{a.correctCount}/{a.questionCount} đúng · +{a.xpEarned} XP · {a.isValid ? 'Hợp lệ' : 'Quá hạn'}</span>
                            </span>
                          </button>
                          <p className="mt-2 text-xs font-semibold text-amber-800">{openAttemptId === a.id ? 'Ẩn chi tiết' : 'Xem chi tiết bài làm'}</p>
                          {openAttemptId === a.id && (
                            <AdminExamAttemptDetail attempt={attemptDetails[a.id]} loading={loadingAttemptId === a.id} />
                          )}
                        </div>
                      ))
                    }
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>
      <Footer />
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SideTabBtn({
  active, onClick, icon, label, highlight,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  highlight?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-0.5 py-2.5 px-1 text-xs font-semibold transition-all"
      style={
        active
          ? highlight
            ? { background: 'linear-gradient(135deg, #7F1D1D, #B45309)', color: '#FEF3C7' }
            : { background: 'rgba(185,28,28,0.08)', color: '#7F1D1D', borderBottom: '2px solid #B91C1C' }
          : { color: highlight ? '#B45309' : '#78716C' }
      }
    >
      {icon}
      <span className="leading-none">{label}</span>
    </button>
  )
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#FBF4E2' }}>
      <p className="text-red-900 font-playfair">Đang tải...</p>
    </div>
  )
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
      <div className="mb-1 flex items-center gap-1.5 text-amber-700">
        {icon}
        <span className="text-[11px] font-semibold uppercase tracking-wide">{label}</span>
      </div>
      <p className="font-playfair text-xl font-bold text-red-900">{value}</p>
    </div>
  )
}

function AdminExamAttemptDetail({ attempt, loading }: { attempt?: ExamAttemptHistory; loading: boolean }) {
  if (loading) return <p className="mt-3 text-xs text-stone-500">Đang tải chi tiết bài làm...</p>
  if (!attempt) return <p className="mt-3 text-xs text-stone-500">Chưa có chi tiết.</p>

  return (
    <div className="mt-3 space-y-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3">
      <div className="flex flex-wrap justify-between gap-2 text-xs text-stone-600">
        <span>{attempt.correctCount}/{attempt.questionCount} câu đúng</span>
        <span>Thời gian: {formatDuration(attempt.durationSeconds)} · {attempt.isValid ? 'Hợp lệ' : 'Quá hạn'}</span>
      </div>
      {(attempt.answers || []).map((answer, index) => (
        <div
          key={answer.id}
          className="rounded-lg border p-3 text-xs"
          style={answer.isCorrect ? { background: '#F0FDF4', borderColor: '#BBF7D0' } : { background: '#FEF2F2', borderColor: '#FECACA' }}
        >
          <div className="flex items-start gap-2">
            {answer.isCorrect
              ? <CheckCircle size={14} className="mt-0.5 text-emerald-600" />
              : <XCircle size={14} className="mt-0.5 text-red-600" />
            }
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-stone-800">Câu {index + 1}: {answer.question?.questionText}</p>
              <p className={answer.isCorrect ? 'mt-1 text-emerald-700' : 'mt-1 text-red-700'}>
                Người dùng chọn: {answer.selectedAnswer?.answerText || 'Không rõ'}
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

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

function totalExamXp(questions: ExamQuestion[]) {
  return questions.reduce((sum, q) => sum + (q.xpReward ?? 10), 0)
}
