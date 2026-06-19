import { Star, TrendingUp } from 'lucide-react'

interface Props {
  xp: number
  level: number
  showDetails?: boolean
  /** True when the bar sits on a dark/red background (e.g. hero banner). Default: dark (matches existing usage). */
  onDark?: boolean
}

const XP_PER_LEVEL = 100

function getLevelTitle(level: number): string {
  const titles = ['Học sinh', 'Tập sự', 'Chiến sĩ', 'Cán bộ', 'Chỉ huy', 'Anh hùng', 'Huyền thoại']
  return titles[Math.min(level - 1, titles.length - 1)] || 'Anh hùng'
}

export default function XPProgressBar({ xp, level, showDetails = false, onDark = true }: Props) {
  const xpInLevel = xp % XP_PER_LEVEL
  const percent = (xpInLevel / XP_PER_LEVEL) * 100
  const xpToNext = XP_PER_LEVEL - xpInLevel

  const palette = onDark
    ? {
        chipBg: 'rgba(255, 250, 236, 0.18)',
        chipBorder: 'rgba(252, 211, 77, 0.45)',
        starIcon: 'text-amber-200',
        chipLevel: 'text-amber-50',
        title: 'text-amber-100',
        xp: 'text-amber-100',
        muted: 'text-amber-200/70',
        footer: 'text-amber-200/70',
      }
    : {
        chipBg: 'rgba(217, 119, 6, 0.14)',
        chipBorder: 'rgba(180, 83, 9, 0.35)',
        starIcon: 'text-amber-600',
        chipLevel: 'text-red-900',
        title: 'text-stone-700',
        xp: 'text-red-800',
        muted: 'text-stone-500',
        footer: 'text-stone-600',
      }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: palette.chipBg, border: `1px solid ${palette.chipBorder}` }}>
            <Star size={12} className={palette.starIcon} fill="currentColor" />
            <span className={`${palette.chipLevel} text-xs font-bold`}>Cấp {level}</span>
          </div>
          {showDetails && (
            <span className={`${palette.title} text-xs font-medium`}>{getLevelTitle(level)}</span>
          )}
        </div>
        <div className={`flex items-center gap-1 ${palette.xp} text-xs`}>
          <TrendingUp size={11} />
          <span className="font-semibold">{xp} XP</span>
          {showDetails && <span className={palette.muted}>· còn {xpToNext} XP</span>}
        </div>
      </div>

      <div className={`xp-bar-track h-2.5 ${onDark ? 'on-dark' : ''}`}>
        <div
          className="xp-bar-fill h-full"
          style={{ width: `${percent}%` }}
        />
      </div>

      {showDetails && (
        <div className={`flex justify-between text-xs ${palette.footer}`}>
          <span>{xpInLevel}/{XP_PER_LEVEL} XP</span>
          <span>Cấp {level + 1} → {getLevelTitle(level + 1)}</span>
        </div>
      )}
    </div>
  )
}
