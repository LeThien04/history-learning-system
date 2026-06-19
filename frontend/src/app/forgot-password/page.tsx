'use client'

import { useState } from 'react'
import Link from 'next/link'
import { authForgotPassword } from '@/lib/api'
import { AlertCircle, ArrowLeft, CheckCircle, Mail } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const res = await authForgotPassword(email)
      setSuccess(res.data.message || 'Mật khẩu mới đã được gửi nếu email tồn tại trong hệ thống.')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Không thể xử lý yêu cầu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute -top-32 -left-32 text-red-200/40 text-[22rem] font-bold">★</div>
        <div className="absolute -bottom-32 -right-32 text-amber-200/40 text-[18rem] font-bold">★</div>
      </div>

      <div className="w-full max-w-md relative z-10 animate-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ background: 'linear-gradient(135deg, #B91C1C, #7F1D1D)', border: '3px solid #FCD34D', boxShadow: '0 8px 24px rgba(185, 28, 28, 0.25)' }}>
            <Mail className="text-amber-200" size={26} />
          </div>
          <h1 className="font-playfair text-2xl font-bold text-red-900">Quên mật khẩu</h1>
          <p className="text-stone-600 text-sm mt-2">Nhập email để nhận mật khẩu mới</p>
        </div>

        <div className="parchment-card rounded-2xl overflow-hidden">
          <div className="relative px-8 py-8">
            {error && (
              <div className="alert-error flex items-center gap-2 p-3 rounded-lg mb-4 text-sm">
                <AlertCircle size={15} className="flex-shrink-0" />
                {error}
              </div>
            )}
            {success && (
              <div className="alert-success flex items-start gap-2 p-3 rounded-lg mb-4 text-sm">
                <CheckCircle size={15} className="flex-shrink-0 mt-0.5" />
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="input-hist"
                />
              </div>

              <button type="submit" disabled={loading} className="btn-red w-full flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Mail size={16} />
                )}
                {loading ? 'Đang gửi...' : 'Gửi mật khẩu mới'}
              </button>
            </form>
          </div>

          <div className="relative px-8 py-4 text-center" style={{ borderTop: '1px solid rgba(180, 83, 9, 0.25)', background: 'rgba(245, 230, 200, 0.5)' }}>
            <Link href="/login" className="inline-flex items-center gap-1.5 text-red-800 hover:text-red-700 font-semibold text-sm transition-colors">
              <ArrowLeft size={14} /> Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
