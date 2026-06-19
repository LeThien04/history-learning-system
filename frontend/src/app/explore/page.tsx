'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchLessons, fetchTopics } from '@/lib/api'
import { Lesson, Topic } from '@/types'
import {
  BookOpen, Search, CheckCircle, Clock, Star,
  ChevronRight, Filter, Compass, MapPin,
} from 'lucide-react'

const PERIOD_COLORS: Record<string, { accent: string; light: string; tag: string }> = {
  '1945-1954': { accent: '#B91C1C', light: '#FEF2F2', tag: '#7F1D1D' },
  '1954-1975': { accent: '#B45309', light: '#FFFBEB', tag: '#78350F' },
}
const DEFAULT_COLOR = { accent: '#78716C', light: '#FAFAF9', tag: '#44403C' }

function getPeriodColor(period: string) {
  return PERIOD_COLORS[period] || DEFAULT_COLOR
}

export default function ExplorePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      Promise.all([fetchLessons(), fetchTopics()])
        .then(([lessonsRes, topicsRes]) => {
          setLessons(lessonsRes.data)
          setTopics(topicsRes.data)
        })
        .finally(() => setDataLoading(false))
    }
  }, [user])

  const periods = useMemo(() => {
    const set = new Set(lessons.map((l) => l.period).filter(Boolean))
    return Array.from(set).sort()
  }, [lessons])

  const filteredLessons = useMemo(() => {
    return lessons
      .filter((l) => selectedPeriod === 'all' || l.period === selectedPeriod)
      .filter(
        (l) =>
          !searchQuery ||
          l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (l.summary && l.summary.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      .sort((a, b) => a.year - b.year || a.orderIndex - b.orderIndex)
  }, [lessons, selectedPeriod, searchQuery])

  const groupedByYear = useMemo(() => {
    const groups: Record<number, Lesson[]> = {}
    filteredLessons.forEach((lesson) => {
      if (!groups[lesson.year]) groups[lesson.year] = []
      groups[lesson.year].push(lesson)
    })
    return Object.entries(groups)
      .map(([year, items]) => ({ year: Number(year), items }))
      .sort((a, b) => a.year - b.year)
  }, [filteredLessons])

  const completedCount = lessons.filter((l) => l.progress?.isCompleted).length

  if (loading || !user) return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero header */}
      <section
        className="relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #B91C1C 0%, #9B2C2C 45%, #7F1D1D 100%)',
          borderBottom: '3px solid #D97706',
        }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, #FCD34D 0, #FCD34D 1px, transparent 0, transparent 60px), repeating-linear-gradient(90deg, #FCD34D 0, #FCD34D 1px, transparent 0, transparent 60px)',
          }}
        />
        <div className="absolute top-6 right-16 text-amber-300/15 text-9xl font-bold select-none pointer-events-none">
          ★
        </div>
        <div className="absolute bottom-4 left-10 text-amber-200/10 text-6xl font-bold select-none pointer-events-none">
          ★
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-10">
          <div className="flex items-start gap-4 mb-7">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{
                background: 'rgba(252, 211, 77, 0.18)',
                border: '1px solid rgba(252, 211, 77, 0.4)',
              }}
            >
              <Compass size={24} className="text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-amber-300 text-xs">★</span>
                <span className="text-amber-200 text-xs font-medium tracking-widest uppercase">
                  Khám phá
                </span>
              </div>
              <h1 className="font-playfair text-3xl md:text-4xl font-bold text-amber-50 mb-1">
                Dòng Thời Gian Lịch Sử
              </h1>
              <p className="text-amber-100/80 font-lora italic text-sm md:text-base">
                Hành trình Việt Nam từ Cách mạng tháng Tám đến Giải phóng miền Nam
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatPill label="Tổng sự kiện" value={lessons.length} />
            <StatPill label="Đã khám phá" value={completedCount} />
            <StatPill label="Giai đoạn" value={periods.length} />
            <StatPill
              label="Tiến độ"
              value={`${lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0}%`}
            />
          </div>
        </div>
      </section>

      {/* Sticky filter bar */}
      <div
        className="sticky top-16 z-40 border-b"
        style={{
          background: '#FFFAEC',
          borderColor: 'rgba(180, 83, 9, 0.25)',
          boxShadow: '0 2px 8px rgba(120, 53, 15, 0.07)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          {/* Search */}
          <div className="relative flex-1 w-full sm:w-auto">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="text"
              placeholder="Tìm kiếm sự kiện lịch sử..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg outline-none text-stone-700 placeholder-stone-400 focus:ring-1 focus:ring-red-700/30"
              style={{
                background: 'rgba(245, 230, 200, 0.6)',
                border: '1px solid rgba(180, 83, 9, 0.25)',
              }}
            />
          </div>

          {/* Period filter chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={13} className="text-stone-500 flex-shrink-0" />
            {['all', ...periods].map((p) => (
              <button
                key={p}
                onClick={() => setSelectedPeriod(p)}
                className="px-3 py-1 rounded-full text-xs font-semibold transition-all"
                style={
                  selectedPeriod === p
                    ? { background: '#B91C1C', color: '#FEF2F2', border: '1px solid #B91C1C' }
                    : {
                        background: 'transparent',
                        color: '#78350F',
                        border: '1px solid rgba(180, 83, 9, 0.4)',
                      }
                }
              >
                {p === 'all' ? 'Tất cả' : p}
              </button>
            ))}
          </div>

          {/* Result count */}
          <span className="text-stone-500 text-xs flex-shrink-0 hidden sm:block">
            {filteredLessons.length} sự kiện
          </span>
        </div>
      </div>

      {/* Timeline */}
      <div className="max-w-5xl mx-auto px-4 py-10 flex-1 w-full">
        {dataLoading ? (
          <TimelineSkeleton />
        ) : groupedByYear.length === 0 ? (
          <EmptyState />
        ) : (
          <TimelineView groups={groupedByYear} />
        )}
      </div>

      <Footer />
    </div>
  )
}

// ─── Timeline ───────────────────────────────────────────────────────────────

function TimelineView({ groups }: { groups: { year: number; items: Lesson[] }[] }) {
  return (
    <div className="relative">
      {/* Vertical center line – desktop */}
      <div
        className="absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 hidden md:block"
        style={{
          background:
            'linear-gradient(to bottom, transparent, #B91C1C 5%, #B45309 60%, #D97706 90%, transparent)',
        }}
      />
      {/* Vertical left line – mobile */}
      <div
        className="absolute left-6 top-0 bottom-0 w-0.5 md:hidden"
        style={{
          background: 'linear-gradient(to bottom, transparent, #B91C1C 5%, #D97706 90%, transparent)',
        }}
      />

      <div className="space-y-14">
        {groups.map(({ year, items }, groupIdx) => (
          <YearGroup key={year} year={year} items={items} groupIdx={groupIdx} />
        ))}
      </div>

      {/* End cap */}
      <div className="flex justify-center mt-10 relative z-10">
        <div
          className="px-5 py-2 rounded-full text-xs font-medium text-amber-700"
          style={{
            background: 'rgba(245, 230, 200, 0.8)',
            border: '1px solid rgba(180, 83, 9, 0.35)',
          }}
        >
          ★ Kết thúc hành trình 1945 – 1975 ★
        </div>
      </div>
    </div>
  )
}

function YearGroup({
  year,
  items,
  groupIdx,
}: {
  year: number
  items: Lesson[]
  groupIdx: number
}) {
  const isRight = groupIdx % 2 !== 0

  return (
    <div className="relative">
      {/* Year bubble – centered on desktop, left-aligned on mobile */}
      <div className="flex justify-center md:justify-center relative z-10 mb-5 pl-12 md:pl-0">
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
      <div className="pl-12 md:pl-0 space-y-3 md:space-y-3">
        {items.map((lesson) => (
          <div key={lesson.id} className="relative md:grid md:grid-cols-2 md:gap-6">
            {/* Dot on center line – desktop */}
            <div
              className="absolute top-5 hidden md:flex items-center justify-center z-10"
              style={{ left: 'calc(50% - 5px)' }}
            >
              <div
                className="w-2.5 h-2.5 rounded-full border-2 border-white shadow"
                style={{
                  background: lesson.progress?.isCompleted ? '#16A34A' : '#B91C1C',
                  boxShadow: lesson.progress?.isCompleted
                    ? '0 0 6px rgba(22,163,74,0.5)'
                    : '0 0 6px rgba(185,28,28,0.5)',
                }}
              />
            </div>
            {/* Dot on left line – mobile */}
            <div
              className="absolute top-5 left-[18px] w-2.5 h-2.5 rounded-full border-2 border-white shadow z-10 md:hidden"
              style={{ background: lesson.progress?.isCompleted ? '#16A34A' : '#B91C1C' }}
            />

            {/* Left slot */}
            <div className={isRight ? 'hidden md:block' : 'md:flex md:justify-end'}>
              {!isRight && <LessonCard lesson={lesson} />}
            </div>

            {/* Right slot */}
            <div className={!isRight ? 'hidden md:block' : ''}>
              {isRight && <LessonCard lesson={lesson} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  const color = getPeriodColor(lesson.period)
  const done = lesson.progress?.isCompleted

  return (
    <Link href={`/lessons/${lesson.id}`} className="block group w-full md:max-w-sm">
      <div
        className="rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer"
        style={{
          background: '#FFFAEC',
          border: `1px solid ${done ? 'rgba(22,163,74,0.35)' : 'rgba(180,83,9,0.25)'}`,
        }}
      >
        {/* Tags row */}
        <div className="flex items-center gap-1.5 mb-2 flex-wrap">
          <span
            className="px-2 py-0.5 rounded text-xs font-semibold"
            style={{
              background: `${color.accent}18`,
              color: color.accent,
              border: `1px solid ${color.accent}30`,
            }}
          >
            {lesson.period}
          </span>
          {lesson.topic && (
            <span className="text-stone-500 text-xs truncate max-w-[140px]">
              {lesson.topic.name}
            </span>
          )}
          {done && (
            <span className="ml-auto flex items-center gap-0.5 text-emerald-700 text-xs font-medium">
              <CheckCircle size={12} />
              Đã học
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-playfair font-bold text-red-900 group-hover:text-red-700 transition-colors text-sm leading-snug mb-2">
          {lesson.title}
        </h3>

        {/* Summary */}
        {lesson.summary && (
          <p className="text-stone-600 text-xs font-lora italic line-clamp-2 mb-3 leading-relaxed">
            {lesson.summary}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'rgba(180,83,9,0.12)' }}>
          <div className="flex items-center gap-3 text-xs text-stone-500">
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {lesson.readingTime} phút
            </span>
            <span className="flex items-center gap-1 text-amber-700 font-semibold">
              <Star size={10} fill="currentColor" />
              {lesson.xpReward} XP
            </span>
          </div>
          <span className="flex items-center gap-0.5 text-red-700 text-xs font-semibold group-hover:gap-1 transition-all">
            Xem <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
      </div>
    </Link>
  )
}

// ─── Small components ────────────────────────────────────────────────────────

function StatPill({ label, value }: { label: string; value: number | string }) {
  return (
    <div
      className="rounded-xl px-4 py-3"
      style={{
        background: 'rgba(255, 250, 236, 0.14)',
        border: '1px solid rgba(252, 211, 77, 0.3)',
      }}
    >
      <p className="text-amber-200/80 text-xs mb-0.5">{label}</p>
      <p className="text-amber-50 font-playfair font-bold text-xl">{value}</p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-5xl text-red-200 mb-4">★</div>
      <p className="text-red-900 font-playfair font-bold text-lg mb-2">
        Không tìm thấy sự kiện nào
      </p>
      <p className="text-stone-500 text-sm">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
    </div>
  )
}

function TimelineSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-4">
          <div className="flex justify-center">
            <div
              className="w-20 h-8 rounded-full"
              style={{ background: 'rgba(185, 28, 28, 0.15)' }}
            />
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div
              className="h-36 rounded-xl md:ml-auto md:max-w-sm w-full"
              style={{ background: 'rgba(245, 230, 200, 0.5)' }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#FBF4E2' }}>
      <div className="text-center space-y-4">
        <div className="text-5xl animate-pulse text-red-700">★</div>
        <p className="text-red-900 font-playfair">Đang tải...</p>
      </div>
    </div>
  )
}
