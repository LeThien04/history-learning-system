'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchLesson, fetchLessons, markLessonComplete, askBot } from '@/lib/api'
import { Lesson } from '@/types'
import { ArrowLeft, Clock, Calendar, CheckCircle, BookOpen, Award, ChevronLeft, ChevronRight, Scroll, Images, Film, ExternalLink, PlayCircle, Sparkles, Loader2, X } from 'lucide-react'

export default function LessonDetailPage() {
  const { user, loading, refreshUser } = useAuth()
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [lessonList, setLessonList] = useState<Lesson[]>([])
  const [fetching, setFetching] = useState(true)
  const [completing, setCompleting] = useState(false)
  const [xpEarned, setXpEarned] = useState(0)

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (user && id) {
      setFetching(true)
      setXpEarned(0)
      Promise.all([fetchLesson(id), fetchLessons()])
        .then(([lessonRes, lessonsRes]) => {
          setLesson(lessonRes.data)
          setLessonList(lessonsRes.data)
        })
        .catch(() => router.replace('/lessons'))
        .finally(() => setFetching(false))
    }
  }, [user, id, router])

  const handleComplete = async () => {
    if (!lesson || lesson.progress?.isCompleted) return
    setCompleting(true)
    try {
      const res = await markLessonComplete(lesson.id)
      setLesson((prev) => (prev ? { ...prev, progress: res.data.progress } : prev))
      setXpEarned(res.data.xpEarned || 0)
      if (res.data.xpEarned > 0) {
        refreshUser()
      }
    } finally {
      setCompleting(false)
    }
  }

  if (loading || fetching || !user) return <LoadingScreen />
  if (!lesson) return null

  const isCompleted = lesson.progress?.isCompleted
  const hasQuiz = !!lesson.quiz
  const linkImages = lesson.linkImages || []
  const linkVideos = lesson.linkVideos || []
  const heroImage = lesson.thumbnailUrl || linkImages[0]
  const quizScore = lesson.progress?.quizScore
  const quizScore10 = quizScore !== undefined ? (quizScore / 10).toFixed(1).replace(/\.0$/, '') : null
  const currentLessonIndex = lessonList.findIndex((item) => item.id === lesson.id)
  const previousLesson = currentLessonIndex > 0 ? lessonList[currentLessonIndex - 1] : null
  const nextLesson = currentLessonIndex >= 0 && currentLessonIndex < lessonList.length - 1 ? lessonList[currentLessonIndex + 1] : null

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <div className="hist-banner">
        {heroImage && <img src={heroImage} alt={lesson.title} className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity" />}
        <div className="hist-banner-grid" />
        <div className="absolute right-0 bottom-0 text-amber-200/10 text-[18rem] font-bold leading-none select-none pointer-events-none">★</div>

        <div className="relative max-w-5xl mx-auto px-4 py-10">
          <Link href="/lessons" className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-6 transition-colors">
            <ArrowLeft size={14} />
            Quay lại danh sách bài
          </Link>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span
              className="period-badge"
              style={{
                background: 'rgba(255, 250, 236, 0.18)',
                color: '#FEF3C7',
                border: '1px solid rgba(252, 211, 77, 0.45)',
              }}
            >
              {lesson.period}
            </span>
            <span
              className="period-badge"
              style={{
                background: 'rgba(252, 211, 77, 0.2)',
                color: '#FEF3C7',
                border: '1px solid rgba(252, 211, 77, 0.45)',
              }}
            >
              {lesson.year}
            </span>
            {isCompleted && (
              <span
                className="period-badge flex items-center gap-1"
                style={{
                  background: 'rgba(34, 197, 94, 0.22)',
                  color: '#DCFCE7',
                  border: '1px solid rgba(134, 239, 172, 0.55)',
                }}
              >
                <CheckCircle size={10} /> Đã hoàn thành
              </span>
            )}
          </div>

          <h1 className="font-playfair text-3xl md:text-4xl font-bold text-amber-50 mb-3 leading-tight">{lesson.title}</h1>

          {lesson.summary && <p className="text-amber-100/85 font-lora italic text-base mb-6 max-w-2xl leading-relaxed">{lesson.summary}</p>}

          <div className="flex flex-wrap items-center gap-4 text-amber-100/80 text-sm">
            <div className="flex items-center gap-1.5">
              <Clock size={14} />
              <span>{lesson.readingTime} phút đọc</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={14} />
              <span>Năm {lesson.year}</span>
            </div>
            {lesson.topic && (
              <div className="flex items-center gap-1.5">
                <BookOpen size={14} />
                <span>{lesson.topic.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-10 flex-1 w-full">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Article */}
          <article className="lg:col-span-2">
            {(linkImages.length > 0 || linkVideos.length > 0) && (
              <div className="dark-card rounded-2xl p-5 mb-6 space-y-6">
                {linkImages.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <Images size={16} className="text-red-800" />
                      <h2 className="font-playfair font-bold text-red-900">Hình ảnh tư liệu</h2>
                      <span className="text-stone-500 text-xs">({linkImages.length})</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {linkImages.map((url, index) => (
                        <a key={`${url}-${index}`} href={url} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-lg border border-amber-200 bg-amber-50">
                          <img src={url} alt={`${lesson.title} - ảnh ${index + 1}`} className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        </a>
                      ))}
                    </div>
                  </section>
                )}

                {linkVideos.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <Film size={16} className="text-red-800" />
                      <h2 className="font-playfair font-bold text-red-900">Video tư liệu</h2>
                      <span className="text-stone-500 text-xs">({linkVideos.length})</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {linkVideos.map((url, index) => (
                        <VideoResource key={`${url}-${index}`} url={url} index={index} />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            <div className="parchment-card rounded-2xl p-8 mb-6">
              {/* Selection hint */}
              <div className="flex items-center gap-1.5 mb-5 text-xs text-amber-700 opacity-70 select-none">
                <Sparkles size={11} />
                <span>Bôi đen bất kỳ đoạn văn để hỏi AI giải thích thêm</span>
              </div>
              <div
                className="prose-hist relative"
                dangerouslySetInnerHTML={{
                  __html: formatContent(lesson.content),
                }}
              />
            </div>

            {/* Chunk sections (if available) */}
            {lesson.chunks && lesson.chunks.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Scroll size={16} className="text-red-800" />
                  <h3 className="font-playfair text-red-900 font-semibold">Nội dung chi tiết</h3>
                  <div
                    className="flex-1 h-px"
                    style={{
                      background: 'linear-gradient(to right, rgba(180, 83, 9, 0.4), transparent)',
                    }}
                  />
                </div>
                {lesson.chunks.map((chunk, i) => (
                  <div key={chunk.id} className="dark-card rounded-xl px-5 py-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-red-700 text-xs font-bold">#{i + 1}</span>
                      {chunk.keywords && <span className="text-stone-500 text-xs">{chunk.keywords}</span>}
                    </div>
                    <p className="text-stone-700 text-sm font-lora leading-relaxed">{chunk.content}</p>
                  </div>
                ))}
              </div>
            )}

            <LessonNavigation previousLesson={previousLesson} nextLesson={nextLesson} />
          </article>

          {/* Sidebar */}
          <aside className="space-y-4">
            {/* Complete lesson */}
            <div className="dark-card rounded-xl p-5">
              <h3 className="font-playfair font-bold text-red-900 mb-3 flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-600" />
                Tiến độ học
              </h3>

              {isCompleted ? (
                <div className="text-center py-3">
                  <div className="text-4xl mb-2">✅</div>
                  <p className="text-emerald-700 font-semibold text-sm">Bài học hoàn thành!</p>
                  {lesson.progress?.completedAt && <p className="text-stone-500 text-xs mt-1">{new Date(lesson.progress.completedAt).toLocaleDateString('vi-VN')}</p>}
                </div>
              ) : (
                <button onClick={handleComplete} disabled={completing} className="btn-gold w-full flex items-center justify-center gap-2 text-sm disabled:opacity-60">
                  {completing ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <CheckCircle size={15} />}
                  {completing ? 'Đang xử lý...' : 'Đánh dấu đã đọc'}
                </button>
              )}

              {xpEarned > 0 && <div className="alert-success mt-3 p-2 rounded-lg text-xs text-center animate-in">+{xpEarned} XP! Tiếp tục học tốt! 🎉</div>}
            </div>

            {/* Quiz CTA */}
            {hasQuiz && (
              <div className="red-card rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Award size={16} className="text-amber-200" />
                  <h3 className="font-playfair font-bold text-amber-50">Làm bài kiểm tra</h3>
                </div>
                <p className="text-amber-100/85 text-xs mb-4 font-lora">{lesson.progress?.quizCompleted && quizScore10 ? `Điểm cao nhất: ${quizScore10}/10` : 'Kiểm tra kiến thức sau khi đọc bài và nhận XP thưởng'}</p>
                <Link href={`/quiz/${lesson.id}`}>
                  <button className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold bg-amber-200 text-red-900 hover:bg-amber-100 transition-colors border border-amber-300">
                    {lesson.progress?.quizCompleted ? 'Làm lại' : 'Bắt đầu quiz'}
                    <ChevronRight size={14} />
                  </button>
                </Link>
              </div>
            )}

            {/* Key facts */}
            <div className="parchment-card rounded-xl p-5">
              <h3 className="relative font-playfair font-bold text-red-900 mb-4 flex items-center gap-2">
                <span className="text-amber-700">★</span> Thông tin chính
              </h3>
              <div className="relative space-y-3">
                <InfoRow label="Giai đoạn" value={lesson.period} />
                <InfoRow label="Năm" value={String(lesson.year)} />
                <InfoRow label="Thời gian đọc" value={`${lesson.readingTime} phút`} />
                <InfoRow label="XP thưởng" value={`${lesson.xpReward ?? 10} XP`} />
                <InfoRow label="Hình ảnh" value={`${linkImages.length} tư liệu`} />
                <InfoRow label="Video" value={`${linkVideos.length} tư liệu`} />
                {lesson.topic && <InfoRow label="Chủ đề" value={lesson.topic.name} />}
              </div>
            </div>

            {/* Navigation */}
            <div className="dark-card rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <Link href="/lessons" className="flex items-center gap-1.5 text-stone-600 hover:text-red-800 text-sm transition-colors">
                  <ArrowLeft size={14} /> Danh sách bài
                </Link>
                {hasQuiz && (
                  <Link href={`/quiz/${lesson.id}`} className="flex items-center gap-1.5 text-red-800 hover:text-red-700 text-sm transition-colors font-semibold">
                    Làm quiz <ChevronRight size={14} />
                  </Link>
                )}
              </div>
              <LessonNavigation previousLesson={previousLesson} nextLesson={nextLesson} compact />
            </div>
          </aside>
        </div>
      </div>

      <TextSelectionAI lessonTitle={lesson.title} lessonYear={lesson.year} lessonPeriod={lesson.period} />
      <Footer />
    </div>
  )
}

function LessonNavigation({ previousLesson, nextLesson, compact = false }: { previousLesson: Lesson | null; nextLesson: Lesson | null; compact?: boolean }) {
  if (!previousLesson && !nextLesson) return null

  const baseClass = compact ? 'min-h-[44px] px-3 py-2 text-xs' : 'min-h-[64px] px-4 py-3 text-sm'

  return (
    <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
      {previousLesson ? (
        <Link href={`/lessons/${previousLesson.id}`} className={`${baseClass} flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 text-stone-700 hover:bg-amber-100 hover:text-red-800 transition-colors`}>
          <ChevronLeft size={16} className="flex-shrink-0 text-red-800" />
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-amber-800">Bài trước</span>
            <span className="block truncate font-semibold">{previousLesson.title}</span>
          </span>
        </Link>
      ) : (
        !compact && <div />
      )}

      {nextLesson ? (
        <Link href={`/lessons/${nextLesson.id}`} className={`${baseClass} flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-red-800 text-amber-50 hover:bg-red-700 transition-colors`}>
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-amber-200">Bài tiếp theo</span>
            <span className="block truncate font-semibold">{nextLesson.title}</span>
          </span>
          <ChevronRight size={16} className="flex-shrink-0 text-amber-200" />
        </Link>
      ) : (
        !compact && (
          <div className={`${baseClass} flex items-center rounded-lg border border-amber-200 bg-amber-50/60 text-stone-500`}>
            <span className="font-semibold">Bạn đã ở bài cuối cùng</span>
          </div>
        )
      )}
    </div>
  )
}

function VideoResource({ url, index }: { url: string; index: number }) {
  const id = getYouTubeId(url)
  if (isVideoFile(url)) {
    return (
      <div className="overflow-hidden rounded-lg border border-amber-200 bg-amber-50">
        <video controls preload="metadata" className="aspect-video w-full bg-black">
          <source src={url} />
        </video>
      </div>
    )
  }

  if (id) {
    return (
      <div className="overflow-hidden rounded-lg border border-amber-200 bg-amber-50">
        <iframe src={`https://www.youtube.com/embed/${id}`} title={`Video tư liệu ${index + 1}`} className="aspect-video w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
      </div>
    )
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" className="flex min-h-[88px] items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-red-900 hover:bg-amber-100 transition-colors">
      <PlayCircle size={22} className="text-red-800 flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Video tư liệu {index + 1}</p>
        <p className="text-xs text-stone-600 truncate">{url}</p>
      </div>
      <ExternalLink size={14} className="text-amber-800 flex-shrink-0" />
    </a>
  )
}

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/)
  return match?.[1] || null
}

function isVideoFile(url: string): boolean {
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url)
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-1.5" style={{ borderBottom: '1px solid rgba(180, 83, 9, 0.18)' }}>
      <span className="text-amber-800 text-xs font-semibold uppercase tracking-wide">{label}</span>
      <span className="text-stone-800 text-xs font-medium">{value}</span>
    </div>
  )
}

function formatContent(content: string): string {
  if (!content) return ''
  return content
    .split('\n\n')
    .map((para) => {
      if (para.startsWith('# ')) return `<h2>${para.slice(2)}</h2>`
      if (para.startsWith('## ')) return `<h3>${para.slice(3)}</h3>`
      if (para.startsWith('**') && para.endsWith('**')) return `<h2>${para.slice(2, -2)}</h2>`
      return `<p>${para.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</p>`
    })
    .join('')
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#FBF4E2' }}>
      <div className="text-center">
        <div className="text-5xl animate-pulse mb-4 text-red-700">★</div>
        <p className="text-red-900 font-playfair">Đang tải bài học...</p>
      </div>
    </div>
  )
}

// ── Inline AI assistant ────────────────────────────────────────────────────────

const POPUP_W = 460

function TextSelectionAI({
  lessonTitle,
  lessonYear,
  lessonPeriod,
}: {
  lessonTitle: string
  lessonYear: number
  lessonPeriod: string
}) {
  const [popup, setPopup] = useState<{
    text: string
    left: number   // popup left edge, viewport-relative (already clamped)
    top: number    // popup top, viewport-relative
    arrowLeft: number // where the caret tip should be inside the popup
  } | null>(null)
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [answer, setAnswer] = useState('')
  const popupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onMouseUp = (e: MouseEvent) => {
      if (popupRef.current?.contains(e.target as Node)) return
      // Defer so the browser finishes updating the Selection object
      setTimeout(() => {
        const sel = window.getSelection()
        if (!sel || sel.isCollapsed) return
        const text = sel.toString().trim()
        if (text.length < 10 || text.length > 600) return
        const range = sel.getRangeAt(0)
        const rect = range.getBoundingClientRect()
        const midX = rect.left + rect.width / 2
        // Clamp popup to viewport
        const rawLeft = midX - POPUP_W / 2
        const left = Math.max(8, Math.min(rawLeft, window.innerWidth - POPUP_W - 8))
        const arrowLeft = midX - left
        const top = rect.bottom + 10
        setPopup({ text, left, top, arrowLeft })
        setPhase('idle')
        setAnswer('')
      }, 10)
    }

    const onMouseDown = (e: MouseEvent) => {
      if (popupRef.current?.contains(e.target as Node)) return
      setPopup(null)
      setPhase('idle')
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setPopup(null); setPhase('idle') }
    }

    const onScroll = (e: Event) => {
      if (popupRef.current?.contains(e.target as Node)) return
      setPopup(null)
      setPhase('idle')
    }

    document.addEventListener('mouseup', onMouseUp)
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [])

  const ask = async () => {
    if (!popup) return
    setPhase('loading')
    try {
      const question = `${popup.text.substring(0, 400)}\n\nGiải thích thêm về đoạn lịch sử trên, liên hệ bối cảnh ${lessonPeriod} (${lessonYear}) trong bài "${lessonTitle}".`
      const res = await askBot(question)
      setAnswer(res.data.answer)
      setPhase('done')
    } catch {
      setPhase('error')
    }
  }

  if (!popup) return null

  return (
    <div
      ref={popupRef}
      className="fixed z-[9000] rounded-xl overflow-hidden text-sm"
      style={{
        width: POPUP_W,
        left: popup.left,
        top: popup.top,
        background: '#FFFAEC',
        border: '1px solid rgba(180,83,9,0.38)',
        boxShadow: '0 10px 36px rgba(127,29,29,0.22), 0 2px 8px rgba(0,0,0,0.08)',
      }}
    >
      {/* Arrow pointing up toward the selection */}
      <div
        className="absolute -top-[7px] w-3.5 h-3.5 rotate-45"
        style={{
          left: Math.max(10, Math.min(popup.arrowLeft - 7, POPUP_W - 24)),
          background: 'linear-gradient(135deg, #7F1D1D, #92400E)',
          borderTop: '1px solid rgba(180,83,9,0.38)',
          borderLeft: '1px solid rgba(180,83,9,0.38)',
        }}
      />

      {/* Header */}
      <div
        className="flex items-center gap-2 px-3 py-2.5"
        style={{ background: 'linear-gradient(135deg, #7F1D1D, #92400E)', color: '#FEF3C7' }}
      >
        <Sparkles size={13} className="flex-shrink-0 opacity-90" />
        <p className="text-xs font-semibold flex-1 min-w-0 truncate">
          &ldquo;{popup.text.length > 52 ? popup.text.substring(0, 52) + '…' : popup.text}&rdquo;
        </p>
        <button
          onClick={() => { setPopup(null); setPhase('idle') }}
          className="flex-shrink-0 opacity-75 hover:opacity-100 transition-opacity"
        >
          <X size={13} />
        </button>
      </div>

      {/* Body */}
      <div className="p-3">
        {phase === 'idle' && (
          <button
            onClick={ask}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #B91C1C, #B45309)', color: '#FEF3C7' }}
          >
            <Sparkles size={12} /> Hỏi AI giải thích đoạn này
          </button>
        )}

        {phase === 'loading' && (
          <div className="flex items-center justify-center gap-2 py-3 text-xs text-stone-500">
            <Loader2 size={13} className="animate-spin text-red-800" />
            <span>AI đang giải thích...</span>
          </div>
        )}

        {phase === 'error' && (
          <div className="space-y-1.5 py-1 text-xs">
            <p className="text-red-700">Không lấy được giải thích. Vui lòng thử lại.</p>
            <button onClick={ask} className="font-semibold text-red-800 underline underline-offset-2">
              Thử lại
            </button>
          </div>
        )}

        {phase === 'done' && answer && (
          <div className="space-y-2.5">
            <div
              className="text-sm leading-relaxed text-stone-700 max-h-80 overflow-y-auto font-lora pr-1"
              style={{ scrollbarWidth: 'thin' }}
            >
              {answer}
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={ask}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-red-800 transition-colors"
              >
                <Sparkles size={10} /> Hỏi lại
              </button>
              <span className="text-xs text-stone-400">Nhấn Esc để đóng</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
