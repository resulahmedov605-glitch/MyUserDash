import { useMemo, useState, type ReactNode } from 'react'
import { toast } from 'react-toastify'
import {
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  MoreHorizontal,
  PieChart as ChartPie,
  RotateCcw,
  Search,
  UserRound,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { UserGender, UserRecord } from '../../types'

type GenderFilter = 'All' | UserGender
type AgeFilter = '18 - 60+' | '18-25' | '26-35' | '36-50' | '50+'
type SortBy = 'Name' | 'Age' | 'Country' | 'Joined On'

interface UserAnalyticsPageProps {
  users: UserRecord[]
  isLoading: boolean
  isError: boolean
  restoredUserId?: number | null
}

interface BarDatum {
  label: string
  value: number
}

const numberFormatter = new Intl.NumberFormat('en-US')
const pageSizeOptions = [5, 10, 15]
const ageFilters: AgeFilter[] = ['18 - 60+', '18-25', '26-35', '36-50', '50+']

const panelClass =
  'rounded-xl border border-slate-200 bg-white shadow-[0_18px_46px_-34px_rgba(15,23,42,0.48)] transition-all duration-500 ease-out dark:border-slate-800 dark:bg-slate-900/95'
const controlClass =
  'h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none transition-all duration-300 ease-out focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-950'

const countryPalettes: Record<string, string[]> = {
  US: ['#b91c1c', '#ffffff', '#1d4ed8'],
  IN: ['#f97316', '#ffffff', '#16a34a'],
  GB: ['#1d4ed8', '#ffffff', '#dc2626'],
  CA: ['#dc2626', '#ffffff', '#dc2626'],
  AU: ['#1e3a8a', '#ffffff', '#ef4444'],
}

const getAgeBucket = (age: number): Exclude<AgeFilter, '18 - 60+'> => {
  if (age <= 25) return '18-25'
  if (age <= 35) return '26-35'
  if (age <= 50) return '36-50'
  return '50+'
}

const matchesAgeFilter = (age: number, filter: AgeFilter) => {
  if (filter === '18 - 60+') return true
  return getAgeBucket(age) === filter
}

const makeBarData = (users: UserRecord[], key: 'country' | 'age'): BarDatum[] => {
  if (key === 'age') {
    const buckets: BarDatum[] = [
      { label: '18-25', value: 0 },
      { label: '26-35', value: 0 },
      { label: '36-50', value: 0 },
      { label: '50+', value: 0 },
    ]

    users.forEach((user) => {
      const bucket = getAgeBucket(user.age)
      const target = buckets.find((item) => item.label === bucket)
      if (target) target.value += 1
    })

    return buckets
  }

  const countries = users.reduce<Map<string, number>>((countryMap, user) => {
    countryMap.set(user.country, (countryMap.get(user.country) ?? 0) + 1)
    return countryMap
  }, new Map())

  return Array.from(countries.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
}

const getPagerItems = (currentPage: number, totalPages: number) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index + 1)

  const pages = new Set([1, currentPage, currentPage + 1, totalPages].filter((page) => page >= 1 && page <= totalPages))
  return Array.from(pages).sort((a, b) => a - b)
}

const CountryMark = ({ code }: { code: string }) => {
  const palette = countryPalettes[code] ?? ['#64748b', '#f8fafc', '#64748b']

  return (
    <span className="relative inline-flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] border border-slate-200 shadow-sm dark:border-slate-700">
      <span className="absolute inset-x-0 top-0 h-1/3" style={{ backgroundColor: palette[0] }} />
      <span className="absolute inset-x-0 top-1/3 h-1/3" style={{ backgroundColor: palette[1] }} />
      <span className="absolute inset-x-0 bottom-0 h-1/3" style={{ backgroundColor: palette[2] }} />
    </span>
  )
}

const FilterSelect = ({
  label,
  value,
  children,
  onChange,
}: {
  label: string
  value: string
  children: ReactNode
  onChange: (value: string) => void
}) => (
  <label className="min-w-0 flex-1">
    <span className="mb-2 block text-sm font-bold text-slate-900 dark:text-slate-100">{label}</span>
    <span className="relative block">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${controlClass} w-full cursor-pointer appearance-none pr-10`}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" />
    </span>
  </label>
)

const StatCard = ({
  label,
  value,
  note,
  icon,
  iconClass,
  noteClass = 'text-emerald-500',
}: {
  label: string
  value: string
  note: string
  icon: ReactNode
  iconClass: string
  noteClass?: string
}) => (
  <article className={`${panelClass} group cursor-pointer p-5 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_26px_60px_-34px_rgba(79,70,229,0.62)] dark:hover:border-indigo-800`}>
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{label}</p>
        <p className="mt-2 text-3xl font-bold leading-none text-slate-950 dark:text-white">{value}</p>
        <p className={`mt-3 text-xs font-semibold ${noteClass}`}>
          {note} <span className="font-medium text-slate-500 dark:text-slate-400">vs last 30 days</span>
        </p>
      </div>
      <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-transform duration-500 ease-out group-hover:scale-105 ${iconClass}`}>{icon}</div>
    </div>
  </article>
)

const MetricsGrid = ({ users }: { users: UserRecord[] }) => {
  const totalUsers = users.length
  const averageAge = users.length
    ? users.reduce((sum, user) => sum + user.age, 0) / users.length
    : 0
  const maleCount = users.filter((user) => user.gender === 'Male').length
  const malePercent = users.length ? Math.round((maleCount / users.length) * 100) : 0
  const femalePercent = users.length ? 100 - malePercent : 0
  const companyCount = new Set(users.map((user) => user.company)).size

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Users"
        value={numberFormatter.format(totalUsers)}
        note="+ 12.5%"
        icon={<Users className="h-7 w-7" />}
        iconClass="bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"
      />
      <StatCard
        label="Average Age"
        value={averageAge.toFixed(1)}
        note="- 1.3%"
        noteClass="text-rose-500"
        icon={<UserRound className="h-7 w-7" />}
        iconClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300"
      />
      <StatCard
        label="Male / Female"
        value={`${malePercent}% / ${femalePercent}%`}
        note="+ 3% / - 3%"
        icon={<ChartPie className="h-7 w-7" />}
        iconClass="bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300"
      />
      <StatCard
        label="Companies"
        value={numberFormatter.format(companyCount)}
        note="+ 8.4%"
        icon={<Building2 className="h-7 w-7" />}
        iconClass="bg-orange-100 text-orange-500 dark:bg-orange-950 dark:text-orange-300"
      />
    </section>
  )
}

const FilterBar = ({
  gender,
  ageRange,
  country,
  countryOptions,
  onGenderChange,
  onAgeRangeChange,
  onCountryChange,
  onClear,
}: {
  gender: GenderFilter
  ageRange: AgeFilter
  country: string
  countryOptions: string[]
  onGenderChange: (value: GenderFilter) => void
  onAgeRangeChange: (value: AgeFilter) => void
  onCountryChange: (value: string) => void
  onClear: () => void
}) => (
  <section className={`${panelClass} p-5`}>
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
      <FilterSelect label="Gender" value={gender} onChange={(value) => onGenderChange(value as GenderFilter)}>
        <option>All</option>
        <option>Male</option>
        <option>Female</option>
      </FilterSelect>
      <FilterSelect label="Age Range" value={ageRange} onChange={(value) => onAgeRangeChange(value as AgeFilter)}>
        {ageFilters.map((filter) => (
          <option key={filter}>{filter}</option>
        ))}
      </FilterSelect>
      <FilterSelect label="Country" value={country} onChange={onCountryChange}>
        <option>All</option>
        {countryOptions.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </FilterSelect>
      <button
        type="button"
        onClick={onClear}
        className="h-11 cursor-pointer rounded-lg border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-md dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
      >
        <span className="inline-flex items-center gap-2">
          <RotateCcw className="h-4 w-4" />
          Clear Filters
        </span>
      </button>
    </div>
  </section>
)

const PanelHeader = ({ title, action }: { title: string; action?: ReactNode }) => (
  <div className="mb-5 flex items-center justify-between gap-3">
    <h2 className="text-base font-bold text-slate-950 dark:text-white">{title}</h2>
    {action ?? (
      <button
        type="button"
        className="cursor-pointer rounded-md p-1.5 text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        aria-label={`${title} options`}
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>
    )}
  </div>
)

const GenderDistribution = ({ users }: { users: UserRecord[] }) => {
  const total = users.length
  const maleCount = users.filter((user) => user.gender === 'Male').length
  const malePercent = total ? Math.round((maleCount / total) * 100) : 0
  const femalePercent = total ? 100 - malePercent : 0
  const chartData = [
    { label: 'Male', value: maleCount, percent: malePercent, color: '#6D5DFB' },
    { label: 'Female', value: total - maleCount, percent: femalePercent, color: '#F35A99' },
  ]

  return (
    <article className={`${panelClass} p-5 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_26px_60px_-36px_rgba(79,70,229,0.52)] dark:hover:border-indigo-800`}>
      <PanelHeader title="Gender Distribution" />
      <div className="grid items-center gap-6 sm:grid-cols-[minmax(170px,220px)_1fr]">
        <div className="relative mx-auto h-48 w-48 cursor-pointer">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius="54%"
                outerRadius="88%"
                paddingAngle={1}
                stroke="none"
                isAnimationActive
              >
                {chartData.map((item) => (
                  <Cell key={item.label} fill={item.color} />
                ))}
              </Pie>
              <Tooltip
                cursor={{ fill: 'transparent' }}
                offset={28}
                wrapperStyle={{ zIndex: 30, pointerEvents: 'none' }}
                formatter={(value, name) => [numberFormatter.format(Number(value)), name]}
                contentStyle={{
                  borderRadius: 8,
                  border: '1px solid rgb(226 232 240)',
                  boxShadow: '0 14px 30px -24px rgba(15, 23, 42, 0.65)',
                }}
              />
            </RechartsPieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-[30%] z-10 flex flex-col items-center justify-center rounded-full bg-white text-center shadow-inner dark:bg-slate-900">
            <span className="text-2xl font-bold text-slate-950 dark:text-white">{numberFormatter.format(total)}</span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total</span>
          </div>
        </div>
        <div className="space-y-5">
          {chartData.map((item) => (
            <div key={item.label} className="flex cursor-pointer items-center justify-between gap-4 text-sm">
              <span className="inline-flex items-center gap-3 font-semibold text-slate-700 dark:text-slate-200">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
              <span className="font-bold text-slate-950 dark:text-white">{item.percent}%</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}

const BarChartPanel = ({
  title,
  data,
  gradientFrom,
  gradientTo,
  action,
}: {
  title: string
  data: BarDatum[]
  gradientFrom: string
  gradientTo: string
  action?: ReactNode
}) => {
  const maxValue = Math.max(...data.map((item) => item.value), 1)
  const topValue = Math.max(10, Math.ceil(maxValue / 10) * 10)
  const gradientId = `${title.toLowerCase().replace(/\s+/g, '-')}-gradient`

  return (
    <article className={`${panelClass} p-5 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_26px_60px_-36px_rgba(79,70,229,0.52)] dark:hover:border-indigo-800`}>
      <PanelHeader title={title} action={action} />
      <div className="h-56 cursor-pointer">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={data} margin={{ top: 6, right: 6, left: -18, bottom: 4 }} barCategoryGap="28%">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor={gradientFrom} />
                <stop offset="100%" stopColor={gradientTo} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              interval={0}
              tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              domain={[0, topValue]}
              tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(99, 102, 241, 0.08)', radius: 8 }}
              offset={18}
              wrapperStyle={{ zIndex: 20, pointerEvents: 'none' }}
              formatter={(value) => [numberFormatter.format(Number(value)), 'Users']}
              contentStyle={{
                borderRadius: 8,
                border: '1px solid rgb(226 232 240)',
                boxShadow: '0 14px 30px -24px rgba(15, 23, 42, 0.65)',
              }}
            />
            <Bar
              dataKey="value"
              fill={`url(#${gradientId})`}
              radius={[6, 6, 0, 0]}
              maxBarSize={42}
              isAnimationActive
            />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}

const AnalyticsTable = ({
  users,
  searchTerm,
  sortBy,
  pageSize,
  currentPage,
  restoredUserId,
  onSearchTermChange,
  onSortByChange,
  onPageSizeChange,
  onPageChange,
}: {
  users: UserRecord[]
  searchTerm: string
  sortBy: SortBy
  pageSize: number
  currentPage: number
  restoredUserId?: number | null
  onSearchTermChange: (value: string) => void
  onSortByChange: (value: SortBy) => void
  onPageSizeChange: (value: number) => void
  onPageChange: (value: number) => void
}) => {
  const totalPages = Math.max(1, Math.ceil(users.length / pageSize))
  const start = (currentPage - 1) * pageSize
  const pageUsers = users.slice(start, start + pageSize)
  const firstVisible = users.length ? start + 1 : 0
  const lastVisible = Math.min(start + pageSize, users.length)
  const pages = getPagerItems(currentPage, totalPages)

  return (
    <section className={`${panelClass} overflow-hidden`}>
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-white">Users</h2>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            Showing {firstVisible} to {lastVisible} of {numberFormatter.format(users.length)} users
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              value={searchTerm}
              onChange={(event) => onSearchTermChange(event.target.value)}
              placeholder="Search users..."
              className={`${controlClass} w-full pl-10`}
            />
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold text-slate-500 dark:text-slate-400">
            Sort by
            <span className="relative">
              <select
                value={sortBy}
                onChange={(event) => onSortByChange(event.target.value as SortBy)}
                className={`${controlClass} w-40 cursor-pointer appearance-none pr-10`}
              >
                <option>Name</option>
                <option>Age</option>
                <option>Country</option>
                <option>Joined On</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" />
            </span>
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[960px] w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold text-slate-500 dark:bg-slate-950/70 dark:text-slate-400">
            <tr>
              <th className="px-5 py-4">User</th>
              <th className="px-5 py-4">Age</th>
              <th className="px-5 py-4">Gender</th>
              <th className="px-5 py-4">Country</th>
              <th className="px-5 py-4">Company</th>
              <th className="px-5 py-4">Joined On</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageUsers.map((user) => (
              <tr
                key={user.id}
                className={`border-t border-slate-100 transition-all duration-300 ease-out hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-800/55 ${
                  user.id === restoredUserId
                    ? 'animate-[restorePulse_1.6s_cubic-bezier(0.22,1,0.36,1)] bg-indigo-50/70 shadow-[inset_4px_0_0_rgba(79,70,229,0.72),0_18px_34px_-28px_rgba(79,70,229,0.82)] dark:bg-indigo-950/30'
                    : 'animate-[fadeIn_.34s_ease-out]'
                }`}
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <img src={user.image} alt={user.name} className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-slate-800" />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900 dark:text-slate-100">{user.name}</p>
                      <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 font-semibold text-slate-700 dark:text-slate-300">{user.age}</td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                      user.gender === 'Female'
                        ? 'bg-pink-50 text-pink-600 dark:bg-pink-950/55 dark:text-pink-300'
                        : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/55 dark:text-indigo-300'
                    }`}
                  >
                    {user.gender}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-3 font-semibold text-slate-700 dark:text-slate-300">
                    <CountryMark code={user.countryCode} />
                    {user.country}
                  </span>
                </td>
                <td className="px-5 py-4 font-semibold text-slate-700 dark:text-slate-300">{user.company}</td>
                <td className="px-5 py-4 font-semibold text-slate-700 dark:text-slate-300">{user.joined}</td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    className="cursor-pointer rounded-md p-2 text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    aria-label={`Open actions for ${user.name}`}
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
            {pageUsers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-4 border-t border-slate-100 p-5 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pages.map((page, index) => (
            <span key={page} className="inline-flex items-center gap-2">
              {index > 0 && page - pages[index - 1] > 1 && <span className="px-1 text-slate-400">...</span>}
              <button
                type="button"
                onClick={() => onPageChange(page)}
                className={`h-9 min-w-9 cursor-pointer rounded-md px-3 text-sm font-bold transition-all duration-150 ${
                  page === currentPage
                    ? 'bg-indigo-600 text-white shadow-[0_12px_24px_-16px_rgba(79,70,229,0.9)]'
                    : 'border border-slate-200 text-slate-700 hover:-translate-y-0.5 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {page}
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <label className="relative mx-auto w-32 lg:mx-0">
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className={`${controlClass} w-full cursor-pointer appearance-none pr-8`}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option} / page
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" />
        </label>
      </div>
    </section>
  )
}

const LoadingPanel = () => (
  <section className={`${panelClass} p-8 text-sm font-semibold text-slate-500 dark:text-slate-400`}>
    Loading analytics...
  </section>
)

const ErrorPanel = () => (
  <section className={`${panelClass} p-8 text-sm font-semibold text-rose-500`}>
    Users yuklenmedi. Bir az sonra yeniden yoxlayin.
  </section>
)

const UserAnalyticsPage = ({ users, isLoading, isError, restoredUserId }: UserAnalyticsPageProps) => {
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('All')
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('18 - 60+')
  const [countryFilter, setCountryFilter] = useState('All')
  const [tableSearchTerm, setTableSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('Name')
  const [pageSize, setPageSize] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)

  const countryOptions = useMemo(
    () => Array.from(new Set(users.map((user) => user.country))).sort((a, b) => a.localeCompare(b)),
    [users],
  )

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const matchesGender = genderFilter === 'All' || user.gender === genderFilter
        const matchesAge = matchesAgeFilter(user.age, ageFilter)
        const matchesCountry = countryFilter === 'All' || user.country === countryFilter
        return matchesGender && matchesAge && matchesCountry
      }),
    [users, genderFilter, ageFilter, countryFilter],
  )

  const tableUsers = useMemo(() => {
    const term = tableSearchTerm.trim().toLowerCase()
    const searchedUsers = filteredUsers.filter((user) => {
      if (!term) return true
      return (
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.company.toLowerCase().includes(term) ||
        user.country.toLowerCase().includes(term)
      )
    })

    return [...searchedUsers].sort((a, b) => {
      if (sortBy === 'Age') return a.age - b.age
      if (sortBy === 'Country') return a.country.localeCompare(b.country)
      if (sortBy === 'Joined On') return new Date(b.joined).getTime() - new Date(a.joined).getTime()
      return a.name.localeCompare(b.name)
    })
  }, [filteredUsers, tableSearchTerm, sortBy])

  const countryData = useMemo(() => makeBarData(filteredUsers, 'country'), [filteredUsers])
  const ageData = useMemo(() => makeBarData(filteredUsers, 'age'), [filteredUsers])
  const totalPages = Math.max(1, Math.ceil(tableUsers.length / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const clearFilters = () => {
    setGenderFilter('All')
    setAgeFilter('18 - 60+')
    setCountryFilter('All')
    setCurrentPage(1)
    toast.info('Filters cleared.')
  }

  return (
    <div className="mx-auto max-w-[1320px] space-y-5 px-4 py-6 md:px-6 lg:px-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-slate-950 dark:text-white md:text-3xl">User Analytics</h1>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            Comprehensive insights about your users
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
          >
            <CalendarDays className="h-4 w-4" />
            May 1 - May 31, 2024
            <ChevronDown className="h-4 w-4 text-slate-500" />
          </button>
          <button
            type="button"
            onClick={() => toast.success('Analytics report exported.')}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </header>

      {isLoading && <LoadingPanel />}
      {isError && <ErrorPanel />}

      {!isLoading && !isError && (
        <>
          <MetricsGrid users={filteredUsers} />

          <FilterBar
            gender={genderFilter}
            ageRange={ageFilter}
            country={countryFilter}
            countryOptions={countryOptions}
            onGenderChange={(value) => {
              setGenderFilter(value)
              setCurrentPage(1)
            }}
            onAgeRangeChange={(value) => {
              setAgeFilter(value)
              setCurrentPage(1)
            }}
            onCountryChange={(value) => {
              setCountryFilter(value)
              setCurrentPage(1)
            }}
            onClear={clearFilters}
          />

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.08fr_1.08fr]">
            <GenderDistribution users={filteredUsers} />
            <BarChartPanel
              title="Users by Country"
              data={countryData}
              gradientFrom="#4F46E5"
              gradientTo="#8B5CF6"
              action={
                <button
                  type="button"
                  className="cursor-pointer rounded-md border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  View All
                </button>
              }
            />
            <BarChartPanel
              title="Age Distribution"
              data={ageData}
              gradientFrom="#059669"
              gradientTo="#2DD4BF"
            />
          </section>

          <AnalyticsTable
            users={tableUsers}
            searchTerm={tableSearchTerm}
            sortBy={sortBy}
            pageSize={pageSize}
            currentPage={safeCurrentPage}
            restoredUserId={restoredUserId}
            onSearchTermChange={(value) => {
              setTableSearchTerm(value)
              setCurrentPage(1)
            }}
            onSortByChange={(value) => {
              setSortBy(value)
              setCurrentPage(1)
            }}
            onPageSizeChange={(value) => {
              setPageSize(value)
              setCurrentPage(1)
            }}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  )
}

export default UserAnalyticsPage
