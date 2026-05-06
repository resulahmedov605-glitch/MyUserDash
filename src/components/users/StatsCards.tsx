import { UserCheck, UserMinus, UserPlus, Users } from 'lucide-react'
import type { ReactNode } from 'react'

interface StatsCardsProps {
  totalUsers: number
  activeUsers: number
  newUsers: number
  inactiveUsers: number
}

interface StatItem {
  label: string
  value: number
  trend: string
  trendTone: string
  icon: ReactNode
  iconClass: string
}

const cardBase =
  'group cursor-pointer rounded-xl border border-slate-200 bg-white p-6 shadow-[0_18px_46px_-34px_rgba(15,23,42,0.48)] transition-all duration-500 ease-out hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_26px_60px_-34px_rgba(79,70,229,0.62)] dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-indigo-800'

const iconWrap =
  'flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-white shadow-[0_18px_34px_-18px_rgba(15,23,42,0.7)] transition-transform duration-500 ease-out group-hover:scale-105'

const StatsCards = ({ totalUsers, activeUsers, newUsers, inactiveUsers }: StatsCardsProps) => {
  const stats: StatItem[] = [
    {
      label: 'Total Users',
      value: totalUsers,
      trend: '+ 12.5% from last month',
      trendTone: 'text-emerald-600 dark:text-emerald-400',
      icon: <Users className="h-7 w-7" />,
      iconClass: 'bg-gradient-to-br from-indigo-500 to-violet-600',
    },
    {
      label: 'Active Users',
      value: activeUsers,
      trend: '+ 8.2% from last month',
      trendTone: 'text-emerald-600 dark:text-emerald-400',
      icon: <UserCheck className="h-7 w-7" />,
      iconClass: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
    },
    {
      label: 'New Users',
      value: newUsers,
      trend: '+ 24.1% from last month',
      trendTone: 'text-emerald-600 dark:text-emerald-400',
      icon: <UserPlus className="h-7 w-7" />,
      iconClass: 'bg-gradient-to-br from-amber-400 to-orange-600',
    },
    {
      label: 'Inactive Users',
      value: inactiveUsers,
      trend: '- 5.3% from last month',
      trendTone: 'text-rose-500 dark:text-rose-400',
      icon: <UserMinus className="h-7 w-7" />,
      iconClass: 'bg-gradient-to-br from-rose-400 to-pink-600',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <article key={stat.label} className={cardBase}>
          <div className="mb-6 flex items-center gap-5">
            <div className={`${iconWrap} ${stat.iconClass}`}>{stat.icon}</div>
            <p className="text-base font-medium text-slate-500 transition-colors duration-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200">
              {stat.label}
            </p>
          </div>
          <p className="text-4xl font-bold leading-none text-slate-950 dark:text-white">
            {stat.value.toLocaleString()}
          </p>
          <p className={`mt-4 text-sm font-medium ${stat.trendTone}`}>{stat.trend}</p>
        </article>
      ))}
    </section>
  )
}

export default StatsCards
