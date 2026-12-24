import { Navigate } from 'react-router-dom'
import { Card } from '@/components/Ui'
import { loginPath } from '@/constants/auth'
import { navigation } from '@/constants/navigation'
import { useAuthSession } from '@/features/auth/authContext'
import styles from './LoginPage.module.css'

export function AuthCallbackPage() {
  const session = useAuthSession()

  if (session === undefined) {
    return <Card className={styles.card}><h1>Signing in</h1><p role="status">Completing Google sign-in…</p></Card>
  }

  // Supabase removes the code from the live URL only after a successful PKCE exchange.
  const query = new URLSearchParams(window.location.search)
  const fragment = new URLSearchParams(window.location.hash.slice(1))
  const failed = ['code', 'error', 'error_code', 'error_description'].some(key =>
    query.has(key) || fragment.has(key),
  )

  return session && !failed
    ? <Navigate to={navigation.dashboard.path} replace />
    : <Navigate to={loginPath} state={{ signInFailed: true }} replace />
}
