import type { UserRecord } from '../../types'
import { Bell, Moon, Sun } from 'lucide-react'

interface TopBarProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  results: UserRecord[]
  isDarkMode: boolean
  onToggleDarkMode: () => void
}

const TopBar = ({ searchTerm, onSearchChange, results, isDarkMode, onToggleDarkMode }: TopBarProps) => {
  const showDropdown = searchTerm.trim().length > 0

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="relative ml-auto w-full max-w-md">
        <input
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search users..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 pr-10 text-sm text-slate-800 outline-none transition-all duration-200 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:shadow-[0_0_0_2px_rgba(99,102,241,0.18),0_10px_24px_-12px_rgba(79,70,229,0.55)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-indigo-900"
        />
        <span className="pointer-events-none absolute right-3 top-2.5 text-slate-400">⌕</span>

        {showDropdown && (
          <div className="absolute top-12 z-20 w-full rounded-xl border border-slate-200 bg-white shadow-lg animate-[fadeIn_.18s_ease-out] dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <span>Users ({results.length})</span>
              <span className="cursor-pointer hover:text-slate-700 dark:hover:text-slate-200">View all results</span>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {results.length > 0 ? (
                results.map((user) => (
                  <div
                    key={user.id}
                    className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <img src={user.image} alt={user.name} className="h-9 w-9 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="px-3 py-4 text-sm text-slate-500 dark:text-slate-400">No users found.</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-[0_16px_34px_-24px_rgba(79,70,229,0.72)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-800 dark:hover:text-indigo-300"
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button
          type="button"
          className="relative flex h-10 w-10 cursor-pointer items-center justify-center overflow-visible rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-[0_16px_34px_-24px_rgba(79,70,229,0.72)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-800 dark:hover:text-indigo-300"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white dark:ring-slate-900">
            5
          </span>
        </button>
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-[0_16px_34px_-24px_rgba(79,70,229,0.9)]"
        >
          + Add User
        </button>
      </div>
    </div>
  )
}

export default TopBar
