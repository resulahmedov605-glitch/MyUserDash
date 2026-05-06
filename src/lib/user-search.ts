import type { UserRecord, UserRole, UserStatus } from '../types'

export interface UserFilters {
  searchTerm: string
  role: UserRole | 'All Roles'
  status: UserStatus | 'All Status'
}

export const filterUsers = (users: UserRecord[], filters: UserFilters) => {
  const term = filters.searchTerm.trim().toLowerCase()

  return users.filter((user) => {
    const matchesSearch =
      term.length === 0 ||
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term)

    const matchesRole = filters.role === 'All Roles' || user.role === filters.role
    const matchesStatus = filters.status === 'All Status' || user.status === filters.status

    return matchesSearch && matchesRole && matchesStatus
  })
}
