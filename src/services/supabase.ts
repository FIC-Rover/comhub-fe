import { createClient } from '@supabase/supabase-js'
import { authCallbackPath } from '@/constants/auth'

function createSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url || !key) return null

  try {
    return createClient(url, key, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: window.location.pathname.replace(/\/$/, '') === authCallbackPath,
      },
    })
  } catch {
    return null
  }
}

export const supabase = createSupabaseClient()
