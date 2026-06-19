'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchAdminLessons, updateAdminLesson, deleteAdminLesson, fetchLesson } from '@/lib/api'
import { Lesson } from '@/types'
import {
  ArrowLeft, Plus, Edit2, Trash2, Save, X,
  Eye, MapPin, Compass, ExternalLink, Loader2,
} from 'lucide-react'

const PERIODS = ['1945-1954', '1954-1975']

const PERIOD_COLORS: Record<string, { accent: string }> = {
  '1945-1954': { accent: '#B91C1C' },
  '1954-1975': { accent: '#B45309' },
}

interface QuickEditState {
  title: string
  year: string
  period: string
  summary: string
}

export default function AdminTimelinePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [fetching, setFetching] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<QuickEditState>({ title: '', year: '', period: '1945-1954', summary: '' })
  const [fullLesson, setFullLesson] = useState<Lesson | null>(null)
  const [loadingEdit, setLoadingEdit] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminLessons()
        .then((r) => setLessons(r.data))
        .finally(() => setFetching(false))
    }
  }, [user])

  const groupedByYear = useMemo(() => {
    const groups: Record<number, Lesson[]> = {}
    ;[...lessons]
      .sort((a, b) => a.year - b.year || a.orderIndex - b.orderIndex)
      .forEach((lesson) => {
        if (!groups[lesson.year]) groups[lesson.year] = []
        groups[lesson.year].push(lesson)
      })
    return Object.entries(groups)
      .map(([year, items]) => ({ year: Number(year), items }))
      .sort((a, b) => a.year - b.year)
  }, [lessons])

  const openEdit = async (lesson: Lesson) => {
    setEditingId(lesson.id)
    setSaveError('')
    setEditForm({
      title: lesson.title,
      year: String(lesson.year),
      period: lesson.period,
      summary: lesson.summary || '',
    })
    // Fetch full lesson (including content) needed for PUT
    setLoadingEdit(true)
    try {
      const res = await fetchLesson(lesson.id)
      setFullLesson(res.data)
    } finally {
      setLoadingEdit(false)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setFullLesson(null)
    setSaveError('')
  }

  const handleSave = async () => {
    if (!fullLesson) return
    if (!editForm.title.trim() || !editForm.year || !editForm.period) {
      setSaveError('Tiêu đề, năm và giai đoạn không được để trống.')
      return
    }
    setSaving(true)
    setSaveError('')
    try {
      await updateAdminLesson(fullLesson.id, {
        title: editForm.title.trim(),
        slug: fullLesson.slug,
        topicId: fullLesson.topicId,
        content: fullLesson.content,
        summary: editForm.summary,
        period: editForm.period,
        year: Number(editForm.year),
        readingTime: fullLesson.readingTime,
        xpReward: fullLesson.xpReward,
        orderIndex: fullLesson.orderIndex,
      })
      setLessons((prev) =>
        prev.map((l) =>
          l.id === fullLesson.id
            ? {
                ...l,
                title: editForm.title.trim(),
                year: Number(editForm.year),
                period: editForm.period,
                summary: editForm.summary,
              }
            : l
        )
      )
      cancelEdit()
    } catch {
      setSaveError('Lưu thất bại. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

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

  if (loading || !user || user.role !== 'admin') return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-5xl mx-auto px-4 py-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-4 transition-colors"
          >
            <ArrowLeft size={14} /> Quay lại Admin
          </Link>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: 'rgba(252, 211, 77, 0.18)',
                  border: '1px solid rgba(252, 211, 77, 0.4)',
                }}
              >
                <Compass size={20} className="text-amber-300" />
              </div>
              <div>
                <h1 className="font-playfair text-2xl font-bold text-amber-50">
                  Quản lý Dòng thời gian
                </h1>
                <p className="text-amber-100/80 text-sm">
                  {lessons.length} sự kiện · {groupedByYear.length} mốc năm
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/explore" target="_blank">
                <button
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-amber-100 hover:text-amber-50"
                  style={{ background: 'rgba(255,250,236,0.12)', border: '1px solid rgba(252,211,77,0.35)' }}
                >
                  <Eye size={14} /> Xem Timeline
                </button>
              </Link>
              <Link href="/admin/lessons/new">
                <button className="btn-gold flex items-center gap-1.5 text-sm">
                  <Plus size={15} /> Thêm sự kiện
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="max-w-5xl mx-auto px-4 py-10 flex-1 w-full">
        {fetching ? (
          <TimelineSkeleton />
        ) : groupedByYear.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="relative">
            {/* Center line – desktop */}
            <div
              className="absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 hidden md:block"
              style={{
                background:
                  'linear-gradient(to bottom, transparent, #B91C1C 5%, #B45309 60%, #D97706 90%, transparent)',
              }}
            />
            {/* Left line – mobile */}
            <div
              className="absolute left-6 top-0 bottom-0 w-0.5 md:hidden"
              style={{
                background:
                  'linear-gradient(to bottom, transparent, #B91C1C 5%, #D97706 90%, transparent)',
              }}
            />

            <div className="space-y-12">
              {groupedByYear.map(({ year, items }, groupIdx) => {
                const isRight = groupIdx % 2 !== 0
                return (
                  <div key={year}>
                    {/* Year bubble */}
                    <div className="flex md:justify-center relative z-10 mb-5 pl-14 md:pl-0">
                      <div
                        className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full font-playfair font-bold text-sm shadow-lg"
                        style={{
                          background: 'linear-gradient(135deg, #B91C1C, #7F1D1D)',
                          color: '#FEF3C7',
                          border: '2px solid #D97706',
                          boxShadow: '0 3px 12px rgba(127, 29, 29, 0.45)',
                        }}
                      >
                        <MapPin size={12} className="text-amber-300" />
                        {year}
                      </div>
                    </div>

                    {/* Cards */}
                    <div className="space-y-3">
                      {items.map((lesson) => {
                        const isEditing = editingId === lesson.id
                        const card = isEditing ? (
                          <EditCard
                            form={editForm}
                            setForm={setEditForm}
                            onSave={handleSave}
                            onCancel={cancelEdit}
                            saving={saving}
                            loadingEdit={loadingEdit}
                            error={saveError}
                          />
                        ) : (
                          <LessonCard
                            lesson={lesson}
                            onEdit={() => openEdit(lesson)}
                            deleteConfirm={deleteConfirm === lesson.id}
                            onDelete={() => setDeleteConfirm(lesson.id)}
                            onDeleteConfirm={() => handleDelete(lesson.id)}
                            onDeleteCancel={() => setDeleteConfirm(null)}
                            deleting={deleting}
                          />
                        )

                        return (
                          <div key={lesson.id} className="relative">
                            {/* Dot – desktop */}
                            <div
                              className="absolute top-5 hidden md:flex items-center justify-center z-10"
                              style={{ left: 'calc(50% - 5px)' }}
                            >
                              <div
                                className="w-2.5 h-2.5 rounded-full border-2 border-white shadow"
                                style={{ background: '#B91C1C' }}
                              />
                            </div>
                            {/* Dot – mobile */}
                            <div
                              className="absolute top-5 left-[18px] w-2.5 h-2.5 rounded-full border-2 border-white shadow z-10 md:hidden"
                              style={{ background: '#B91C1C' }}
                            />

                            {/* Desktop: alternating */}
                            <div className="hidden md:grid md:grid-cols-2 md:gap-6">
                              {isRight ? (
                                <>
                                  <div />
                                  {card}
                                </>
                              ) : (
                                <>
                                  <div className="flex justify-end">{card}</div>
                                  <div />
                                </>
                              )}
                            </div>

                            {/* Mobile */}
                            <div className="pl-10 md:hidden">{card}</div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* End cap */}
            <div className="flex justify-center mt-12 relative z-10">
              <div
                className="px-5 py-2 rounded-full text-xs font-medium text-amber-700"
                style={{
                  background: 'rgba(245, 230, 200, 0.8)',
                  border: '1px solid rgba(180, 83, 9, 0.35)',
                }}
              >
                ★ Kết thúc 1945 – 1975 ★
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}

// ─── Card: view mode ─────────────────────────────────────────────────────────

function LessonCard({
  lesson,
  onEdit,
  deleteConfirm,
  onDelete,
  onDeleteConfirm,
  onDeleteCancel,
  deleting,
}: {
  lesson: Lesson
  onEdit: () => void
  deleteConfirm: boolean
  onDelete: () => void
  onDeleteConfirm: () => void
  onDeleteCancel: () => void
  deleting: boolean
}) {
  const color = PERIOD_COLORS[lesson.period] ?? { accent: '#78716C' }
  return (
    <div
      className="rounded-xl p-4 w-full md:max-w-sm"
      style={{
        background: '#FFFAEC',
        border: '1px solid rgba(180, 83, 9, 0.25)',
      }}
    >
      {/* Period badge */}
      <div className="flex items-center gap-1.5 mb-2 flex-wrap">
        <span
          className="px-2 py-0.5 rounded text-xs font-semibold"
          style={{ background: `${color.accent}18`, color: color.accent, border: `1px solid ${color.accent}30` }}
        >
          {lesson.period}
        </span>
        {lesson.topic && (
          <span className="text-stone-500 text-xs truncate max-w-[140px]">{lesson.topic.name}</span>
        )}
      </div>

      {/* Title */}
      <h3 className="font-playfair font-bold text-red-900 text-sm leading-snug mb-1">{lesson.title}</h3>

      {/* Summary */}
      {lesson.summary && (
        <p className="text-stone-500 text-xs font-lora italic line-clamp-2 mb-3">{lesson.summary}</p>
      )}

      {/* Actions */}
      <div
        className="flex items-center gap-2 pt-2 border-t flex-wrap"
        style={{ borderColor: 'rgba(180, 83, 9, 0.15)' }}
      >
        <button
          onClick={onEdit}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors"
          style={{ background: '#FEF3C7', border: '1px solid rgba(217,119,6,0.35)' }}
        >
          <Edit2 size={11} /> Sửa nhanh
        </button>
        <Link href={`/admin/lessons/${lesson.id}`} target="_blank">
          <button
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors"
            style={{ background: '#F5F5F4', border: '1px solid rgba(120,113,108,0.3)' }}
          >
            <ExternalLink size={11} /> Sửa đầy đủ
          </button>
        </Link>
        <div className="ml-auto">
          {deleteConfirm ? (
            <div className="flex items-center gap-1">
              <button
                onClick={onDeleteConfirm}
                disabled={deleting}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-white bg-red-700 hover:bg-red-800 transition-colors disabled:opacity-50"
              >
                {deleting ? <Loader2 size={10} className="animate-spin" /> : <Trash2 size={10} />}
                Xác nhận
              </button>
              <button
                onClick={onDeleteCancel}
                className="text-stone-500 hover:text-stone-700 text-xs px-1.5 py-1"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              onClick={onDelete}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 transition-colors"
              style={{ border: '1px solid rgba(220,38,38,0.25)' }}
            >
              <Trash2 size={11} /> Xóa
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Card: edit mode ──────────────────────────────────────────────────────────

function EditCard({
  form,
  setForm,
  onSave,
  onCancel,
  saving,
  loadingEdit,
  error,
}: {
  form: QuickEditState
  setForm: React.Dispatch<React.SetStateAction<QuickEditState>>
  onSave: () => void
  onCancel: () => void
  saving: boolean
  loadingEdit: boolean
  error: string
}) {
  const set = (key: keyof QuickEditState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }))

  return (
    <div
      className="rounded-xl p-4 w-full md:max-w-sm"
      style={{
        background: '#FFFAEC',
        border: '2px solid #B91C1C',
        boxShadow: '0 0 0 3px rgba(185,28,28,0.08)',
      }}
    >
      <p className="text-xs font-semibold text-red-800 mb-3 flex items-center gap-1">
        <Edit2 size={11} /> Chỉnh sửa nhanh
      </p>

      {loadingEdit ? (
        <div className="flex items-center justify-center py-6 gap-2 text-stone-500 text-xs">
          <Loader2 size={14} className="animate-spin" /> Đang tải dữ liệu...
        </div>
      ) : (
        <div className="space-y-3">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Tiêu đề</label>
            <input
              value={form.title}
              onChange={set('title')}
              className="w-full px-3 py-1.5 text-sm rounded-lg outline-none text-stone-800 focus:ring-1 focus:ring-red-700/30"
              style={{ background: 'rgba(245,230,200,0.6)', border: '1px solid rgba(180,83,9,0.3)' }}
            />
          </div>

          {/* Year + Period row */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Năm</label>
              <input
                type="number"
                value={form.year}
                onChange={set('year')}
                min={1900}
                max={2100}
                className="w-full px-3 py-1.5 text-sm rounded-lg outline-none text-stone-800 focus:ring-1 focus:ring-red-700/30"
                style={{ background: 'rgba(245,230,200,0.6)', border: '1px solid rgba(180,83,9,0.3)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Giai đoạn</label>
              <select
                value={form.period}
                onChange={set('period')}
                className="w-full px-3 py-1.5 text-sm rounded-lg outline-none text-stone-800 focus:ring-1 focus:ring-red-700/30"
                style={{ background: 'rgba(245,230,200,0.6)', border: '1px solid rgba(180,83,9,0.3)' }}
              >
                {PERIODS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Summary */}
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Tóm tắt</label>
            <textarea
              value={form.summary}
              onChange={set('summary')}
              rows={3}
              className="w-full px-3 py-1.5 text-sm rounded-lg outline-none text-stone-800 resize-none focus:ring-1 focus:ring-red-700/30"
              style={{ background: 'rgba(245,230,200,0.6)', border: '1px solid rgba(180,83,9,0.3)' }}
            />
          </div>

          {/* Error */}
          {error && <p className="text-red-700 text-xs">{error}</p>}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={onSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors disabled:opacity-60"
              style={{ background: '#B91C1C' }}
            >
              {saving ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
            <button
              onClick={onCancel}
              disabled={saving}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors"
              style={{ border: '1px solid rgba(120,113,108,0.3)' }}
            >
              <X size={11} /> Hủy
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function TimelineSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-4">
          <div className="flex justify-center">
            <div className="w-20 h-8 rounded-full" style={{ background: 'rgba(185,28,28,0.15)' }} />
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div
              className="h-36 rounded-xl md:ml-auto md:max-w-sm w-full"
              style={{ background: 'rgba(245,230,200,0.5)' }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-5xl text-red-200 mb-4">★</div>
      <p className="text-red-900 font-playfair font-bold text-lg mb-2">Chưa có sự kiện nào</p>
      <p className="text-stone-500 text-sm mb-6">Hãy thêm bài học để xây dựng dòng thời gian</p>
      <Link href="/admin/lessons/new">
        <button className="btn-gold flex items-center gap-2 text-sm">
          <Plus size={15} /> Thêm sự kiện đầu tiên
        </button>
      </Link>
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
