import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Button, Card } from '@/components/Ui'
import { driveConsentUserKey, loginPath } from '@/constants/auth'
import { navigation } from '@/constants/navigation'
import { GoogleSignIn } from '@/features/auth/GoogleSignIn'
import { useAuthSession } from '@/features/auth/authContext'
import { connectDrive } from '@/services/drive'
import { clearDriveGrant, getDriveGrant } from '@/services/supabase'
import styles from './LoginPage.module.css'

export function AuthCallbackPage() {
  const session = useAuthSession()
  const [expectedUser] = useState(() => sessionStorage.getItem(driveConsentUserKey))
  const [result, setResult] = useState<{ error?: string }>()
  const [attempt, setAttempt] = useState(0)
  const user = session?.user
  const refreshToken = user ? getDriveGrant(user.id) : undefined
  const token = session?.access_token
  // Supabase removes the code from the live URL only after a successful PKCE exchange.
  const query = new URLSearchParams(window.location.search)
  const fragment = new URLSearchParams(window.location.hash.slice(1))
  const failed = ['code', 'error', 'error_code', 'error_description'].some(key => query.has(key) || fragment.has(key))
  const wrongAccount = Boolean(user && expectedUser && expectedUser !== user.id)
  const canConnect = !failed && !wrongAccount && Boolean(refreshToken && token)

  useEffect(() => {
    if (!canConnect || !token || !refreshToken || result) return
    const controller = new AbortController()
    void connectDrive(token, refreshToken, controller.signal).then(() => {
      if (!controller.signal.aborted) {
        clearDriveGrant()
        setResult({})
      }
    }).catch((error: Error) => {
      if (!controller.signal.aborted) setResult({ error: error.message })
    })
    return () => controller.abort()
  }, [attempt, canConnect, refreshToken, result, token])

  useEffect(() => {
    if (session !== undefined) sessionStorage.removeItem(driveConsentUserKey)
  }, [session])

  if (session === undefined || (canConnect && !result)) {
    return <Card className={styles.card}><h1>Signing in</h1><p role="status">Completing Google sign-in…</p></Card>
  }
  if (!user) return <Navigate to={loginPath} state={{ signInFailed: true }} replace />
  const issue = result?.error ?? (wrongAccount ? 'Google returned a different account.'
    : expectedUser && (failed || (!refreshToken && !result)) ? 'Google Drive authorization could not be completed.' : undefined)
  if (issue) {
    return <Card className={styles.card}>
      <h1>Google Drive authorization</h1><p role="alert">{issue}</p>
      {canConnect ? <Button onClick={() => { setResult(undefined); setAttempt(value => value + 1) }}>Retry</Button>
        : <GoogleSignIn driveUser={user} />}
      <a href={navigation.dashboard.path} onClick={clearDriveGrant}>Continue to workspace</a>
    </Card>
  }
  if (failed) return <Navigate to={loginPath} state={{ signInFailed: true }} replace />
  return <Navigate to={expectedUser ? navigation.data.path : navigation.dashboard.path} replace />
}
