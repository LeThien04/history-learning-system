import Link from 'next/link'
import { Award, BookOpen, CheckCircle, Clock, ChevronRight, Film, Images } from 'lucide-react'
import { Lesson } from '@/types'
import clsx from 'clsx'

interface Props {
  lesson: Lesson
  index?: number
}

const PERIOD_COLORS: Record<string, string> = {
  '1945-1954': 'bg-red-100 text-red-800 border-red-300',
  '1954-1975': 'bg-amber-100 text-amber-800 border-amber-300',
}

export default function LessonCard({ lesson, index = 0 }: Props) {
  const isCompleted = lesson.progress?.isCompleted
  const quizDone = lesson.progress?.quizCompleted
  const periodClass = PERIOD_COLORS[lesson.period] || 'bg-amber-100 text-amber-800 border-amber-300'
  const coverImage = lesson.thumbnailUrl || lesson.linkImages?.[0]
  const quizScore = lesson.progress?.quizScore
  const quizScore10 = quizScore !== undefined ? (quizScore / 10).toFixed(1).replace(/\.0$/, '') : null

  return (
    <Link href={`/lessons/${lesson.id}`}>
      <div
        className={clsx('group relative rounded-xl overflow-hidden transition-all duration-300 cursor-pointer h-full', 'hover:shadow-card-hover hover:-translate-y-0.5')}
        style={
          {
            background: isCompleted ? 'linear-gradient(135deg, #F0FDF4 0%, #FFFAEC 100%)' : 'linear-gradient(135deg, #FFFAEC 0%, #FBF1D4 100%)',
            border: isCompleted ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid rgba(180, 83, 9, 0.25)',
            boxShadow: '0 2px 10px rgba(120, 53, 15, 0.06)',
            animationDelay: `${index * 60}ms`,
          } as React.CSSProperties
        }
      >
        {coverImage ? (
          <div className="relative h-36 overflow-hidden">
            <img src={coverImage} alt={lesson.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />
            <div className="absolute left-3 bottom-3 flex items-center gap-2 text-white text-xs">
              {(lesson.linkImages?.length || 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-black/35 px-2 py-1 backdrop-blur-sm">
                  <Images size={12} /> {lesson.linkImages?.length}
                </span>
              )}
              {(lesson.linkVideos?.length || 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-black/35 px-2 py-1 backdrop-blur-sm">
                  <Film size={12} /> {lesson.linkVideos?.length}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="h-1" style={{ background: isCompleted ? 'linear-gradient(to right, #16a34a, #22c55e)' : 'linear-gradient(to right, #B91C1C, #D97706)' }} />
        )}

        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              {/* Period + Year badges */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={clsx('period-badge border', periodClass)}>{lesson.period}</span>
                <span className="period-badge bg-amber-50 text-amber-800 border border-amber-300">{lesson.year}</span>
              </div>

              {/* Title */}
              <h3 className="font-vietnam font-bold text-red-900 text-base leading-snug group-hover:text-red-700 transition-colors line-clamp-2">{lesson.title}</h3>

              {/* Summary */}
              {lesson.summary && <p className="text-stone-600 text-xs mt-1.5 line-clamp-2 font-vietnam leading-relaxed">{lesson.summary}</p>}
            </div>

            {/* Status icon */}
            <div className="flex-shrink-0 mt-1">
              {isCompleted ? (
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: '#DCFCE7', border: '1px solid rgba(34, 197, 94, 0.4)' }}>
                  <CheckCircle size={18} className="text-emerald-600" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(217, 119, 6, 0.12)', border: '1px solid rgba(180, 83, 9, 0.3)' }}>
                  <BookOpen size={16} className="text-amber-700" />
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid rgba(180, 83, 9, 0.18)' }}>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-stone-500 text-xs">
                <Clock size={11} />
                <span>{lesson.readingTime} phút</span>
              </div>
              <div className="flex items-center gap-1 text-amber-700 text-xs font-semibold">
                <Award size={11} />
                <span>{lesson.xpReward ?? 10} XP</span>
              </div>
              {quizDone && quizScore !== undefined && (
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-stone-500">Cao nhất:</span>
                  <span className={clsx('font-semibold', quizScore >= 70 ? 'text-emerald-700' : 'text-red-700')}>{quizScore10}/10</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 text-red-800 group-hover:text-red-700 text-xs font-semibold transition-colors">
              <span>Xem bài</span>
              <ChevronRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
