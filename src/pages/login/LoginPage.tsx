import { ArrowRight } from 'lucide-react'
import { Navigate, useLocation } from 'react-router'
import Brand from '../../components/brand/Brand'
import controls from '../../components/ui/controls.module.css'
import { paths } from '../../constants/paths'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useSession } from '../../store/sessionContext'
import styles from './LoginPage.module.css'

function returnPath(state: unknown) {
  if (!state || typeof state !== 'object' || !('returnTo' in state)) return paths.dashboard

  const { returnTo } = state
  return typeof returnTo === 'string' &&
    returnTo.startsWith('/') &&
    !returnTo.startsWith('//') &&
    !returnTo.includes('\\')
    ? returnTo
    : paths.dashboard
}

export default function LoginPage() {
  const { profile, signIn } = useSession()
  const { state } = useLocation()
  usePageTitle('Sign in')

  if (profile) return <Navigate replace to={returnPath(state)} />

  return (
    <section className={styles.card} aria-labelledby="sign-in-heading">
      <Brand large />
      <div>
        <h1 id="sign-in-heading">Sign in</h1>
        <p>Explore the company resource hub with a demo account.</p>
      </div>
      <button type="button" className={controls.primaryButton} onClick={signIn}>
        Continue to demo
        <ArrowRight size={19} aria-hidden="true" />
      </button>
    </section>
  )
}
