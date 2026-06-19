'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { authRegister } from '@/lib/api'
import { Eye, EyeOff, UserPlus, AlertCircle, CheckCircle } from 'lucide-react'

export default function RegisterPage() {
  const { user, login } = useAuth()
  const router = useRouter()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) router.replace('/')
  }, [user, router])

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Mật khẩu xác nhận không khớp')
    if (form.password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự')
    setLoading(true)
    try {
      const res = await authRegister(form.username, form.email, form.password)
      login(res.data.access_token, res.data.user)
      router.replace('/')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
      setError(Array.isArray(msg) ? msg[0] : msg || 'Đăng ký thất bại, thử lại sau')
    } finally {
      setLoading(false)
    }
  }

  const reqs = [
    { label: 'Ít nhất 6 ký tự', ok: form.password.length >= 6 },
    { label: 'Xác nhận khớp', ok: form.confirm.length > 0 && form.password === form.confirm },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute -top-32 -right-32 text-red-200/40 text-[20rem] font-bold">★</div>
        <div className="absolute -bottom-20 -left-20 text-amber-200/40 text-[16rem] font-bold">★</div>
      </div>

      <div className="w-full max-w-md relative z-10 animate-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ background: 'linear-gradient(135deg, #B91C1C, #7F1D1D)', border: '3px solid #FCD34D', boxShadow: '0 8px 24px rgba(185, 28, 28, 0.25)' }}>
            <span className="text-amber-200 font-playfair font-bold text-2xl">VN</span>
          </div>
          <h1 className="font-playfair text-2xl font-bold text-red-900">Tham gia học lịch sử</h1>
          <p className="text-amber-800 text-sm mt-1 font-lora italic">Bắt đầu hành trình của bạn</p>
          <div className="flex items-center justify-center gap-3 mt-3">
            <div className="h-px w-16" style={{ background: 'linear-gradient(to right, transparent, #B45309)' }} />
            <span className="text-amber-700 text-sm">★</span>
            <div className="h-px w-16" style={{ background: 'linear-gradient(to left, transparent, #B45309)' }} />
          </div>
        </div>

        {/* Card */}
        <div className="parchment-card rounded-2xl overflow-hidden">
          <div className="relative px-8 pt-8 pb-6">
            <h2 className="font-playfair text-xl font-bold text-red-900 mb-1">Đăng ký tài khoản</h2>
            <p className="text-stone-600 text-sm mb-6">Điền thông tin để bắt đầu học</p>

            {error && (
              <div className="alert-error flex items-center gap-2 p-3 rounded-lg mb-4 text-sm">
                <AlertCircle size={15} className="flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Tên người dùng" type="text" value={form.username} onChange={set('username')} placeholder="nguyenvanA" required />
              <Field label="Email" type="email" value={form.email} onChange={set('email')} placeholder="your@email.com" required />
              <div>
                <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">Mật khẩu</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={form.password}
                    onChange={set('password')}
                    placeholder="••••••••"
                    required
                    className="input-hist with-right-icon"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-red-800">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {form.password.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {reqs.map((r) => (
                      <div key={r.label} className="flex items-center gap-1.5 text-xs">
                        <CheckCircle size={11} className={r.ok ? 'text-emerald-600' : 'text-stone-400'} />
                        <span className={r.ok ? 'text-emerald-700' : 'text-stone-500'}>{r.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <Field label="Xác nhận mật khẩu" type={showPw ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} placeholder="••••••••" required />

              <button
                type="submit"
                disabled={loading}
                className="btn-red w-full flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <UserPlus size={16} />
                )}
                {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
              </button>
            </form>
          </div>

          <div className="relative px-8 py-4 text-center" style={{ borderTop: '1px solid rgba(180, 83, 9, 0.25)', background: 'rgba(245, 230, 200, 0.5)' }}>
            <p className="text-stone-700 text-sm">
              Đã có tài khoản?{' '}
              <Link href="/login" className="text-red-800 hover:text-red-700 font-semibold transition-colors underline-offset-2 hover:underline">
                Đăng nhập
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, type, value, onChange, placeholder, required }: {
  label: string; type: string; value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder: string; required?: boolean
}) {
  return (
    <div>
      <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="input-hist"
      />
    </div>
  )
}
