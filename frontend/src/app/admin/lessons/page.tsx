'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchAdminLessons, deleteAdminLesson, fetchAdminTopics } from '@/lib/api'
import { Lesson, Topic } from '@/types'
import { Plus, Edit2, Trash2, Search, ArrowLeft, BookOpen, Images, Film } from 'lucide-react'

export default function AdminLessonsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [fetching, setFetching] = useState(true)
  const [search, setSearch] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') {
      Promise.all([fetchAdminLessons(), fetchAdminTopics()])
        .then(([lRes, tRes]) => {
          setLessons(lRes.data)
          setTopics(tRes.data)
        })
        .finally(() => setFetching(false))
    }
  }, [user])

  const handleDelete = async (id: number) => {
    setDeleting(true)
    try {
      await deleteAdminLesson(id)
      setLessons((prev) => prev.filter((l) => l.id !== id))
      setDeleteConfirm(null)
    } finally {
      setDeleting(false)
    }
  }

  const filtered = lessons.filter((l) => l.title.toLowerCase().includes(search.toLowerCase()) || String(l.year).includes(search))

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
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-playfair text-2xl font-bold text-amber-50">Quản lý Bài học</h1>
              <p className="text-amber-100/80 text-sm">{lessons.length} bài học trong hệ thống</p>
            </div>
            <Link href="/admin/lessons/new">
              <button className="btn-gold flex items-center gap-2 text-sm">
                <Plus size={16} /> Thêm bài học
              </button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 z-10" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm kiếm theo tiêu đề hoặc năm..." className="input-hist with-left-icon" />
        </div>

        {fetching ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: 'rgba(180, 83, 9, 0.1)' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 dark-card rounded-xl">
            <BookOpen size={40} className="text-amber-700/50 mx-auto mb-4" />
            <p className="text-red-900 font-playfair">Không tìm thấy bài học</p>
          </div>
        ) : (
          <div className="dark-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(180, 83, 9, 0.25)', background: 'rgba(245, 230, 200, 0.55)' }}>
                  <th className="text-left px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Tiêu đề</th>
                  <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide hidden sm:table-cell">Năm</th>
                  <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide hidden md:table-cell">Giai đoạn</th>
                  <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide hidden lg:table-cell">XP</th>
                  <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide hidden lg:table-cell">Chủ đề</th>
                  <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide hidden lg:table-cell">Media</th>
                  <th className="text-right px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lesson, i) => {
                  const topic = topics.find((t) => t.id === lesson.topicId)
                  return (
                    <tr key={lesson.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(180, 83, 9, 0.15)' : 'none' }} className="hover:bg-amber-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-stone-800 font-medium line-clamp-1">{lesson.title}</p>
                        <p className="text-stone-500 text-xs mt-0.5 sm:hidden">
                          {lesson.year} · {lesson.period}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-center text-stone-700 hidden sm:table-cell">{lesson.year}</td>
                      <td className="px-4 py-3 text-center hidden md:table-cell">
                        <span className="period-badge bg-amber-100 text-amber-800 border border-amber-300">{lesson.period}</span>
                      </td>
                      <td className="px-4 py-3 text-center text-red-800 font-semibold hidden lg:table-cell">{lesson.xpReward ?? 10} XP</td>
                      <td className="px-4 py-3 text-center text-stone-600 text-xs hidden lg:table-cell">{topic?.name || '–'}</td>
                      <td className="px-4 py-3 text-center text-stone-600 text-xs hidden lg:table-cell">
                        <div className="flex items-center justify-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Images size={12} /> {lesson.linkImages?.length || 0}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Film size={12} /> {lesson.linkVideos?.length || 0}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/admin/lessons/${lesson.id}`}>
                            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-800 hover:text-amber-900 hover:bg-amber-100 transition-colors" style={{ background: '#FEF3C7', border: '1px solid rgba(217, 119, 6, 0.35)' }}>
                              <Edit2 size={12} /> Sửa
                            </button>
                          </Link>
                          {deleteConfirm === lesson.id ? (
                            <div className="flex items-center gap-1">
                              <button onClick={() => handleDelete(lesson.id)} disabled={deleting} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-red-700 hover:bg-red-800 transition-colors disabled:opacity-50">
                                {deleting ? '...' : 'Xác nhận'}
                              </button>
                              <button onClick={() => setDeleteConfirm(null)} className="text-stone-500 hover:text-stone-700 text-xs px-2 py-1.5">
                                Hủy
                              </button>
                            </div>
                          ) : (
                            <button onClick={() => setDeleteConfirm(lesson.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 hover:text-red-900 hover:bg-red-100 transition-colors" style={{ background: '#FEE2E2', border: '1px solid rgba(220, 38, 38, 0.3)' }}>
                              <Trash2 size={12} /> Xóa
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Footer />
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
