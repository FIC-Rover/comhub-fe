import { getApiUrl } from './api'

export type Person = {
  id: string
  fullName: string
  email: string
  departmentId: number
  department: string
  jobTitle: string
}

export type Department = {
  id: number
  name: string
  leaderId: string | null
}

async function getList<T>(path: string, token: string, signal: AbortSignal): Promise<T[]> {
  const response = await fetch(getApiUrl(path), {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })
  if (!response.ok) {
    throw new Error(response.status === 401 || response.status === 403
      ? 'Your session could not access the organization directory.'
      : `The organization service returned an error (${response.status}).`)
  }
  return response.json()
}

export async function getOrganization(token: string, signal: AbortSignal) {
  const [people, departments] = await Promise.all([
    getList<Person>('users', token, signal),
    getList<Department>('departments', token, signal),
  ])
  return { people, departments }
}
