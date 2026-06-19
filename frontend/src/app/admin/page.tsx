'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchAdminStats } from '@/lib/api'
import { AdminStats } from '@/types'
import { BookOpen, HelpCircle, Users, BarChart2, Shield, ChevronRight, Edit3, FileQuestion, UserCog, Trophy, ClipboardList, Star, CheckCircle, Award, Layers, Compass, Bot } from 'lucide-react'

export default function AdminDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminStats()
        .then((r) => setStats(r.data))
        .finally(() => setFetching(false))
    }
  }, [user])

  if (loading || !user || user.role !== 'admin') return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-6xl mx-auto px-4 py-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '1px solid rgba(255, 250, 236, 0.7)' }}>
            <Shield size={20} className="text-red-900" />
          </div>
          <div>
            <h1 className="font-playfair text-2xl font-bold text-amber-50">Trang quản trị</h1>
            <p className="text-amber-100/80 text-sm">Quản lý nội dung học tập</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        {/* Stats */}
        <div className="mb-10">
          {fetching ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <div key={i} className="h-28 rounded-xl animate-pulse" style={{ background: 'rgba(180, 83, 9, 0.1)' }} />)}
            </div>
          ) : stats ? (
            <>
              <StatsSection title="Tổng quan hệ thống">
                <AdminStat icon={<Users size={22} />} value={stats.totalUsers} label="Người dùng" color="#B91C1C" />
                <AdminStat icon={<Layers size={22} />} value={stats.totalTopics} label="Chủ đề" color="#92400E" />
                <AdminStat icon={<BookOpen size={22} />} value={stats.totalLessons} label="Bài học" color="#B45309" />
                <AdminStat icon={<HelpCircle size={22} />} value={stats.totalQuestions} label="Câu hỏi quiz" color="#7F1D1D" />
              </StatsSection>

              <StatsSection title="Hoạt động học tập">
                <AdminStat icon={<CheckCircle size={22} />} value={stats.completedLessons} label="Lượt học xong" color="#15803D" />
                <AdminStat icon={<FileQuestion size={22} />} value={stats.totalQuizzes} label="Bộ quiz" color="#78350F" />
                <AdminStat icon={<BarChart2 size={22} />} value={stats.totalQuizSubmissions} label="Lượt làm quiz" color="#991B1B" />
                <AdminStat icon={<Trophy size={22} />} value={stats.averageQuizScore === null ? '–' : `${toScore10(stats.averageQuizScore)}/10`} label="Điểm quiz TB" color="#7F1D1D" />
              </StatsSection>

              <StatsSection title="Bài kiểm tra & XP">
                <AdminStat icon={<ClipboardList size={22} />} value={stats.totalExams} label="Bài kiểm tra" color="#78350F" />
                <AdminStat icon={<CheckCircle size={22} />} value={stats.activeExams} label="Đề đang mở" color="#15803D" />
                <AdminStat icon={<Award size={22} />} value={stats.totalExamSubmissions} label="Lượt làm kiểm tra" color="#B45309" />
                <AdminStat icon={<Trophy size={22} />} value={stats.averageExamScore === null ? '–' : `${toScore10(stats.averageExamScore)}/10`} label="Điểm kiểm tra TB" color="#92400E" />
                <AdminStat icon={<Star size={22} />} value={stats.totalXpAwarded} label="Tổng XP user" color="#D97706" />
                <AdminStat icon={<Star size={22} />} value={stats.totalXpTransactions} label="XP qua lịch sử" color="#B45309" />
                <AdminStat icon={<Users size={22} />} value={stats.averageUserXp} label="XP TB/user" color="#991B1B" />
                <AdminStat icon={<Trophy size={22} />} value={stats.maxLevel} label="Cấp cao nhất" color="#7F1D1D" />
                <AdminStat icon={<Award size={22} />} value={stats.totalBadges} label="Loại thành tích" color="#92400E" />
                <AdminStat icon={<Award size={22} />} value={stats.totalEarnedBadges} label="Lượt nhận thành tích" color="#B45309" />
              </StatsSection>
            </>
          ) : null}
        </div>

        {/* Quick actions */}
        <h2 className="font-playfair text-red-900 text-xl font-bold mb-5 flex items-center gap-2">
          <BarChart2 size={18} className="text-red-800" />
          Quản lý nội dung
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <AdminCard href="/admin/users" icon={<UserCog size={24} />} title="Quản lý Người dùng" desc="Thêm, sửa, xóa tài khoản, phân quyền admin/user và đặt lại mật khẩu." color="#7F1D1D" />
          <AdminCard href="/admin/lessons" icon={<Edit3 size={24} />} title="Quản lý Bài học" desc="Thêm, sửa, xóa bài học. Quản lý nội dung và chia chunks cho RAG." color="#B91C1C" />
          <AdminCard href="/admin/timeline" icon={<Compass size={24} />} title="Quản lý Dòng thời gian" desc="Xem và chỉnh sửa nhanh năm, giai đoạn, tóm tắt của các sự kiện trên timeline." color="#9B2C2C" />
          <AdminCard href="/admin/quizzes" icon={<FileQuestion size={24} />} title="Quản lý Quiz" desc="Tạo và chỉnh sửa câu hỏi trắc nghiệm, đáp án và giải thích." color="#B45309" />
          <AdminCard href="/admin/exams" icon={<ClipboardList size={24} />} title="Quản lý Bài kiểm tra" desc="Tạo đề kiểm tra, cấu hình thời gian, XP và theo dõi lượt làm." color="#78350F" />
          <AdminCard href="/admin/levels" icon={<Trophy size={24} />} title="Quản lý Cấp độ" desc="Đặt tên cấp độ và XP tối thiểu để học viên lên cấp." color="#92400E" />
          <AdminCard href="/admin/badges" icon={<Award size={24} />} title="Quản lý Thành tích" desc="Tạo badge, cấu hình điều kiện nhận và xem số lượt học viên đạt được." color="#7F1D1D" />
          <AdminCard href="/admin/progress" icon={<ClipboardList size={24} />} title="Kết quả học tập" desc="Theo dõi user đã học bao nhiêu bài, tiến độ, quiz và tổng XP." color="#991B1B" />
          <AdminCard href="/admin/xp-history" icon={<Star size={24} />} title="Lịch sử XP" desc="Xem từng lần cộng XP của học viên khi học bài, làm quiz và các nguồn khác." color="#B45309" />
          <AdminCard href="/admin/rag" icon={<Bot size={24} />} title="RAG Chatbot" desc="Phân tách bài học thành chunks, rebuild index để chatbot AI trả lời chính xác hơn." color="#1D4ED8" />
        </div>
      </div>

      <Footer />
    </div>
  )
}

function StatsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-7">
      <h2 className="font-playfair text-red-900 text-lg font-bold mb-3">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {children}
      </div>
    </section>
  )
}

function AdminStat({ icon, value, label, color }: { icon: React.ReactNode; value: number | string; label: string; color: string }) {
  return (
    <div className="rounded-xl p-5" style={{ background: `linear-gradient(135deg, ${color}1F, ${color}0A), #FFFAEC`, border: `1px solid ${color}40`, boxShadow: '0 2px 12px rgba(120, 53, 15, 0.06)' }}>
      <div className="mb-3" style={{ color }}>
        {icon}
      </div>
      <p className="font-playfair text-3xl font-bold text-red-900">{value}</p>
      <p className="text-stone-600 text-xs mt-1">{label}</p>
    </div>
  )
}

function toScore10(score100: number) {
  return (score100 / 10).toFixed(1).replace(/\.0$/, '')
}

function AdminCard({ href, icon, title, desc, color }: { href: string; icon: React.ReactNode; title: string; desc: string; color: string }) {
  return (
    <Link href={href}>
      <div className="group rounded-xl p-6 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md" style={{ background: `linear-gradient(135deg, ${color}14, ${color}06), #FFFAEC`, border: `1px solid ${color}40`, boxShadow: '0 2px 12px rgba(120, 53, 15, 0.06)' }}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color, color: '#FEF3C7' }}>
            {icon}
          </div>
          <div className="flex-1">
            <h3 className="font-playfair font-bold text-red-900 text-lg mb-1 group-hover:text-red-700 transition-colors">{title}</h3>
            <p className="text-stone-600 text-sm leading-relaxed">{desc}</p>
          </div>
          <ChevronRight size={18} className="text-stone-400 group-hover:text-red-700 transition-colors mt-1 flex-shrink-0" />
        </div>
      </div>
    </Link>
  )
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
