import { ArrowRight, FlaskConical } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { FormError } from '../ui'

const accounts = [
  { email: 'ava.nguyen@example.com', initials: 'AN', name: 'Ava Nguyen', role: 'Workspace member' },
  { email: 'alex.morgan@example.com', initials: 'AM', name: 'Alex Morgan', role: 'Workspace admin' },
]

export function SignIn({ signIn }: { signIn: (email: string) => Promise<void> }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(email)
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to sign in.')
    } finally {
      setBusy(false)
    }
  }

  return <main className="sign-in">
    <div className="sign-in-content">
      <div className="brand"><img src="/favicon.svg" alt="" width="38" height="38" /><span>ComHub</span></div>
      <div className="sign-in-form">
        <span className="demo-label"><FlaskConical size={15} aria-hidden /> Demo workspace</span>
        <h1>Sign in to ComHub</h1>
        <p>Open your company resources and manage what your personal agent can read.</p>
        <form className="form" onSubmit={submit}>
          <label>Work email<input type="email" placeholder="name@example.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <FormError message={error} />
          <button className="button primary" disabled={busy}>Sign in <ArrowRight size={17} /></button>
        </form>
        <div className="demo-accounts">
          <p>Choose a demo account to fill in its email.</p>
          {accounts.map((account) => <button type="button" key={account.email} onClick={() => { setEmail(account.email); setError('') }} aria-pressed={email === account.email}>
            <span className="avatar">{account.initials}</span><span><strong>{account.name}</strong><small>{account.role}</small></span><ArrowRight size={16} aria-hidden />
          </button>)}
        </div>
      </div>
    </div>
    <div className="sign-in-art" aria-hidden />
  </main>
}
