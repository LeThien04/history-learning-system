'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { getAdminChunkStats, rebuildAdminChunks, rebuildAdminLessonChunks } from '@/lib/api'
import { ArrowLeft, Bot, CheckCircle, Database, Layers, Loader2, RefreshCw, Sparkles, Zap } from 'lucide-react'

interface LessonStat { id: number; title: string; year: number; chunks: number }
interface Stats { total: number; lessons: LessonStat[] }

export default function AdminRagPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [fetching, setFetching] = useState(true)
  const [rebuilding, setRebuilding] = useState(false)
  const [rebuildingId, setRebuildingId] = useState<number | null>(null)
  const [result, setResult] = useState<{ lessons: number; totalChunks: number } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  const loadStats = () => {
    setFetching(true)
    getAdminChunkStats()
      .then((r) => setStats(r.data))
      .finally(() => setFetching(false))
  }

  useEffect(() => {
    if (user?.role === 'admin') loadStats()
  }, [user])

  const handleRebuildAll = async () => {
    if (!confirm('Xây dựng lại toàn bộ chunks? Quá trình này có thể mất 10–30 giây.')) return
    setRebuilding(true)
    setResult(null)
    setError('')
    try {
      const res = await rebuildAdminChunks()
      setResult(res.data)
      loadStats()
    } catch {
      setError('Không thể rebuild. Kiểm tra kết nối backend.')
    } finally {
      setRebuilding(false)
    }
  }

  const handleRebuildLesson = async (id: number) => {
    setRebuildingId(id)
    setError('')
    try {
      await rebuildAdminLessonChunks(id)
      loadStats()
    } catch {
      setError('Rebuild thất bại.')
    } finally {
      setRebuildingId(null)
    }
  }

  if (loading || !user || user.role !== 'admin') return <LoadingScreen />

  const totalLessons = stats?.lessons.length ?? 0
  const withChunks = stats?.lessons.filter((l) => l.chunks > 0).length ?? 0
  const noChunks = stats?.lessons.filter((l) => l.chunks === 0) ?? []
  const coverage = totalLessons > 0 ? Math.round((withChunks / totalLessons) * 100) : 0

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-5xl mx-auto px-4 py-6">
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-4">
            <ArrowLeft size={14} /> Quay lại Admin
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)' }}>
              <Bot size={20} className="text-red-900" />
            </div>
            <div>
              <h1 className="font-playfair text-2xl font-bold text-amber-50">Quản lý RAG Chatbot</h1>
              <p className="text-amber-100/80 text-sm">Phân tách bài học thành chunks · Cung cấp ngữ cảnh cho AI</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 flex-1 w-full space-y-6">

        {/* How it works */}
        <section className="dark-card rounded-xl p-5">
          <h2 className="font-playfair font-bold text-red-900 mb-4 flex items-center gap-2">
            <Sparkles size={16} className="text-amber-700" /> Cách hoạt động
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { step: '1', icon: <Layers size={16} />, title: 'Phân tách (Chunking)', desc: 'Mỗi bài học được chia thành 4–6 đoạn 150–300 từ, trích xuất từ khoá quan trọng.' },
              { step: '2', icon: <Database size={16} />, title: 'Tìm kiếm (Retrieval)', desc: 'Khi user hỏi, hệ thống tính điểm từ khoá để tìm 3–5 đoạn phù hợp nhất.' },
              { step: '3', icon: <Bot size={16} />, title: 'Sinh câu trả lời (Generation)', desc: 'Gemini đọc các đoạn tìm được và trả lời dựa trên nội dung bài học.' },
            ].map((item) => (
              <div key={item.step} className="rounded-lg p-4" style={{ background: 'rgba(245,230,200,0.5)', border: '1px solid rgba(180,83,9,0.2)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-amber-50 flex-shrink-0" style={{ background: '#B91C1C' }}>{item.step}</span>
                  <div className="text-red-800">{item.icon}</div>
                  <p className="font-semibold text-red-900 text-sm">{item.title}</p>
                </div>
                <p className="text-stone-600 text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stats + rebuild all */}
        <section className="grid sm:grid-cols-4 gap-4">
          <StatCard icon={<Layers size={20} />} label="Tổng chunks" value={fetching ? '…' : String(stats?.total ?? 0)} color="#B91C1C" />
          <StatCard icon={<CheckCircle size={20} />} label="Bài đã chunked" value={fetching ? '…' : `${withChunks}/${totalLessons}`} color="#15803D" />
          <StatCard icon={<Zap size={20} />} label="Độ phủ" value={fetching ? '…' : `${coverage}%`} color="#B45309" />
          <div className="rounded-xl p-5 flex flex-col items-center justify-center gap-3 dark-card">
            <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide text-center">Rebuild toàn bộ</p>
            <button
              onClick={handleRebuildAll}
              disabled={rebuilding}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white disabled:opacity-60 transition-all"
              style={{ background: 'linear-gradient(135deg, #B91C1C, #B45309)' }}
            >
              {rebuilding ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              {rebuilding ? 'Đang xử lý…' : 'Rebuild All'}
            </button>
          </div>
        </section>

        {/* Feedback */}
        {result && (
          <div className="flex items-center gap-2 p-3 rounded-lg text-sm text-emerald-700" style={{ background: '#DCFCE7', border: '1px solid rgba(34,197,94,0.3)' }}>
            <CheckCircle size={15} />
            Hoàn thành! Đã tạo <strong>{result.totalChunks}</strong> chunks từ <strong>{result.lessons}</strong> bài học.
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg text-sm text-red-700" style={{ background: '#FEE2E2', border: '1px solid rgba(220,38,38,0.3)' }}>
            {error}
          </div>
        )}

        {/* Lessons without chunks warning */}
        {!fetching && noChunks.length > 0 && (
          <div className="dark-card rounded-xl p-4">
            <p className="font-semibold text-amber-800 text-sm mb-3 flex items-center gap-2">
              <Zap size={14} /> {noChunks.length} bài chưa có chunks
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {noChunks.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs" style={{ background: '#FEF2F2', border: '1px solid #FCA5A5' }}>
                  <span className="text-stone-700 truncate flex-1">{l.year} · {l.title}</span>
                  <button
                    onClick={() => handleRebuildLesson(l.id)}
                    disabled={rebuildingId === l.id}
                    className="flex items-center gap-1 px-2 py-1 rounded font-semibold text-white flex-shrink-0"
                    style={{ background: '#B91C1C' }}
                  >
                    {rebuildingId === l.id ? <Loader2 size={11} className="animate-spin" /> : <RefreshCw size={11} />}
                    Build
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full lesson table */}
        {!fetching && stats && (
          <section className="dark-card rounded-xl overflow-hidden">
            <div className="px-5 py-4 flex items-center justify-between border-b" style={{ borderColor: 'rgba(180,83,9,0.15)' }}>
              <h2 className="font-playfair font-bold text-red-900">Chi tiết từng bài học</h2>
              <span className="text-xs text-stone-500">{stats.total} chunk tổng cộng</span>
            </div>
            <div className="max-h-[480px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead style={{ background: 'rgba(245,230,200,0.6)' }}>
                  <tr>
                    <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-amber-800">Bài học</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-amber-800 w-24">Chunks</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-amber-800 w-28">Trạng thái</th>
                    <th className="px-4 py-3 w-24"></th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'rgba(180,83,9,0.08)' }}>
                  {stats.lessons.map((l) => (
                    <tr key={l.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-medium text-stone-800 leading-snug">{l.title}</p>
                        <p className="text-xs text-stone-500">Năm {l.year}</p>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-playfair font-bold text-lg text-red-900">{l.chunks}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {l.chunks > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-emerald-100 text-emerald-700">
                            <CheckCircle size={10} /> OK
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-red-100 text-red-700">
                            Chưa có
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleRebuildLesson(l.id)}
                          disabled={rebuildingId === l.id}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50"
                          style={{ background: 'rgba(180,83,9,0.1)', color: '#92400E' }}
                        >
                          {rebuildingId === l.id ? <Loader2 size={11} className="animate-spin" /> : <RefreshCw size={11} />}
                          {rebuildingId === l.id ? '…' : 'Rebuild'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  )
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl p-5 dark-card">
      <div className="mb-3" style={{ color }}>{icon}</div>
      <p className="font-playfair text-3xl font-bold text-red-900">{value}</p>
      <p className="text-stone-600 text-xs mt-1">{label}</p>
    </div>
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
