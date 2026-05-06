import { useState, type ReactElement } from 'react'
import {
  BarChart3,
  Building2,
  FileText,
  Home,
  LineChart,
  LogOut,
  Settings,
  Users,
  UsersRound,
  X,
} from 'lucide-react'

interface NavItem {
  label: string
  icon: ReactElement
}

const navItems: NavItem[] = [
  { label: 'Overview', icon: <Home className="h-5 w-5" /> },
  { label: 'Users', icon: <Users className="h-5 w-5" /> },
  { label: 'Analytics', icon: <BarChart3 className="h-5 w-5" /> },
  { label: 'Companies', icon: <Building2 className="h-5 w-5" /> },
  { label: 'Reports', icon: <FileText className="h-5 w-5" /> },
  { label: 'Settings', icon: <Settings className="h-5 w-5" /> },
]

interface SidebarProps {
  mobileOpen: boolean
  onClose: () => void
  activeItem?: string
  onNavigate?: (item: string) => void
  onUpgrade?: () => void
}

const Sidebar = ({ mobileOpen, onClose, activeItem = 'Users', onNavigate, onUpgrade }: SidebarProps) => {
  const [temporarilyHiddenOn, setTemporarilyHiddenOn] = useState<string | null>(null)
  const [upgradeLeaving, setUpgradeLeaving] = useState(false)
  const [upgradeCompleted, setUpgradeCompleted] = useState(false)
  const showUpgrade = !upgradeCompleted && temporarilyHiddenOn !== activeItem

  const dismissUpgrade = (isPermanent = false) => {
    setUpgradeLeaving(true)
    if (isPermanent) {
      setUpgradeCompleted(true)
      onUpgrade?.()
    }

    window.setTimeout(() => {
      if (!isPermanent) {
        setTemporarilyHiddenOn(activeItem)
      }
      setUpgradeLeaving(false)
    }, 360)
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-950 lg:sticky lg:top-0 lg:h-screen ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div className="px-6 pb-8 pt-7">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_12px_28px_-14px_rgba(79,70,229,0.95)]">
            <UsersRound className="h-5 w-5" />
          </div>
          <div className="text-xl leading-none font-bold text-slate-900 dark:text-slate-100">UserAnalytics</div>
        </div>
      </div>

      <nav className="flex-1 px-3">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = item.label === activeItem

            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.(item.label)
                    onClose()
                  }}
                  className={`relative flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600 shadow-[0_14px_30px_-24px_rgba(79,70,229,0.8)] dark:bg-indigo-950/45 dark:text-indigo-300'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {showUpgrade && (
        <div
          className={`group relative mx-5 mb-8 cursor-pointer overflow-hidden rounded-lg border border-slate-100 bg-gradient-to-b from-white to-indigo-50/70 px-5 py-6 text-center shadow-[0_18px_48px_-34px_rgba(15,23,42,0.55)] transition-all duration-500 ease-out hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_30px_70px_-38px_rgba(79,70,229,0.72)] dark:border-slate-800 dark:from-slate-900 dark:to-indigo-950/25 dark:hover:border-indigo-800 ${
            upgradeLeaving
              ? 'pointer-events-none translate-y-3 scale-95 opacity-0 blur-sm'
              : 'translate-y-0 scale-100 opacity-100 blur-0'
          }`}
        >
          <button
            type="button"
            onClick={() => dismissUpgrade(false)}
            className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-500 opacity-0 shadow-sm backdrop-blur transition-all duration-300 ease-out hover:rotate-90 hover:border-rose-200 hover:text-rose-500 group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-950/90 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:text-rose-300"
            aria-label="Hide upgrade card"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 transition-transform duration-500 ease-out group-hover:scale-105 dark:bg-indigo-950 dark:text-indigo-300">
            <LineChart className="h-8 w-8" />
          </div>
          <p className="text-sm font-bold text-slate-900 transition-colors duration-500 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-300">
            Upgrade to Pro
          </p>
          <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Unlock advanced analytics and export reports in one click.
          </p>
          <button
            type="button"
            onClick={() => dismissUpgrade(true)}
            className="mt-5 w-full cursor-pointer rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-[0_12px_24px_-16px_rgba(79,70,229,0.9)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-[0_18px_36px_-22px_rgba(79,70,229,0.95)]"
          >
            Upgrade Now
          </button>
        </div>
      )}

      <div className="px-5 pb-6">
        <button
          type="button"
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
