'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { BookOpen, MessageSquare, User, Shield, LogOut, Menu, X, Star, Home, ClipboardList, Compass } from 'lucide-react'
import clsx from 'clsx'

const NAV_LINKS = [
  { href: '/', label: 'Trang chủ', icon: Home },
  { href: '/lessons', label: 'Bài học', icon: BookOpen },
  { href: '/explore', label: 'Khám phá', icon: Compass },
  { href: '/exams', label: 'Kiểm tra', icon: ClipboardList },
  { href: '/chatbot', label: 'Hỏi AI', icon: MessageSquare },
  { href: '/profile', label: 'Hồ sơ', icon: User },
]

function getLevelTitle(level: number): string {
  if (level < 3) return 'Học sinh'
  if (level < 6) return 'Chiến sĩ'
  if (level < 10) return 'Cán bộ'
  return 'Anh hùng'
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!user) return null

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md" style={{ background: 'linear-gradient(to right, #9B2C2C, #B91C1C, #9B2C2C)', borderBottom: '2px solid #D97706', boxShadow: '0 2px 12px rgba(127, 29, 29, 0.15)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '2px solid rgba(255, 250, 236, 0.7)' }}>
              <span className="text-red-900 font-bold text-sm font-playfair">VN</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-amber-100 font-playfair font-bold text-sm leading-tight">Lịch Sử Việt Nam</p>
              <p className="text-amber-200/80 text-xs leading-tight">1945 – 1975</p>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200',
                  pathname === href
                    ? 'text-red-900 bg-amber-200/95 shadow-sm'
                    : 'text-amber-50 hover:text-amber-200 hover:bg-red-950/40'
                )}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
            {user.role === 'admin' && (
              <Link
                href="/admin"
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200',
                  pathname.startsWith('/admin')
                    ? 'text-red-900 bg-amber-200/95 shadow-sm'
                    : 'text-amber-50 hover:text-amber-200 hover:bg-red-950/40'
                )}
              >
                <Shield size={15} />
                Quản trị
              </Link>
            )}
          </div>

          {/* User info + logout */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(255, 250, 236, 0.18)', border: '1px solid rgba(252, 211, 77, 0.4)', backdropFilter: 'blur(4px)' }}>
              <Star size={13} className="text-amber-300" fill="currentColor" />
              <span className="text-amber-100 text-xs font-semibold">{user.xp} XP</span>
              <span className="text-amber-300/60 text-xs">•</span>
              <span className="text-amber-200 text-xs">Lv.{user.level} {getLevelTitle(user.level)}</span>
            </div>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-red-900" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '1px solid rgba(255, 250, 236, 0.6)' }}>
              {user.username[0].toUpperCase()}
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1 text-amber-200/80 hover:text-amber-100 transition-colors text-sm p-1.5 rounded-md hover:bg-red-950/40"
              title="Đăng xuất"
            >
              <LogOut size={16} />
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-amber-100 p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t px-4 py-3 space-y-1" style={{ borderColor: 'rgba(252, 211, 77, 0.35)', background: 'linear-gradient(to bottom, #9B2C2C, #7F1D1D)' }}>
          <div className="flex items-center gap-2 pb-3 mb-2 border-b" style={{ borderColor: 'rgba(252, 211, 77, 0.25)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-red-900" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)' }}>
              {user.username[0].toUpperCase()}
            </div>
            <div>
              <p className="text-amber-100 text-sm font-semibold">{user.username}</p>
              <p className="text-amber-200/80 text-xs">{user.xp} XP · Lv.{user.level}</p>
            </div>
          </div>
          {NAV_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium',
                pathname === href ? 'text-red-900 bg-amber-200/95' : 'text-amber-50'
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
          {user.role === 'admin' && (
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-amber-50">
              <Shield size={16} />Quản trị
            </Link>
          )}
          <button
            onClick={logout}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-amber-100 w-full text-left mt-1"
          >
            <LogOut size={16} />
            Đăng xuất
          </button>
        </div>
      )}
    </nav>
  )
}
