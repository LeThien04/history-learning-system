'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchExams } from '@/lib/api'
import { Exam } from '@/types'
import { Award, Clock, FileQuestion, ChevronRight } from 'lucide-react'

export default function ExamsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [exams, setExams] = useState<Exam[]>([])
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (user) fetchExams().then((res) => setExams(res.data)).finally(() => setFetching(false))
  }, [user])

  if (loading || !user) return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-6xl mx-auto px-4 py-8">
          <h1 className="font-playfair text-3xl font-bold text-amber-50">Bài kiểm tra</h1>
          <p className="text-amber-100/80 text-sm">Làm bài trong thời gian hợp lệ để nhận XP</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        {fetching ? (
          <div className="h-40 rounded-xl animate-pulse bg-amber-100/40" />
        ) : exams.length === 0 ? (
          <div className="dark-card rounded-xl p-8 text-center text-stone-600">Chưa có bài kiểm tra nào.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {exams.map((exam) => (
              <Link key={exam.id} href={`/exams/${exam.id}`} className="group rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md" style={{ background: '#FFFAEC', border: '1px solid rgba(180, 83, 9, 0.25)' }}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-800 text-amber-100"><FileQuestion size={20} /></div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-playfair text-red-900 font-bold text-lg">{exam.title}</h2>
                    <p className="text-stone-600 text-sm line-clamp-2 mt-1">{exam.description || 'Bài kiểm tra tổng hợp kiến thức'}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 text-stone-600"><Clock size={12} /> {exam.durationMinutes} phút</span>
                  <span className="inline-flex items-center gap-1 text-red-800"><FileQuestion size={12} /> {exam.questionCount || 0} câu</span>
                  <span className="inline-flex items-center gap-1 text-amber-700 font-semibold"><Award size={12} /> {exam.totalXp || 0} XP</span>
                </div>
                <div className="mt-4 text-red-800 text-sm font-semibold flex items-center gap-1">Vào làm bài <ChevronRight size={14} /></div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}

function LoadingScreen() {
  return <div className="min-h-screen flex items-center justify-center" style={{ background: '#FBF4E2' }}><p className="text-red-900 font-playfair">Đang tải bài kiểm tra...</p></div>
}
