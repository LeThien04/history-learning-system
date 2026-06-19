'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Award, BookOpen, Calendar, CheckCircle, ClipboardList, Star, Trophy, TrendingUp } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import XPProgressBar from '@/components/XPProgressBar'
import BadgeCard from '@/components/BadgeCard'
import { useAuth } from '@/contexts/AuthContext'
import { fetchPublicUserProfile } from '@/lib/api'
import { PublicUserProfile } from '@/types'

export default function PublicUserProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { user, loading } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<PublicUserProfile | null>(null)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (user && id) {
      setFetching(true)
      fetchPublicUserProfile(id)
        .then((res) => setProfile(res.data))
        .catch(() => router.replace('/'))
        .finally(() => setFetching(false))
    }
  }, [user, id, router])

  if (loading || fetching || !user) return <LoadingScreen />
  if (!profile) return null

  const isMe = profile.user.id === user.id
  const memberSince = new Date(profile.user.createdAt).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-5xl mx-auto px-4 py-8">
          <Link href={isMe ? '/profile' : '/'} className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-5">
            <ArrowLeft size={14} /> {isMe ? 'Quay lại hồ sơ của tôi' : 'Quay lại'}
          </Link>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-red-900 shadow-lg" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '3px solid rgba(255, 250, 236, 0.7)' }}>
              {profile.user.username[0].toUpperCase()}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h1 className="font-playfair text-3xl font-bold text-amber-50">
                {profile.user.username} {isMe && <span className="text-amber-200 text-base">(bạn)</span>}
              </h1>
              <p className="text-amber-100/80 text-sm mt-1 flex items-center gap-2 justify-center sm:justify-start">
                <Calendar size={13} /> Tham gia từ {memberSince}
              </p>
              <div className="max-w-sm mt-4">
                <XPProgressBar xp={profile.user.xp} level={profile.user.level} showDetails />
              </div>
            </div>
            <div className="text-center px-6 py-4 rounded-xl" style={{ background: 'rgba(255, 250, 236, 0.15)', border: '1px solid rgba(252, 211, 77, 0.4)', backdropFilter: 'blur(4px)' }}>
              <p className="text-amber-200/80 text-xs font-semibold uppercase tracking-wide mb-1">Xếp hạng</p>
              <p className="font-playfair text-3xl font-bold text-amber-50">#{profile.rank}</p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-8 flex-1 w-full">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <StatCard icon={<BookOpen size={20} />} value={profile.stats.completedLessons} label="Bài đã học" color="#B91C1C" />
          <StatCard icon={<CheckCircle size={20} />} value={profile.stats.quizCompleted} label="Quiz hoàn thành" color="#B45309" />
          <StatCard icon={<ClipboardList size={20} />} value={profile.stats.examAttempts} label="Bài kiểm tra" color="#92400E" />
          <StatCard icon={<Star size={20} fill="currentColor" />} value={profile.user.xp} label="Điểm XP" color="#D97706" unit="XP" />
          <StatCard icon={<TrendingUp size={20} />} value={profile.stats.averageQuizScore === null ? '–' : `${toScore10(profile.stats.averageQuizScore)}/10`} label="Điểm quiz TB" color="#7F1D1D" />
          <StatCard icon={<Trophy size={20} />} value={profile.stats.averageExamScore === null ? '–' : `${toScore10(profile.stats.averageExamScore)}/10`} label="Điểm kiểm tra TB" color="#78350F" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <section className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-5">
              <Award size={18} className="text-red-800" />
              <h2 className="font-playfair font-bold text-red-900 text-xl">Thành tích đạt được</h2>
              {profile.badges.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs text-amber-800 font-semibold" style={{ background: '#FEF3C7', border: '1px solid rgba(217, 119, 6, 0.4)' }}>
                  {profile.badges.length}
                </span>
              )}
            </div>
            {profile.badges.length === 0 ? (
              <div className="dark-card rounded-xl p-8 text-center">
                <div className="text-5xl mb-3 opacity-40">🏅</div>
                <p className="text-red-900 font-playfair">Chưa có thành tích nào</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {profile.badges.map((userBadge) => <BadgeCard key={userBadge.id} userBadge={userBadge} size="md" />)}
              </div>
            )}
          </section>

          <aside>
            <div className="flex items-center gap-2 mb-5">
              <BookOpen size={18} className="text-red-800" />
              <h2 className="font-playfair font-bold text-red-900 text-xl">Bài học gần đây</h2>
            </div>
            <div className="dark-card rounded-xl overflow-hidden">
              {profile.recentProgress.length === 0 ? (
                <p className="p-5 text-sm text-stone-500">Chưa hoàn thành bài học nào.</p>
              ) : (
                profile.recentProgress.map((item, index) => (
                  <Link key={item.id} href={`/lessons/${item.lessonId}`}>
                    <div className="px-4 py-3 hover:bg-amber-100/50 transition-colors" style={{ borderBottom: index < profile.recentProgress.length - 1 ? '1px solid rgba(180, 83, 9, 0.15)' : 'none' }}>
                      <p className="text-sm font-medium text-stone-800">{item.lesson?.title || `Bài #${item.lessonId}`}</p>
                      <p className="text-xs text-stone-500 mt-1">{item.completedAt ? new Date(item.completedAt).toLocaleDateString('vi-VN') : 'Đã học'}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </aside>
        </div>
      </main>

      <Footer />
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
