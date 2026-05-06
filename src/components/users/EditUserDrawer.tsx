import { useState } from 'react'
import type { UserRecord, UserRole, UserStatus } from '../../types'

interface EditUserDrawerProps {
  user: UserRecord | null
  isSaving: boolean
  onClose: () => void
  onSave: (payload: {
    id: number
    name: string
    email: string
    role: UserRole
    status: UserStatus
  }) => void
}

interface EditUserDrawerContentProps extends Omit<EditUserDrawerProps, 'user'> {
  user: UserRecord
}

const EditUserDrawerContent = ({ user, isSaving, onClose, onSave }: EditUserDrawerContentProps) => {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [role, setRole] = useState<UserRole>(user.role)
  const [status, setStatus] = useState<UserStatus>(user.status)
  const [joinedDate, setJoinedDate] = useState(user.joined)

  return (
    <aside className="w-full max-w-sm border-l border-slate-200 bg-white p-0 shadow-[0_22px_55px_-18px_rgba(15,23,42,0.45)] animate-[drawerSmoothIn_.34s_cubic-bezier(0.22,1,0.36,1)] dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5 dark:border-slate-800">
        <h2 className="text-[30px] font-semibold text-slate-900 dark:text-slate-100">Edit User</h2>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer text-slate-400 transition-colors duration-150 hover:text-slate-600"
        >
          x
        </button>
      </div>

      <div className="mb-4 mt-5 flex justify-center">
        <img src={user.image} alt={user.name} className="h-20 w-20 rounded-full object-cover" />
      </div>

      <form
        className="space-y-4 px-5 pb-5"
        onSubmit={(event) => {
          event.preventDefault()
          onSave({ id: user.id, name, email, role, status })
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm text-slate-600 dark:text-slate-300">Full Name</span>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-all duration-200 focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-slate-600 dark:text-slate-300">Email</span>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-all duration-200 focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-slate-600 dark:text-slate-300">Role</span>
          <select
            className="w-full cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            value={role}
            onChange={(event) => setRole(event.target.value as UserRole)}
          >
            <option>Admin</option>
            <option>Editor</option>
            <option>Viewer</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-slate-600 dark:text-slate-300">Status</span>
          <select
            className="w-full cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            value={status}
            onChange={(event) => setStatus(event.target.value as UserStatus)}
          >
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-slate-600 dark:text-slate-300">Joined Date</span>
          <div className="relative">
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-9 text-sm transition-all duration-200 focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              value={joinedDate}
              onChange={(event) => setJoinedDate(event.target.value)}
            />
            <span className="pointer-events-none absolute right-3 top-2 text-slate-400">🗓</span>
          </div>
        </label>

        <div className="flex justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </aside>
  )
}

const EditUserDrawer = ({ user, isSaving, onClose, onSave }: EditUserDrawerProps) => {
  if (!user) return null

  return (
    <EditUserDrawerContent
      key={user.id}
      user={user}
      isSaving={isSaving}
      onClose={onClose}
      onSave={onSave}
    />
  )
}

export default EditUserDrawer
