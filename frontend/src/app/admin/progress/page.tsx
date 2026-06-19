'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchAdminUserProgress } from '@/lib/api'
import { AdminUserLearningProgress } from '@/types'
import { ArrowLeft, BarChart2, BookOpen, CheckCircle, Search, Trophy } from 'lucide-react'

export default function AdminProgressPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [rows, setRows] = useState<AdminUserLearningProgress[]>([])
  const [fetching, setFetching] = useState(true)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<number | null>(null)

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminUserProgress()
        .then((res) => setRows(res.data))
        .finally(() => setFetching(false))
    }
  }, [user])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return rows.filter((row) => row.user.username.toLowerCase().includes(q) || row.user.email.toLowerCase().includes(q))
  }, [rows, search])

  if (loading || !user || user.role !== 'admin') return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-6xl mx-auto px-4 py-6">
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-4 transition-colors">
            <ArrowLeft size={14} /> Quay lại Admin
          </Link>
          <h1 className="font-playfair text-2xl font-bold text-amber-50">Kết quả học của user</h1>
          <p className="text-amber-100/80 text-sm">Theo dõi bài đã học, quiz, tiến độ và XP</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        <div className="relative mb-6 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 z-10" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm user..." className="input-hist with-left-icon" />
        </div>

        {fetching ? (
          <div className="h-64 rounded-xl animate-pulse bg-amber-100/40" />
        ) : (
          <div className="space-y-4">
            {filtered.map((row) => (
              <div key={row.user.id} className="dark-card rounded-xl overflow-hidden">
                <button onClick={() => setExpanded(expanded === row.user.id ? null : row.user.id)} className="w-full text-left p-5 hover:bg-amber-50/50 transition-colors">
                  <div className="grid md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-4 items-center">
                    <div>
                      <p className="font-semibold text-red-900">{row.user.username}</p>
                      <p className="text-stone-500 text-xs">{row.user.email}</p>
                    </div>
                    <Metric icon={<BookOpen size={14} />} label="Bài đã học" value={`${row.completedLessons}/${row.totalLessons}`} />
                    <Metric icon={<BarChart2 size={14} />} label="Tiến độ" value={`${row.progressPercent}%`} />
                    <Metric icon={<Trophy size={14} />} label="XP / Level" value={`${row.user.xp} XP · Lv.${row.user.level}`} />
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-amber-100 overflow-hidden">
                    <div className="h-full bg-red-700" style={{ width: `${row.progressPercent}%` }} />
                  </div>
                </button>

                {expanded === row.user.id && (
                  <div className="border-t border-amber-200 p-5">
                    <div className="grid sm:grid-cols-3 gap-3 mb-4">
                      <SummaryBox label="Quiz hoàn thành" value={String(row.completedQuizzes)} />
                      <SummaryBox label="Điểm quiz TB" value={row.averageQuizScore === null ? '–' : `${toScore10(row.averageQuizScore)}/10`} />
                      <SummaryBox label="Tổng XP" value={`${row.user.xp} XP`} />
                    </div>
                    {row.lessons.length === 0 ? (
                      <p className="text-stone-500 text-sm">User chưa có hoạt động học.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-amber-800 text-xs uppercase" style={{ borderBottom: '1px solid rgba(180, 83, 9, 0.2)' }}>
                              <th className="text-left py-2">Bài học</th>
                              <th className="text-center py-2">XP bài</th>
                              <th className="text-center py-2">Đã học</th>
                              <th className="text-center py-2">Quiz</th>
                            </tr>
                          </thead>
                          <tbody>
                            {row.lessons.map((lesson) => (
                              <tr key={lesson.lessonId} style={{ borderBottom: '1px solid rgba(180, 83, 9, 0.12)' }}>
                                <td className="py-2 pr-3 text-stone-800">{lesson.lessonTitle}</td>
                                <td className="py-2 text-center text-amber-800 font-semibold">{lesson.lessonXpReward} XP</td>
                                <td className="py-2 text-center">{lesson.isCompleted ? <CheckCircle size={15} className="inline text-emerald-600" /> : '–'}</td>
                                <td className="py-2 text-center">{lesson.quizCompleted ? `${toScore10(lesson.quizScore || 0)}/10` : '–'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-amber-700">{icon}</span>
      <span>
        <span className="block text-stone-500 text-xs">{label}</span>
        <span className="font-semibold text-stone-800">{value}</span>
      </span>
    </div>
  )
}

function SummaryBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
      <p className="text-stone-500 text-xs">{label}</p>
      <p className="font-playfair text-red-900 text-xl font-bold">{value}</p>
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
