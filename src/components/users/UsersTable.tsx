import type { UserRecord, UserRole, UserStatus } from '../../types'
import { useMemo, useState } from 'react'

interface UsersTableProps {
  users: UserRecord[]
  searchTerm: string
  roleFilter: UserRole | 'All Roles'
  statusFilter: UserStatus | 'All Status'
  onSearchTermChange: (value: string) => void
  onRoleFilterChange: (value: UserRole | 'All Roles') => void
  onStatusFilterChange: (value: UserStatus | 'All Status') => void
  onEditUser: (user: UserRecord) => void
  onDeleteUser: (id: number) => void
}

const PAGE_SIZE = 5

const UsersTable = ({
  users,
  searchTerm,
  roleFilter,
  statusFilter,
  onSearchTermChange,
  onRoleFilterChange,
  onStatusFilterChange,
  onEditUser,
  onDeleteUser,
}: UsersTableProps) => {
  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const pageUsers = useMemo(() => {
    const start = (safeCurrentPage - 1) * PAGE_SIZE
    return users.slice(start, start + PAGE_SIZE)
  }, [users, safeCurrentPage])

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_18px_46px_-34px_rgba(15,23,42,0.48)] transition-all duration-500 ease-out hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_26px_60px_-34px_rgba(79,70,229,0.58)] dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-indigo-800">
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={searchTerm}
          onChange={(event) => {
            onSearchTermChange(event.target.value)
            setCurrentPage(1)
          }}
          placeholder="Search by name or email..."
          className="min-w-[220px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-all duration-200 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:shadow-[0_0_0_2px_rgba(99,102,241,0.18),0_10px_24px_-12px_rgba(79,70,229,0.55)] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <select
          value={roleFilter}
          onChange={(event) => {
            onRoleFilterChange(event.target.value as UserRole | 'All Roles')
            setCurrentPage(1)
          }}
          className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option>All Roles</option>
          <option>Admin</option>
          <option>Editor</option>
          <option>Viewer</option>
        </select>
        <select
          value={statusFilter}
          onChange={(event) => {
            onStatusFilterChange(event.target.value as UserStatus | 'All Status')
            setCurrentPage(1)
          }}
          className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option>All Status</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <button
          type="button"
          className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm dark:border-slate-700 dark:text-slate-300"
        >
          ⌯ Filters
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-2 py-3">User</th>
              <th className="px-2 py-3">Email</th>
              <th className="px-2 py-3">Role</th>
              <th className="px-2 py-3">Status</th>
              <th className="px-2 py-3">Joined</th>
              <th className="px-2 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageUsers.map((user) => (
              <tr key={user.id} className="border-t border-slate-100 transition-all duration-300 ease-out hover:bg-slate-50/80 hover:shadow-[inset_3px_0_0_rgba(79,70,229,0.72)] dark:border-slate-800 dark:hover:bg-slate-800/60">
                <td className="px-2 py-3">
                  <div className="flex items-center gap-3">
                    <img src={user.image} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
                    <span className="font-medium text-slate-800 dark:text-slate-100">{user.name}</span>
                  </div>
                </td>
                <td className="px-2 py-3 text-slate-600 dark:text-slate-300">{user.email}</td>
                <td className="px-2 py-3">
                  <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">{user.role}</span>
                </td>
                <td className="px-2 py-3">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      user.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {user.status}
                  </span>
                </td>
                <td className="px-2 py-3 text-slate-600 dark:text-slate-300">{user.joined}</td>
                <td className="px-2 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onEditUser(user)}
                      className="cursor-pointer rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-500 transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-100"
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteUser(user.id)}
                      className="cursor-pointer rounded-md border border-rose-200 px-2 py-1 text-xs text-rose-500 transition-all duration-150 hover:-translate-y-0.5 hover:bg-rose-50"
                    >
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <div className="dark:text-slate-400">
          Showing {(safeCurrentPage - 1) * PAGE_SIZE + (users.length > 0 ? 1 : 0)} to{' '}
          {Math.min(safeCurrentPage * PAGE_SIZE, users.length)} of {users.length} results
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(1, Math.min(prev, totalPages) - 1))}
            className="cursor-pointer rounded-md border border-slate-200 px-2 py-1 transition-colors duration-150 hover:bg-slate-100"
          >
            ‹
          </button>
          {Array.from({ length: Math.min(totalPages, 4) }, (_, index) => index + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={`cursor-pointer rounded-md px-2.5 py-1 transition-all duration-150 ${
                page === safeCurrentPage ? 'bg-indigo-600 text-white' : 'border border-slate-200'
              }`}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, Math.min(prev, totalPages) + 1))}
            className="cursor-pointer rounded-md border border-slate-200 px-2 py-1 transition-colors duration-150 hover:bg-slate-100"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  )
}

export default UsersTable
