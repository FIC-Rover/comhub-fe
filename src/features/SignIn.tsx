import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { FormError } from '../ui'

type SignInProps = {
  message?: string
  signIn?: () => Promise<void>
  signOut?: () => Promise<void>
}

export function SignIn({ message, signIn, signOut }: SignInProps) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to continue. Try again.')
      setBusy(false)
    }
  }

  return <main className="sign-in">
    <div className="sign-in-content">
      <div className="brand"><img src="/favicon.svg" alt="" width="38" height="38" /><span>ComHub</span></div>
      <div className="sign-in-form">
        <h1>Sign in to ComHub</h1>
        <p>Use your Google account to open your workspace.</p>
        <div className="form">
          <FormError message={error || message || ''} />
          {signIn && <button type="button" className="button primary" disabled={busy} onClick={() => void submit(signIn)}>
            {busy ? 'Opening Google…' : 'Continue with Google'} <ArrowRight size={17} aria-hidden />
          </button>}
          {signOut && <button type="button" className="button primary" disabled={busy} onClick={() => void submit(signOut)}>
            {busy ? 'Signing out…' : 'Sign out'}
          </button>}
        </div>
      </div>
    </div>
    <div className="sign-in-art" aria-hidden />
  </main>
}
