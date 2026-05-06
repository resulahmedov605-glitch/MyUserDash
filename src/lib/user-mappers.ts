import type { DummyJsonUser, UserGender, UserRecord, UserRole, UserStatus } from '../types'

const ROLES: UserRole[] = ['Admin', 'Editor', 'Viewer']
const STATUSES: UserStatus[] = ['Active', 'Inactive']
const COUNTRIES = [
  { name: 'United States', code: 'US' },
  { name: 'India', code: 'IN' },
  { name: 'United Kingdom', code: 'GB' },
  { name: 'Canada', code: 'CA' },
  { name: 'Australia', code: 'AU' },
]

const JOINED_BASE = new Date('2024-05-01')
const dayMs = 24 * 60 * 60 * 1000

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

export const mapUserFromApi = (user: DummyJsonUser, index: number): UserRecord => {
  const joinedDate = new Date(JOINED_BASE.getTime() + index * 3 * dayMs)
  const country = COUNTRIES[index % COUNTRIES.length]
  const gender: UserGender = user.gender?.toLowerCase() === 'female' ? 'Female' : 'Male'

  return {
    id: user.id,
    name: `${user.firstName} ${user.lastName}`.trim(),
    email: user.email,
    username: user.username,
    phone: user.phone ?? 'N/A',
    image: user.image || `https://i.pravatar.cc/80?img=${(index % 70) + 1}`,
    role: ROLES[index % ROLES.length],
    status: STATUSES[index % STATUSES.length],
    joined: formatDate(joinedDate),
    age: user.age ?? 18 + ((index * 7) % 46),
    gender,
    country: country.name,
    countryCode: country.code,
    company: user.company?.name ?? `${country.name.split(' ')[0]} Analytics`,
  }
}
