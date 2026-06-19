'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import XPProgressBar from '@/components/XPProgressBar'
import { fetchLessons, fetchLeaderboard, fetchExams } from '@/lib/api'
import { Exam, Lesson, LeaderboardEntry } from '@/types'
import { BookOpen, MessageSquare, Trophy, Star, ChevronRight, Flame, TrendingUp, Users, ClipboardList, Clock, Award } from 'lucide-react'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [exams, setExams] = useState<Exam[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      Promise.all([fetchLessons(), fetchLeaderboard(), fetchExams()])
        .then(([lessonsRes, lbRes, examsRes]) => {
          setLessons(lessonsRes.data)
          setLeaderboard(lbRes.data.slice(0, 5))
          setExams(examsRes.data.slice(0, 3))
        })
        .finally(() => setDataLoading(false))
    }
  }, [user])

  if (loading || !user) return <LoadingScreen />

  const completedCount = lessons.filter((l) => l.progress?.isCompleted).length
  const quizCount = lessons.filter((l) => l.progress?.quizCompleted).length
  const recentLessons = lessons.filter((l) => !l.progress?.isCompleted).slice(0, 3)
  const completedLessons = lessons.filter((l) => l.progress?.isCompleted).slice(0, 3)
  const myRank = leaderboard.findIndex((e) => e.id === user.id) + 1

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero banner */}
      <section
        className="relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #B91C1C 0%, #9B2C2C 45%, #7F1D1D 100%)',
          borderBottom: '3px solid #D97706',
        }}
      >
        {/* Decorative map grid overlay */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, #FCD34D 0, #FCD34D 1px, transparent 0, transparent 60px), repeating-linear-gradient(90deg, #FCD34D 0, #FCD34D 1px, transparent 0, transparent 60px)',
        }} />

        {/* Star motifs */}
        <div className="absolute top-8 right-12 text-amber-300/15 text-8xl font-bold select-none pointer-events-none">★</div>
        <div className="absolute bottom-4 left-8 text-amber-200/10 text-6xl font-bold select-none pointer-events-none">★</div>

        <div className="relative max-w-7xl mx-auto px-4 py-10 md:py-14">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-amber-300 text-sm">★</span>
                <span className="text-amber-200 text-sm font-medium tracking-widest uppercase">Chào mừng trở lại</span>
              </div>
              <h1 className="font-playfair text-3xl md:text-4xl font-bold mb-2 leading-tight">
                <span className="text-amber-50">Xin chào, </span>
                <span style={{ background: 'linear-gradient(to right, #FEF3C7, #FCD34D)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {user.username}
                </span>
              </h1>
              <p className="text-amber-100/85 text-base mb-6 font-lora italic">
                "Dân ta phải biết sử ta, cho tường gốc tích nước nhà Việt Nam."
              </p>

              <XPProgressBar xp={user.xp} level={user.level} showDetails />

              <div className="flex flex-wrap gap-3 mt-6">
                <Link href="/lessons">
                  <button className="btn-gold flex items-center gap-2 text-sm">
                    <BookOpen size={15} />
                    Tiếp tục học
                  </button>
                </Link>
                <Link href="/chatbot">
                  <button className="btn-outline-dark flex items-center gap-2 text-sm">
                    <MessageSquare size={15} />
                    Hỏi AI Lịch Sử
                  </button>
                </Link>
                <Link href="/exams">
                  <button className="btn-outline-dark flex items-center gap-2 text-sm">
                    <ClipboardList size={15} />
                    Làm bài kiểm tra
                  </button>
                </Link>
              </div>
            </div>

            {/* Stats panel */}
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                icon={<BookOpen size={20} className="text-amber-200" />}
                value={completedCount}
                total={lessons.length}
                label="Bài đã học"
                color="#FCD34D"
              />
              <StatCard
                icon={<Trophy size={20} className="text-amber-200" />}
                value={quizCount}
                total={lessons.length}
                label="Quiz hoàn thành"
                color="#FBBF24"
              />
              <StatCard
                icon={<ClipboardList size={20} className="text-amber-200" />}
                value={exams.length}
                label="Bài kiểm tra"
                color="#FCD34D"
              />
              <StatCard
                icon={<Flame size={20} className="text-amber-200" />}
                value={user.xp}
                label="Điểm kinh nghiệm"
                color="#F59E0B"
                unit="XP"
              />
              <StatCard
                icon={<Star size={20} className="text-amber-200" fill="currentColor" />}
                value={`#${myRank || '-'}`}
                label="Xếp hạng"
                color="#FCD34D"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">

            {/* Continue learning */}
            {recentLessons.length > 0 && (
              <section>
                <SectionHeader icon={<TrendingUp size={18} />} title="Tiếp tục học" link="/lessons" />
                <div className="space-y-3 mt-4">
                  {recentLessons.map((lesson) => (
                    <LessonRow key={lesson.id} lesson={lesson} />
                  ))}
                </div>
              </section>
            )}

            {/* Completed */}
            {completedLessons.length > 0 && (
              <section>
                <SectionHeader icon={<Trophy size={18} />} title="Đã hoàn thành" link="/lessons" />
                <div className="space-y-3 mt-4">
                  {completedLessons.map((lesson) => (
                    <LessonRow key={lesson.id} lesson={lesson} completed />
                  ))}
                </div>
              </section>
            )}

            {/* Quick access */}
            {exams.length > 0 && (
              <section>
                <SectionHeader icon={<ClipboardList size={18} />} title="Bài kiểm tra đang mở" link="/exams" />
                <div className="grid sm:grid-cols-2 gap-3 mt-4">
                  {exams.map((exam) => (
                    <ExamCard key={exam.id} exam={exam} />
                  ))}
                </div>
              </section>
            )}

            {/* Quick access */}
            <section>
              <SectionHeader icon={<MessageSquare size={18} />} title="Hỏi AI Lịch Sử" />
              <div className="mt-4 rounded-xl p-5 dark-card">
                <p className="text-stone-700 text-sm mb-4 font-lora">
                  Chatbot AI sẽ trả lời các câu hỏi về lịch sử Việt Nam dựa trên tài liệu bài học, kèm theo nguồn trích dẫn cụ thể.
                </p>
                <div className="grid sm:grid-cols-2 gap-2 mb-4">
                  {SAMPLE_QUESTIONS.map((q) => (
                    <Link key={q} href={`/chatbot?q=${encodeURIComponent(q)}`}>
                      <div className="text-xs text-red-900/80 px-3 py-2 rounded-lg hover:text-red-900 hover:bg-amber-100 transition-colors cursor-pointer" style={{ background: 'rgba(245, 230, 200, 0.6)', border: '1px solid rgba(180, 83, 9, 0.25)' }}>
                        "{q}"
                      </div>
                    </Link>
                  ))}
                </div>
                <Link href="/chatbot">
                  <button className="btn-gold flex items-center gap-2 text-sm w-full justify-center">
                    <MessageSquare size={15} />
                    Mở Chatbot AI
                  </button>
                </Link>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Leaderboard */}
            <section>
              <SectionHeader icon={<Users size={18} />} title="Bảng xếp hạng" />
              <div className="mt-4 rounded-xl overflow-hidden dark-card">
                {leaderboard.map((entry, i) => (
                  <Link
                    key={entry.id}
                    href={`/users/${entry.id}`}
                    className={`flex items-center gap-3 px-4 py-3 ${i < leaderboard.length - 1 ? 'border-b' : ''} ${entry.id === user.id ? 'bg-amber-200/50' : ''}`}
                    style={{ borderColor: 'rgba(180, 83, 9, 0.18)' }}
                  >
                    <span className={`w-6 text-center text-sm font-bold ${i === 0 ? 'text-amber-600' : i === 1 ? 'text-amber-700' : i === 2 ? 'text-amber-800' : 'text-stone-500'}`}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
                    </span>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-red-50" style={{ background: 'linear-gradient(135deg, #B91C1C, #7F1D1D)' }}>
                      {entry.username[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${entry.id === user.id ? 'text-red-900' : 'text-stone-800'}`}>{entry.username}</p>
                      <p className="text-stone-500 text-xs">Lv.{entry.level}</p>
                    </div>
                    <div className="flex items-center gap-1 text-amber-700 text-xs font-semibold">
                      <Star size={10} fill="currentColor" />
                      {entry.xp}
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Periods overview */}
            <section>
              <SectionHeader icon={<BookOpen size={18} />} title="Giai đoạn lịch sử" />
              <div className="mt-4 space-y-3">
                <PeriodCard period="1945–1954" label="Kháng chiến chống Pháp" color="#B91C1C" lessons={lessons.filter(l => l.period === '1945-1954')} />
                <PeriodCard period="1954–1975" label="Kháng chiến chống Mỹ" color="#B45309" lessons={lessons.filter(l => l.period === '1954-1975')} />
              </div>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

function StatCard({ icon, value, total, label, color, unit }: {
  icon: React.ReactNode
  value: number | string
  total?: number
  label: string
  color: string
  unit?: string
}) {
  const percent = total ? Math.round((Number(value) / total) * 100) : null
  return (
    <div className="rounded-xl p-4 backdrop-blur-sm" style={{ background: 'rgba(255, 250, 236, 0.12)', border: '1px solid rgba(252, 211, 77, 0.35)' }}>
      <div className="flex items-center gap-2 mb-2">{icon}</div>
      <p className="text-2xl font-playfair font-bold text-amber-50">
        {value}{unit && <span className="text-sm text-amber-200/80 ml-1">{unit}</span>}
        {total && <span className="text-sm text-amber-200/60">/{total}</span>}
      </p>
      <p className="text-amber-100/80 text-xs mt-0.5">{label}</p>
      {percent !== null && (
        <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255, 250, 236, 0.18)' }}>
          <div className="h-full rounded-full" style={{ width: `${percent}%`, background: `linear-gradient(to right, ${color}, #FEF3C7)` }} />
        </div>
      )}
    </div>
  )
}

function SectionHeader({ icon, title, link }: { icon: React.ReactNode; title: string; link?: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-red-800">{icon}</span>
        <h2 className="font-playfair font-bold text-red-900 text-lg">{title}</h2>
      </div>
      {link && (
        <Link href={link} className="flex items-center gap-1 text-amber-700 hover:text-red-700 text-xs transition-colors font-medium">
          Xem tất cả <ChevronRight size={12} />
        </Link>
      )}
    </div>
  )
}

function LessonRow({ lesson, completed }: { lesson: Lesson; completed?: boolean }) {
  return (
    <Link href={`/lessons/${lesson.id}`}>
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl dark-card hover:border-red-700/40 hover:shadow-md transition-all group cursor-pointer">
        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${completed ? 'bg-emerald-600' : 'bg-amber-600'}`} />
        <div className="flex-1 min-w-0">
          <p className="text-stone-800 text-sm font-medium truncate group-hover:text-red-800 transition-colors">
            {lesson.title}
          </p>
          <p className="text-stone-500 text-xs">{lesson.year} · {lesson.readingTime} phút</p>
        </div>
        <ChevronRight size={14} className="text-stone-400 group-hover:text-red-700 transition-colors flex-shrink-0" />
      </div>
    </Link>
  )
}

function ExamCard({ exam }: { exam: Exam }) {
  return (
    <Link href={`/exams/${exam.id}`}>
      <div className="group rounded-xl p-4 dark-card hover:border-red-700/40 hover:shadow-md transition-all cursor-pointer h-full">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#7F1D1D', color: '#FEF3C7' }}>
            <ClipboardList size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-playfair font-bold text-red-900 group-hover:text-red-700 transition-colors line-clamp-2">{exam.title}</p>
            <p className="text-stone-600 text-xs mt-1 line-clamp-2">{exam.description || 'Bài kiểm tra tổng hợp kiến thức'}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-stone-600"><Clock size={12} /> {exam.durationMinutes} phút</span>
          <span className="inline-flex items-center gap-1 text-red-800"><ClipboardList size={12} /> {exam.questionCount || 0} câu</span>
          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold"><Award size={12} /> {exam.totalXp || 0} XP</span>
        </div>
        <div className="mt-4 flex items-center gap-1 text-red-800 text-sm font-semibold">
          Làm bài <ChevronRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </Link>
  )
}

function PeriodCard({ period, label, color, lessons }: { period: string; label: string; color: string; lessons: Lesson[] }) {
  const done = lessons.filter((l) => l.progress?.isCompleted).length
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0
  return (
    <Link href={`/lessons?period=${period.replace('–', '-')}`}>
      <div className="rounded-xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer" style={{ background: `linear-gradient(135deg, ${color}1F, ${color}0A), #FFFAEC`, border: `1px solid ${color}40` }}>
        <p className="text-amber-700 text-xs font-semibold tracking-widest uppercase mb-0.5">{period}</p>
        <p className="text-red-900 text-sm font-medium font-lora italic mb-3">{label}</p>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-stone-600">{done}/{lessons.length} bài</span>
          <span className="text-red-800 font-semibold">{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(120, 53, 15, 0.12)' }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: `linear-gradient(to right, ${color}, #F59E0B)` }} />
        </div>
      </div>
    </Link>
  )
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#FBF4E2' }}>
      <div className="text-center space-y-4">
        <div className="text-5xl animate-pulse text-red-700">★</div>
        <p className="text-red-900 font-playfair">Đang tải...</p>
      </div>
    </div>
  )
}

const SAMPLE_QUESTIONS = [
  'Cách mạng tháng Tám diễn ra như thế nào?',
  'Ý nghĩa của chiến thắng Điện Biên Phủ?',
  'Hiệp định Paris 1973 có nội dung gì?',
  'Ai là tổng tư lệnh chiến dịch HCM?',
]
