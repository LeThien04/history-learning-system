'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { createAdminLevel, deleteAdminLevel, fetchAdminLevels, updateAdminLevel } from '@/lib/api'
import { LevelConfig } from '@/types'
import { AlertCircle, ArrowLeft, CheckCircle, Edit2, Plus, Save, Trash2, Trophy, X } from 'lucide-react'

type LevelForm = {
  level: string
  name: string
  minXp: string
}

const EMPTY_FORM: LevelForm = { level: '1', name: '', minXp: '0' }

export default function AdminLevelsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [levels, setLevels] = useState<LevelConfig[]>([])
  const [fetching, setFetching] = useState(true)
  const [editing, setEditing] = useState<LevelConfig | null>(null)
  const [form, setForm] = useState<LevelForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminLevels()
        .then((res) => setLevels(res.data))
        .finally(() => setFetching(false))
    }
  }, [user])

  const set = (key: keyof LevelForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const startCreate = () => {
    setEditing(null)
    setForm({ level: String((levels.at(-1)?.level || 0) + 1), name: '', minXp: String((levels.at(-1)?.minXp || 0) + 100) })
    setError('')
    setSuccess('')
  }

  const startEdit = (level: LevelConfig) => {
    setEditing(level)
    setForm({ level: String(level.level), name: level.name, minXp: String(level.minXp) })
    setError('')
    setSuccess('')
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    const payload = { level: Number(form.level), name: form.name, minXp: Number(form.minXp) }

    try {
      if (editing) {
        const res = await updateAdminLevel(editing.id, payload)
        setLevels((prev) => prev.map((item) => (item.id === editing.id ? res.data : item)).sort((a, b) => a.level - b.level))
        setSuccess('Cập nhật cấp độ thành công')
      } else {
        const res = await createAdminLevel(payload)
        setLevels((prev) => [...prev, res.data].sort((a, b) => a.level - b.level))
        setSuccess('Tạo cấp độ thành công')
        setForm(EMPTY_FORM)
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Không thể lưu cấp độ')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    await deleteAdminLevel(id)
    setLevels((prev) => prev.filter((item) => item.id !== id))
    if (editing?.id === id) startCreate()
  }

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
              <h1 className="font-playfair text-2xl font-bold text-amber-50">Quản lý cấp độ</h1>
              <p className="text-amber-100/80 text-sm">Đặt tên cấp và XP tối thiểu để lên cấp</p>
            </div>
            <button onClick={startCreate} className="btn-gold flex items-center gap-2 text-sm">
              <Plus size={16} /> Thêm cấp độ
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        {(error || success) && (
          <div className={`${error ? 'alert-error' : 'alert-success'} flex items-start gap-2 p-4 rounded-xl text-sm mb-6`}>
            {error ? <AlertCircle size={16} className="flex-shrink-0 mt-0.5" /> : <CheckCircle size={16} className="flex-shrink-0 mt-0.5" />}
            {error || success}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 dark-card rounded-xl overflow-hidden">
            {fetching ? (
              <div className="h-48 animate-pulse bg-amber-100/40" />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(180, 83, 9, 0.25)', background: 'rgba(245, 230, 200, 0.55)' }}>
                    <th className="text-left px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Cấp độ</th>
                    <th className="text-left px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Tên cấp</th>
                    <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">XP tối thiểu</th>
                    <th className="text-right px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {levels.map((level, i) => (
                    <tr key={level.id} style={{ borderBottom: i < levels.length - 1 ? '1px solid rgba(180, 83, 9, 0.15)' : 'none' }}>
                      <td className="px-4 py-3 font-bold text-red-900">Lv.{level.level}</td>
                      <td className="px-4 py-3 text-stone-800">{level.name}</td>
                      <td className="px-4 py-3 text-center text-amber-800 font-semibold">{level.minXp} XP</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => startEdit(level)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-800 bg-amber-100">
                            <Edit2 size={12} /> Sửa
                          </button>
                          <button onClick={() => handleDelete(level.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 bg-red-100">
                            <Trash2 size={12} /> Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <aside>
            <form onSubmit={handleSave} className="dark-card rounded-xl p-5 space-y-4 sticky top-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-playfair text-red-900 font-bold text-lg flex items-center gap-2">
                  <Trophy size={18} /> {editing ? 'Sửa cấp độ' : 'Thêm cấp độ'}
                </h2>
                {editing && (
                  <button type="button" onClick={startCreate} className="text-stone-500 hover:text-red-800">
                    <X size={16} />
                  </button>
                )}
              </div>
              <FormField label="Level">
                <input type="number" min="1" value={form.level} onChange={set('level')} className="input-hist" />
              </FormField>
              <FormField label="Tên cấp độ">
                <input value={form.name} onChange={set('name')} placeholder="Học sinh, Tập sự..." className="input-hist" />
              </FormField>
              <FormField label="XP tối thiểu">
                <input type="number" min="0" value={form.minXp} onChange={set('minXp')} className="input-hist" />
              </FormField>
              <button type="submit" disabled={saving} className="btn-gold w-full flex items-center justify-center gap-2 text-sm disabled:opacity-60">
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
                {saving ? 'Đang lưu...' : 'Lưu cấp độ'}
              </button>
            </form>
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">{label}</label>
      {children}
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
