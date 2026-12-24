import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Card } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { useAuthSession } from '@/features/auth/authContext'
import { GoogleSignIn } from '@/features/auth/GoogleSignIn'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const session = useAuthSession()
  const location = useLocation()
  const feedback = location.state as { signInFailed?: boolean } | null
  useEffect(() => { document.title = 'Sign in | ComHub' }, [])

  if (session && !feedback?.signInFailed) return <Navigate to={navigation.dashboard.path} replace />

  return (
    <Card className={styles.card}>
      <h1>Welcome to ComHub</h1>
      <p>Sign in to access your workspace.</p>
      {session === undefined
        ? <p role="status">Checking your session…</p>
        : <GoogleSignIn callbackFailed={feedback?.signInFailed} />}
    </Card>
  )
}
