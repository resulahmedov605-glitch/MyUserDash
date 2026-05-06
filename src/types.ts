export type UserRole = 'Admin' | 'Editor' | 'Viewer'
export type UserStatus = 'Active' | 'Inactive'
export type UserGender = 'Male' | 'Female'

export interface DummyJsonUser {
  id: number
  firstName: string
  lastName: string
  maidenName?: string
  email: string
  username: string
  phone?: string
  image: string
  gender?: string
  birthDate?: string
  age?: number
  address?: {
    city?: string
    state?: string
    country?: string
    countryCode?: string
  }
  company?: {
    title?: string
    name?: string
  }
}

export interface DummyJsonUsersResponse {
  users: DummyJsonUser[]
  total: number
  skip: number
  limit: number
}

export interface UserRecord {
  id: number
  name: string
  email: string
  username: string
  phone: string
  image: string
  role: UserRole
  status: UserStatus
  joined: string
  age: number
  gender: UserGender
  country: string
  countryCode: string
  company: string
}
