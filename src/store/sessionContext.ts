import { createContext, useContext } from 'react'

export interface Profile {
  name: string
  initials: string
}

interface SessionContextValue {
  profile: Profile | null
  signIn: () => void
  signOut: () => void
}

export const SessionContext = createContext<SessionContextValue | null>(null)

export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession must be used within SessionProvider')
  return session
}
