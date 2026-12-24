import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'

export const AuthContext = createContext<Session | null | undefined>(undefined)

export function useAuthSession() {
  return useContext(AuthContext)
}
