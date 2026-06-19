'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { createAdminUser, deleteAdminUser, fetchAdminUsers, updateAdminUser } from '@/lib/api'
import { User } from '@/types'
import { AlertCircle, ArrowLeft, CheckCircle, Edit2, Plus, Save, Search, Shield, Trash2, UserCog, X } from 'lucide-react'

type UserForm = {
  username: string
  email: string
  role: 'user' | 'admin'
  xp: string
  level: string
  password: string
}

const EMPTY_FORM: UserForm = {
  username: '',
  email: '',
  role: 'user',
  xp: '0',
  level: '1',
  password: '',
}

export default function AdminUsersPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [fetching, setFetching] = useState(true)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<User | null>(null)
  const [form, setForm] = useState<UserForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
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
      fetchAdminUsers()
        .then((res) => setUsers(res.data))
        .finally(() => setFetching(false))
    }
  }, [user])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return users.filter((u) => u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q))
  }, [users, search])

  const startCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setError('')
    setSuccess('')
  }

  const startEdit = (u: User) => {
    setEditing(u)
    setForm({
      username: u.username,
      email: u.email,
      role: u.role,
      xp: String(u.xp),
      level: String(u.level),
      password: '',
    })
    setError('')
    setSuccess('')
  }

  const set = (key: keyof UserForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.username || !form.email) return setError('Vui lòng nhập tên người dùng và email')
    if (!editing && form.password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự')

    setSaving(true)
    const payload: Record<string, unknown> = {
      username: form.username,
      email: form.email,
      role: form.role,
      xp: Number(form.xp),
      level: Number(form.level),
    }
    if (form.password) payload.password = form.password

    try {
      if (editing) {
        const res = await updateAdminUser(editing.id, payload)
        setUsers((prev) => prev.map((u) => (u.id === editing.id ? res.data : u)))
        setSuccess('Cập nhật người dùng thành công')
      } else {
        const res = await createAdminUser(payload)
        setUsers((prev) => [res.data, ...prev])
        setSuccess('Tạo người dùng thành công')
        setForm(EMPTY_FORM)
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Không thể lưu người dùng')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    setError('')
    setSuccess('')
    try {
      await deleteAdminUser(id)
      setUsers((prev) => prev.filter((u) => u.id !== id))
      setDeleteConfirm(null)
      if (editing?.id === id) startCreate()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg || 'Không thể xóa người dùng')
    }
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
              <h1 className="font-playfair text-2xl font-bold text-amber-50">Quản lý Người dùng</h1>
              <p className="text-amber-100/80 text-sm">{users.length} tài khoản trong hệ thống</p>
            </div>
            <button onClick={startCreate} className="btn-gold flex items-center gap-2 text-sm">
              <Plus size={16} /> Thêm người dùng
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
          <section className="lg:col-span-2">
            <div className="relative mb-5">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 z-10" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo username, email hoặc vai trò..."
                className="input-hist with-left-icon"
              />
            </div>

            {fetching ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: 'rgba(180, 83, 9, 0.1)' }} />
                ))}
              </div>
            ) : (
              <div className="dark-card rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(180, 83, 9, 0.25)', background: 'rgba(245, 230, 200, 0.55)' }}>
                      <th className="text-left px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Người dùng</th>
                      <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide hidden sm:table-cell">Vai trò</th>
                      <th className="text-center px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide hidden md:table-cell">XP</th>
                      <th className="text-right px-4 py-3 text-amber-800 text-xs font-semibold uppercase tracking-wide">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((u, i) => (
                      <tr key={u.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(180, 83, 9, 0.15)' : 'none' }} className="hover:bg-amber-50/50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="text-stone-800 font-medium line-clamp-1">{u.username}</p>
                          <p className="text-stone-500 text-xs mt-0.5">{u.email}</p>
                        </td>
                        <td className="px-4 py-3 text-center hidden sm:table-cell">
                          <span className={`period-badge border ${u.role === 'admin' ? 'bg-red-100 text-red-800 border-red-300' : 'bg-amber-100 text-amber-800 border-amber-300'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-stone-700 hidden md:table-cell">{u.xp} XP · Lv.{u.level}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => startEdit(u)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-800 hover:text-amber-900 hover:bg-amber-100 transition-colors" style={{ background: '#FEF3C7', border: '1px solid rgba(217, 119, 6, 0.35)' }}>
                              <Edit2 size={12} /> Sửa
                            </button>
                            {deleteConfirm === u.id ? (
                              <div className="flex items-center gap-1">
                                <button onClick={() => handleDelete(u.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-red-700 hover:bg-red-800 transition-colors">Xác nhận</button>
                                <button onClick={() => setDeleteConfirm(null)} className="text-stone-500 hover:text-stone-700 text-xs px-2 py-1.5">Hủy</button>
                              </div>
                            ) : (
                              <button onClick={() => setDeleteConfirm(u.id)} disabled={u.id === user.id} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 hover:text-red-900 hover:bg-red-100 transition-colors disabled:opacity-45 disabled:cursor-not-allowed" style={{ background: '#FEE2E2', border: '1px solid rgba(220, 38, 38, 0.3)' }}>
                                <Trash2 size={12} /> Xóa
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <aside>
            <form onSubmit={handleSave} className="dark-card rounded-xl p-5 space-y-4 sticky top-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-playfair text-red-900 font-bold text-lg flex items-center gap-2">
                  <UserCog size={18} /> {editing ? 'Sửa người dùng' : 'Thêm người dùng'}
                </h2>
                {editing && (
                  <button type="button" onClick={startCreate} className="text-stone-500 hover:text-red-800">
                    <X size={16} />
                  </button>
                )}
              </div>

              <FormField label="Username *">
                <input value={form.username} onChange={set('username')} required className="input-hist" />
              </FormField>
              <FormField label="Email *">
                <input type="email" value={form.email} onChange={set('email')} required className="input-hist" />
              </FormField>
              <FormField label={editing ? 'Mật khẩu mới' : 'Mật khẩu *'}>
                <input type="password" value={form.password} onChange={set('password')} required={!editing} minLength={form.password ? 6 : undefined} placeholder={editing ? 'Để trống nếu không đổi' : 'Tối thiểu 6 ký tự'} className="input-hist" />
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Vai trò">
                  <select value={form.role} onChange={set('role')} className="input-hist">
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </FormField>
                <FormField label="Level">
                  <input type="number" min="1" value={form.level} onChange={set('level')} className="input-hist" />
                </FormField>
              </div>
              <FormField label="XP">
                <input type="number" min="0" value={form.xp} onChange={set('xp')} className="input-hist" />
              </FormField>

              <button type="submit" disabled={saving} className="btn-gold w-full flex items-center justify-center gap-2 text-sm disabled:opacity-60">
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
                {saving ? 'Đang lưu...' : editing ? 'Lưu thay đổi' : 'Tạo người dùng'}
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
