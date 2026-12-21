import { createClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'
import type { Person } from './data/model'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '')

export const supabase = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null

export function loginRedirectError() {
  const query = new URLSearchParams(window.location.search)
  if (query.has('error') || new URLSearchParams(window.location.hash.slice(1)).has('error')) {
    return 'Google sign-in was interrupted. Try again.'
  }
  if (query.has('code')) return 'The sign-in link could not be completed. Try again.'
  return ''
}

export async function loadAccount(session: Session, signal: AbortSignal): Promise<Person> {
  const response = await fetch(`${apiUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
    signal,
  })
  if (response.status === 401) throw new Error('ComHub could not verify your sign-in. Sign out and try again.')
  if (response.status === 403) throw new Error('Choose a Google account to open the ComHub workspace.')
  if (!response.ok) throw new Error('ComHub could not load your workspace account. Try again.')

  const { id, name, email, admin } = await response.json() as {
    id: string; name: string | null; email: string | null; admin: boolean
  }
  if (id !== session.user.id || !email) throw new Error('ComHub could not verify your workspace account.')
  const displayName = name || email

  return {
    id, email, name: displayName, admin,
    initials: displayName.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase(),
    role: admin ? 'Workspace admin' : 'Workspace member',
    team: 'Workspace',
  }
}
