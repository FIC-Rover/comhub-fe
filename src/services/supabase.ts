import { createClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'
import { authCallbackPath } from '@/constants/auth'

let driveGrant: { userId: string; refreshToken: string } | undefined

export function getDriveGrant(userId: string) {
  return driveGrant?.userId === userId ? driveGrant.refreshToken : undefined
}

export function clearDriveGrant() {
  driveGrant = undefined
}

// Keep Google credentials in memory until the OAuth callback hands them to the backend.
const authStorage = {
  getItem: (key: string) => window.localStorage.getItem(key),
  removeItem: (key: string) => window.localStorage.removeItem(key),
  setItem(key: string, value: string) {
    if (value.startsWith('{') && (value.includes('"provider_token"') || value.includes('"provider_refresh_token"'))) {
      const session = JSON.parse(value) as Session
      if (session.user && session.provider_refresh_token) {
        driveGrant = { userId: session.user.id, refreshToken: session.provider_refresh_token }
      }
      delete session.provider_token
      delete session.provider_refresh_token
      value = JSON.stringify(session)
    }
    window.localStorage.setItem(key, value)
  },
}

function createSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url || !key) return null

  try {
    return createClient(url, key, {
      auth: {
        flowType: 'pkce',
        storage: authStorage,
        detectSessionInUrl: window.location.pathname.replace(/\/$/, '') === authCallbackPath,
      },
    })
  } catch {
    return null
  }
}

export const supabase = createSupabaseClient()
