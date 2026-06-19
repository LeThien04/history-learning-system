'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchAdminXpHistory } from '@/lib/api'
import { XpTransaction } from '@/types'
import { ArrowLeft, Search, Star } from 'lucide-react'

export default function AdminXpHistoryPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [rows, setRows] = useState<XpTransaction[]>([])
  const [fetching, setFetching] = useState(true)
  const [search, setSearch] = useState('')
  const [source, setSource] = useState('all')

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminXpHistory()
        .then((res) => setRows(res.data))
        .finally(() => setFetching(false))
    }
  }, [user])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return rows.filter((row) => {
      if (source !== 'all' && row.sourceType !== source) return false
      const haystack = [
        row.user?.username,
        row.user?.email,
        row.lesson?.title,
        row.description,
        row.sourceType,
      ].filter(Boolean).join(' ').toLowerCase()
      return haystack.includes(q)
    })
  }, [rows, search, source])

  const totalXp = filtered.reduce((sum, row) => sum + row.amount, 0)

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
          <h1 className="font-playfair text-2xl font-bold text-amber-50">Lịch sử XP</h1>
          <p className="text-amber-100/80 text-sm">Theo dõi từng lần cộng XP của học viên</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <Summary label="Số giao dịch" value={filtered.length} />
          <Summary label="Tổng XP trong bộ lọc" value={totalXp} />
          <Summary label="Tổng user có XP" value={new Set(filtered.map((row) => row.userId)).size} />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 z-10" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm user, bài học, mô tả..." className="input-hist with-left-icon" />
          </div>
          <select value={source} onChange={(e) => setSource(e.target.value)} className="input-hist sm:w-56">
            <option value="all">Tất cả nguồn</option>
            <option value="lesson_complete">Học bài</option>
            <option value="quiz_attempt">Làm quiz</option>
            <option value="exam_attempt">Bài kiểm tra</option>
            <option value="admin_adjustment">Admin điều chỉnh</option>
            <option value="system">Hệ thống</option>
          </select>
        </div>

        <div className="dark-card rounded-xl overflow-hidden">
          {fetching ? (
            <p className="p-5 text-stone-500 text-sm">Đang tải lịch sử XP...</p>
          ) : filtered.length === 0 ? (
            <p className="p-5 text-stone-500 text-sm">Không có lịch sử XP phù hợp.</p>
          ) : (
            <div className="max-h-[640px] overflow-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-amber-50">
                  <tr className="text-left text-xs uppercase tracking-wide text-amber-800">
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Nguồn</th>
                    <th className="px-4 py-3">Mô tả</th>
                    <th className="px-4 py-3 text-center">XP</th>
                    <th className="px-4 py-3 text-center">Sau cộng</th>
                    <th className="px-4 py-3 text-right">Thời gian</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, index) => (
                    <tr key={row.id} className={index < filtered.length - 1 ? 'border-b border-amber-100' : ''}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-red-900">{row.user?.username || `User #${row.userId}`}</p>
                        <p className="text-xs text-stone-500">{row.user?.email || `ID ${row.userId}`}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">{xpSourceLabel(row)}</span>
                      </td>
                      <td className="px-4 py-3 text-stone-700">
                        <p>{row.description || row.lesson?.title || 'Cộng XP hệ thống'}</p>
                        {row.lesson?.title && <p className="text-xs text-stone-500">{row.lesson.title}</p>}
                      </td>
                      <td className="px-4 py-3 text-center font-playfair text-lg font-bold text-amber-700">+{row.amount}</td>
                      <td className="px-4 py-3 text-center text-stone-700">{row.balanceAfter}</td>
                      <td className="px-4 py-3 text-right text-xs text-stone-500">{new Date(row.createdAt).toLocaleString('vi-VN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-center gap-2 text-amber-700 mb-2">
        <Star size={15} fill="currentColor" />
        <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
      </div>
      <p className="font-playfair text-2xl font-bold text-red-900">{value}</p>
    </div>
  )
}

function xpSourceLabel(item: XpTransaction) {
  if (item.sourceType === 'lesson_complete') return 'Học bài'
  if (item.sourceType === 'quiz_attempt') return 'Làm quiz'
  if (item.sourceType === 'exam_attempt') return 'Bài kiểm tra'
  if (item.sourceType === 'admin_adjustment') return 'Admin'
  return 'Hệ thống'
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
