import { useRef, useState } from 'react'
import { Box, Copy, LogIn, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card } from '@/components/Ui'
import collection from '@/components/Collection.module.css'
import { loginPath } from '@/constants/auth'
import { useAuthSession } from '@/features/auth/authContext'
import { createSandbox, type Sandbox } from '@/services/sandbox'
import styles from './SandboxWorkspace.module.css'

const dateFormat = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
})

function SandboxControls({ token }: { token: string }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [sandbox, setSandbox] = useState<Sandbox>()
  const [notice, setNotice] = useState('')
  const idField = useRef<HTMLInputElement>(null)

  async function create() {
    if (pending) return
    setPending(true)
    setError('')
    setNotice('')

    try {
      setSandbox(await createSandbox(token))
      setNotice('Sandbox created.')
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not create a sandbox.')
    } finally {
      setPending(false)
    }
  }

  async function copyId(sandboxId: string) {
    try {
      await navigator.clipboard.writeText(sandboxId)
      setNotice('Sandbox ID copied.')
    } catch {
      idField.current?.focus()
      idField.current?.select()
      setNotice('Copy the selected ID manually.')
    }
  }

  return (
    <>
      <Button className={styles.create} disabled={pending} onClick={() => void create()}>
        <Plus size={17} aria-hidden="true" /> {pending ? 'Creating sandbox…' : 'Create sandbox'}
      </Button>
      {error && <p className={styles.feedback} role="alert">{error}</p>}
      {sandbox && (
        <div className={styles.result}>
          <div className={styles.idRow}>
            <label>
              Latest sandbox ID
              <input ref={idField} value={sandbox.sandboxId} readOnly onFocus={event => event.target.select()} />
            </label>
            <Button disabled={pending} onClick={() => void copyId(sandbox.sandboxId)} aria-label="Copy sandbox ID">
              <Copy size={16} aria-hidden="true" /> Copy
            </Button>
          </div>
          <p className={styles.feedback}>
            Expires <time dateTime={sandbox.expiresAt}>{dateFormat.format(new Date(sandbox.expiresAt))}</time>
          </p>
        </div>
      )}
      <p className={styles.feedback} role="status">{notice}</p>
    </>
  )
}

export function SandboxWorkspace() {
  const session = useAuthSession()

  return (
    <Card className={styles.workspace}>
      <header className={styles.heading}>
        <span className={collection.tile}><Box size={20} aria-hidden="true" /></span>
        <h2>E2B sandbox</h2>
      </header>
      {session ? <SandboxControls key={session.user.id} token={session.access_token} /> : session === undefined ? (
        <p className={styles.feedback} role="status">Checking your session…</p>
      ) : (
        <Link className={styles.signIn} to={loginPath}><LogIn size={17} aria-hidden="true" /> Sign in to create a sandbox</Link>
      )}
    </Card>
  )
}
