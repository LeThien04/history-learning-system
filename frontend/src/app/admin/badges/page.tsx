'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Award, Edit3, Plus, Save, Trash2 } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useAuth } from '@/contexts/AuthContext'
import { Badge } from '@/types'
import { createAdminBadge, deleteAdminBadge, fetchAdminBadges, updateAdminBadge } from '@/lib/api'

const CONDITION_OPTIONS = [
  { value: 'first_lesson', label: 'Học bài đầu tiên', valueLabel: 'Tối thiểu luôn là 1' },
  { value: 'lessons_completed', label: 'Số bài học hoàn thành', valueLabel: 'Số bài học' },
  { value: 'quizzes_completed', label: 'Số quiz hoàn thành', valueLabel: 'Số quiz' },
  { value: 'quiz_perfect', label: 'Số quiz đạt 10/10', valueLabel: 'Số quiz 10/10' },
  { value: 'xp_milestone', label: 'Mốc XP', valueLabel: 'XP tối thiểu' },
  { value: 'exams_completed', label: 'Số bài kiểm tra hợp lệ', valueLabel: 'Số bài kiểm tra' },
  { value: 'exam_perfect', label: 'Số bài kiểm tra đạt 10/10', valueLabel: 'Số bài kiểm tra 10/10' },
]

const EMPTY_FORM = {
  name: '',
  description: '',
  icon: '🏅',
  conditionType: 'lessons_completed',
  conditionValue: 1,
}

export default function AdminBadgesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [badges, setBadges] = useState<Badge[]>([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [fetching, setFetching] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') loadBadges()
  }, [user])

  const loadBadges = () => {
    setFetching(true)
    fetchAdminBadges()
      .then((res) => setBadges(res.data))
      .finally(() => setFetching(false))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = { ...form, conditionValue: Number(form.conditionValue) }
      if (editingId) await updateAdminBadge(editingId, payload)
      else await createAdminBadge(payload)
      setForm(EMPTY_FORM)
      setEditingId(null)
      loadBadges()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Không thể lưu thành tích')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (badge: Badge) => {
    setEditingId(badge.id)
    setForm({
      name: badge.name,
      description: badge.description,
      icon: badge.icon || '🏅',
      conditionType: badge.conditionType,
      conditionValue: badge.conditionValue,
    })
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Xóa thành tích này? Các lượt đã nhận thành tích này cũng sẽ bị xóa.')) return
    await deleteAdminBadge(id)
    if (editingId === id) {
      setEditingId(null)
      setForm(EMPTY_FORM)
    }
    loadBadges()
  }

  if (loading || !user || user.role !== 'admin') return <LoadingScreen />

  const selectedCondition = CONDITION_OPTIONS.find((item) => item.value === form.conditionType)

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-6xl mx-auto px-4 py-8">
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-4">
            <ArrowLeft size={14} /> Quay lại Admin
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '1px solid rgba(255, 250, 236, 0.7)' }}>
              <Award size={20} className="text-red-900" />
            </div>
            <div>
              <h1 className="font-playfair text-2xl font-bold text-amber-50">Quản lý thành tích</h1>
              <p className="text-amber-100/80 text-sm">Cấu hình badge và điều kiện nhận cho học viên</p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        <div className="grid lg:grid-cols-[1fr_380px] gap-6">
          <section className="dark-card rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-amber-200/70 flex items-center justify-between gap-3">
              <h2 className="font-playfair text-xl font-bold text-red-900">Danh sách thành tích</h2>
              <span className="text-xs text-stone-500">{badges.length} loại</span>
            </div>
            {fetching ? (
              <p className="p-5 text-stone-500 text-sm">Đang tải thành tích...</p>
            ) : badges.length === 0 ? (
              <p className="p-5 text-stone-500 text-sm">Chưa có thành tích nào. Hãy tạo hoặc chạy seed mẫu.</p>
            ) : (
              <div className="divide-y divide-amber-200/70">
                {badges.map((badge) => (
                  <div key={badge.id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-amber-100 border border-amber-300 flex-shrink-0">
                      {badge.icon || '🏅'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-playfair font-bold text-red-900">{badge.name}</h3>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-semibold">
                          {conditionLabel(badge.conditionType)}
                        </span>
                      </div>
                      <p className="text-sm text-stone-600 mt-1">{badge.description || 'Chưa có mô tả'}</p>
                      <p className="text-xs text-stone-500 mt-1">
                        Điều kiện: {badge.conditionValue} · Đã nhận: {badge.earnedCount || 0} lượt
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => startEdit(badge)} className="btn-outline px-3 py-2 text-xs inline-flex items-center gap-1">
                        <Edit3 size={13} /> Sửa
                      </button>
                      <button type="button" onClick={() => handleDelete(badge.id)} className="btn-outline px-3 py-2 text-xs inline-flex items-center gap-1 text-red-800">
                        <Trash2 size={13} /> Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="dark-card rounded-xl p-5 h-fit lg:sticky lg:top-20">
            <div className="flex items-center gap-2 mb-5">
              {editingId ? <Edit3 size={18} className="text-red-800" /> : <Plus size={18} className="text-red-800" />}
              <h2 className="font-playfair text-xl font-bold text-red-900">{editingId ? 'Sửa thành tích' : 'Tạo thành tích'}</h2>
            </div>

            {error && <div className="alert-error rounded-lg p-3 text-sm mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField label="Tên thành tích">
                <input className="input-hist" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
              </FormField>
              <FormField label="Biểu tượng">
                <input className="input-hist" value={form.icon} onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))} maxLength={20} />
              </FormField>
              <FormField label="Mô tả">
                <textarea className="input-hist min-h-24" value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
              </FormField>
              <FormField label="Điều kiện">
                <select className="input-hist" value={form.conditionType} onChange={(e) => setForm((prev) => ({ ...prev, conditionType: e.target.value, conditionValue: e.target.value === 'first_lesson' ? 1 : prev.conditionValue }))}>
                  {CONDITION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </FormField>
              <FormField label={selectedCondition?.valueLabel || 'Giá trị điều kiện'}>
                <input
                  type="number"
                  className="input-hist"
                  min={form.conditionType === 'xp_milestone' ? 0 : 1}
                  value={form.conditionValue}
                  disabled={form.conditionType === 'first_lesson'}
                  onChange={(e) => setForm((prev) => ({ ...prev, conditionValue: Number(e.target.value) }))}
                />
              </FormField>

              <button type="submit" disabled={saving} className="btn-gold w-full inline-flex items-center justify-center gap-2 disabled:opacity-60">
                <Save size={15} /> {saving ? 'Đang lưu...' : 'Lưu thành tích'}
              </button>
              {editingId && (
                <button type="button" className="btn-outline w-full" onClick={() => { setEditingId(null); setForm(EMPTY_FORM) }}>
                  Hủy chỉnh sửa
                </button>
              )}
            </form>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">{label}</span>
      {children}
    </label>
  )
}

function conditionLabel(type: string) {
  return CONDITION_OPTIONS.find((item) => item.value === type)?.label || type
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
