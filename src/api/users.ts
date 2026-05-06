import type { DummyJsonUsersResponse, UserRecord, UserRole, UserStatus } from '../types'
import { mapUserFromApi } from '../lib/user-mappers'

const BASE_URL = 'https://dummyjson.com/users'

export interface UpdateUserPayload {
  id: number
  name: string
  email: string
  role: UserRole
  status: UserStatus
}

export const fetchUsers = async (): Promise<UserRecord[]> => {
  const response = await fetch(`${BASE_URL}?limit=0`)
  if (!response.ok) {
    throw new Error('Users melumatlari alina bilmedi.')
  }

  const data = (await response.json()) as DummyJsonUsersResponse
  return data.users.map(mapUserFromApi)
}

export const updateUser = async ({ id, name, email, role, status }: UpdateUserPayload) => {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, email, role, status }),
  })

  if (!response.ok) {
    throw new Error('User yenilenmedi.')
  }

  return response.json()
}

export const deleteUser = async (id: number) => {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error('User silinmedi.')
  }
}
