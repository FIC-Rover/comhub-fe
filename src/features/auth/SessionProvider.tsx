import { useState, type ReactNode } from 'react'
import { saveRecentResources } from '../../store/recentResources'
import { SessionContext, type Profile } from '../../store/sessionContext'
import { readSessionValue, writeSessionValue } from '../../utils/sessionStorage'

const sessionKey = 'comhub.demo-session'
const demoProfile: Profile = { name: 'Demo User', initials: 'DU' }

export default function SessionProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(
    () => readSessionValue(sessionKey) === 'active' ? demoProfile : null,
  )

  function signIn() {
    writeSessionValue(sessionKey, 'active')
    setProfile(demoProfile)
  }

  function signOut() {
    writeSessionValue(sessionKey, null)
    saveRecentResources([])
    setProfile(null)
  }

  return (
    <SessionContext.Provider value={{ profile, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  )
}
