import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { Bell, ChevronDown, Menu, Moon, Sun } from 'lucide-react'
import { deleteUser, fetchUsers, updateUser } from './api/users'
import UserAnalyticsPage from './components/analytics/UserAnalyticsPage'
import Sidebar from './components/layout/Sidebar'
import EditUserDrawer from './components/users/EditUserDrawer'
import StatsCards from './components/users/StatsCards'
import TopBar from './components/users/TopBar'
import UsersTable from './components/users/UsersTable'
import { filterUsers } from './lib/user-search'
import { themeStore } from './store/themeStore'
import type { UserRecord, UserRole, UserStatus } from './types'

type DashboardView = 'Overview' | 'Users' | 'Analytics'

const AppHeader = ({
  isDarkMode,
  onOpenSidebar,
  onToggleDarkMode,
}: {
  isDarkMode: boolean
  onOpenSidebar: () => void
  onToggleDarkMode: () => void
}) => (
  <header className="sticky top-0 z-20 flex h-16 items-center border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950/90 md:px-6">
    <button
      type="button"
      onClick={onOpenSidebar}
      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white lg:hidden"
      aria-label="Open navigation"
    >
      <Menu className="h-5 w-5" />
    </button>

    <div className="ml-auto flex items-center gap-3">
      <button
        type="button"
        onClick={onToggleDarkMode}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-indigo-300"
        aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>
      <button
        type="button"
        className="relative flex h-10 w-10 cursor-pointer items-center justify-center overflow-visible rounded-lg text-slate-700 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-indigo-300"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white dark:ring-slate-950">
          3
        </span>
      </button>
      <button
        type="button"
        className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-slate-100 dark:hover:bg-slate-900"
      >
        <img
          src="https://i.pravatar.cc/80?img=12"
          alt="Daniel James"
          className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-slate-800"
        />
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block truncate text-sm font-bold leading-4 text-slate-900 dark:text-slate-100">Daniel James</span>
          <span className="block truncate text-xs font-medium text-slate-500 dark:text-slate-400">Admin</span>
        </span>
        <ChevronDown className="hidden h-4 w-4 text-slate-500 sm:block" />
      </button>
    </div>
  </header>
)

const App = () => {
  const queryClient = useQueryClient()
  const isDarkMode = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeView, setActiveView] = useState<DashboardView>('Users')
  const [topSearchTerm, setTopSearchTerm] = useState('')
  const [tableSearchTerm, setTableSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<UserRole | 'All Roles'>('All Roles')
  const [statusFilter, setStatusFilter] = useState<UserStatus | 'All Status'>('All Status')
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null)
  const [restoredUserId, setRestoredUserId] = useState<number | null>(null)
  const [restoredNoticeIds, setRestoredNoticeIds] = useState<number[]>([])
  const [hiddenUserIds, setHiddenUserIds] = useState<number[]>([])

  const { data: users = [], isLoading, isError } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  })

  const dashboardUsers = useMemo(
    () => users.filter((user) => !hiddenUserIds.includes(user.id)),
    [users, hiddenUserIds],
  )

  const searchedUsers = useMemo(
    () =>
      filterUsers(dashboardUsers, {
        searchTerm: topSearchTerm,
        role: 'All Roles',
        status: 'All Status',
      }),
    [dashboardUsers, topSearchTerm],
  )

  const filteredUsers = useMemo(
    () =>
      filterUsers(dashboardUsers, {
        searchTerm: tableSearchTerm,
        role: roleFilter,
        status: statusFilter,
      }),
    [dashboardUsers, tableSearchTerm, roleFilter, statusFilter],
  )

  const activeUsersCount = useMemo(
    () => dashboardUsers.filter((user) => user.status === 'Active').length,
    [dashboardUsers],
  )
  const newUsersCount = useMemo(() => Math.floor(dashboardUsers.length * 0.14), [dashboardUsers])

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: (_data, deletedUserId) => {
      setHiddenUserIds((prev) => (prev.includes(deletedUserId) ? prev : [...prev, deletedUserId]))
      setRestoredUserId(deletedUserId)
      toast.success('User silindi.')
    },
    onError: () => toast.error('User silinende xeta oldu.'),
  })

  const updateMutation = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      toast.success('User yenilendi.')
      setSelectedUser(null)
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => toast.error('User yenilenende xeta oldu.'),
  })

  useEffect(() => {
    themeStore.syncWithDom()
  }, [])

  const handleNavigate = (item: string) => {
    if (item === 'Analytics') {
      setActiveView('Analytics')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      if (restoredUserId && !restoredNoticeIds.includes(restoredUserId)) {
        toast.info('Silinen user Analytics-de yeniden gorundu.')
        setRestoredNoticeIds((prev) => [...prev, restoredUserId])
      }
      return
    }

    if (item === 'Overview') {
      setActiveView('Overview')
      return
    }

    if (item === 'Users') {
      setActiveView('Users')
      return
    }

    toast.info(`${item} bolmesi hele hazir deyil.`)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar
          mobileOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeItem={activeView}
          onNavigate={handleNavigate}
          onUpgrade={() => toast.success('Premium-a kecid edildi. Premium xususiyyetlerden istifade ede bilersiniz!')}
        />
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar overlay"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-slate-950/30 backdrop-blur-[1px] transition-opacity duration-200 lg:hidden"
          />
        )}

        <main className="min-w-0 flex-1 bg-slate-50/80 transition-colors duration-300 dark:bg-slate-950">
          {activeView !== 'Users' && (
            <AppHeader
              isDarkMode={isDarkMode}
              onOpenSidebar={() => setSidebarOpen(true)}
              onToggleDarkMode={themeStore.toggle}
            />
          )}
          {activeView === 'Users' ? (
            <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="mt-1 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900 lg:hidden"
                >
                  Menu
                </button>
                <div>
                  <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Users</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Manage and monitor your users</p>
                </div>
              </div>

              <TopBar
                searchTerm={topSearchTerm}
                onSearchChange={setTopSearchTerm}
                results={searchedUsers}
                isDarkMode={isDarkMode}
                onToggleDarkMode={themeStore.toggle}
              />

                <StatsCards
                totalUsers={dashboardUsers.length}
                activeUsers={activeUsersCount}
                newUsers={newUsersCount}
                inactiveUsers={dashboardUsers.length - activeUsersCount}
              />

              {isLoading && (
                <p className="rounded-xl bg-white p-5 text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  Loading users...
                </p>
              )}
              {isError && (
                <p className="rounded-xl bg-white p-5 text-sm text-rose-500 dark:bg-slate-900">
                  Users yuklenmedi.
                </p>
              )}

              {!isLoading && !isError && (
                <UsersTable
                  users={filteredUsers}
                  searchTerm={tableSearchTerm}
                  roleFilter={roleFilter}
                  statusFilter={statusFilter}
                  onSearchTermChange={setTableSearchTerm}
                  onRoleFilterChange={setRoleFilter}
                  onStatusFilterChange={setStatusFilter}
                  onEditUser={setSelectedUser}
                  onDeleteUser={(id) => deleteMutation.mutate(id)}
                />
              )}
            </div>
          ) : activeView === 'Analytics' ? (
            <UserAnalyticsPage
              users={users}
              isLoading={isLoading}
              isError={isError}
              restoredUserId={restoredUserId}
            />
          ) : (
            <div className="mx-auto max-w-[1320px] space-y-4 px-4 py-6 md:px-6 lg:px-8">
              <h1 className="text-2xl font-bold tracking-normal text-slate-950 dark:text-white md:text-3xl">
                Overview
              </h1>
              <section className="rounded-xl border border-slate-200 bg-white p-8 text-sm font-semibold text-slate-500 shadow-[0_18px_46px_-34px_rgba(15,23,42,0.48)] transition-all duration-500 ease-out dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-400">
                Overview bolmesi hele hazir deyil.
              </section>
            </div>
          )}
        </main>

        <EditUserDrawer
          user={selectedUser}
          isSaving={updateMutation.isPending}
          onClose={() => setSelectedUser(null)}
          onSave={(payload) => updateMutation.mutate(payload)}
        />
      </div>
    </div>
  )
}

export default App
