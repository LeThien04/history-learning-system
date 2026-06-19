'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { authLogin } from '@/lib/api'
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const { user, login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) router.replace('/')
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authLogin(email, password)
      login(res.data.access_token, res.data.user)
      router.replace('/')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg || 'Email hoặc mật khẩu không đúng')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute -top-32 -left-32 text-red-200/40 text-[22rem] font-bold">★</div>
        <div className="absolute -bottom-32 -right-32 text-amber-200/40 text-[18rem] font-bold">★</div>
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, rgba(217, 119, 6, 0.3) 0, rgba(217, 119, 6, 0.3) 1px, transparent 0, transparent 40px)',
        }} />
      </div>

      <div className="w-full max-w-md relative z-10 animate-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ background: 'linear-gradient(135deg, #B91C1C, #7F1D1D)', border: '3px solid #FCD34D', boxShadow: '0 8px 24px rgba(185, 28, 28, 0.25)' }}>
            <span className="text-amber-200 font-playfair font-bold text-2xl">VN</span>
          </div>
          <h1 className="font-playfair text-2xl font-bold text-red-900">Lịch Sử Việt Nam</h1>
          <p className="text-amber-800 text-sm mt-1 font-lora italic">1945 – 1975</p>
          <div className="flex items-center justify-center gap-3 mt-3">
            <div className="h-px w-16" style={{ background: 'linear-gradient(to right, transparent, #B45309)' }} />
            <span className="text-amber-700 text-sm">★</span>
            <div className="h-px w-16" style={{ background: 'linear-gradient(to left, transparent, #B45309)' }} />
          </div>
        </div>

        {/* Card */}
        <div className="parchment-card rounded-2xl overflow-hidden">
          <div className="relative px-8 pt-8 pb-6">
            <h2 className="font-playfair text-xl font-bold text-red-900 mb-1">Đăng nhập</h2>
            <p className="text-stone-600 text-sm mb-6">Tiếp tục hành trình học lịch sử của bạn</p>

            {error && (
              <div className="alert-error flex items-center gap-2 p-3 rounded-lg mb-4 text-sm">
                <AlertCircle size={15} className="flex-shrink-0" />
                {error}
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
              <div>
                <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">Mật khẩu</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="input-hist with-right-icon"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-red-800">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="text-right">
                <Link href="/forgot-password" className="text-xs font-semibold text-red-800 hover:text-red-700 underline-offset-2 hover:underline">
                  Quên mật khẩu?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-red w-full flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <LogIn size={16} />
                )}
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </form>
          </div>

          <div className="relative px-8 py-4 text-center" style={{ borderTop: '1px solid rgba(180, 83, 9, 0.25)', background: 'rgba(245, 230, 200, 0.5)' }}>
            <p className="text-stone-700 text-sm">
              Chưa có tài khoản?{' '}
              <Link href="/register" className="text-red-800 hover:text-red-700 font-semibold transition-colors underline-offset-2 hover:underline">
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-amber-800/80 text-xs mt-6 font-lora italic">
          "Dân ta phải biết sử ta"
        </p>
      </div>
    </div>
  )
}
