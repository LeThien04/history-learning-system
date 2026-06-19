import type { Metadata } from 'next'
import { Be_Vietnam_Pro } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'

const vietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-vietnam',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Lịch Sử Việt Nam 1945–1975',
  description: 'Website học tập lịch sử Việt Nam giai đoạn kháng chiến 1945–1975 với AI hỗ trợ',
  icons: { icon: '/icon.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={vietnam.variable}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
