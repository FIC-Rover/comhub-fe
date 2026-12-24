import { useEffect } from 'react'
import { Card } from '@/components/Ui'
import { GoogleSignIn } from '@/features/auth/GoogleSignIn'
import styles from './LoginPage.module.css'

export function LoginPage() {
  useEffect(() => { document.title = 'Sign in | ComHub' }, [])

  return (
    <Card className={styles.card}>
      <h1>Welcome to ComHub</h1>
      <p>Sign in to access your workspace.</p>
      <GoogleSignIn />
      <p id="google-sign-in-note">Google sign-in is unavailable in this preview.</p>
    </Card>
  )
}
