import { UserBadge } from '@/types'

interface Props {
  userBadge: UserBadge
  size?: 'sm' | 'md' | 'lg'
}

export default function BadgeCard({ userBadge, size = 'md' }: Props) {
  const { badge, earnedAt } = userBadge
  const date = new Date(earnedAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

  const sizeClasses = {
    sm: { wrap: 'p-3', icon: 'text-2xl', title: 'text-xs', desc: 'hidden', date: 'text-xs' },
    md: { wrap: 'p-4', icon: 'text-3xl', title: 'text-sm', desc: 'text-xs', date: 'text-xs' },
    lg: { wrap: 'p-5', icon: 'text-4xl', title: 'text-base', desc: 'text-sm', date: 'text-xs' },
  }[size]

  return (
    <div className={`parchment-card rounded-xl ${sizeClasses.wrap} text-center group hover:-translate-y-0.5 transition-all duration-200`}>
      <div className={`${sizeClasses.icon} mb-2 badge-glow inline-block rounded-full`}>
        {badge.icon || '🏅'}
      </div>
      <p className={`font-playfair font-bold text-amber-900 ${sizeClasses.title} leading-tight`}>
        {badge.name}
      </p>
      {size !== 'sm' && (
        <p className={`text-amber-700 ${sizeClasses.desc} mt-1 line-clamp-2`}>
          {badge.description}
        </p>
      )}
      <p className={`text-amber-600/70 ${sizeClasses.date} mt-2`}>
        {date}
      </p>
    </div>
  )
}
