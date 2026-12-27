import { useEffect, useRef, useState } from 'react'
import { Copy, KeyRound, Pencil, Plus, Trash2, X } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Table } from '@/components/Ui'
import { createOmniRouteKey, revokeOmniRouteKey, updateOmniRouteKey } from '@/services/omniroute'
import type { IssuedOmniRouteKey, OmniRouteKey, OmniRouteKeyInput, OmniRouteModel } from '@/services/omniroute'
import { KeyEditor } from './KeyEditor'
import styles from './OmniRoute.module.css'

type Action =
  | { type: 'create' }
  | { type: 'edit' | 'revoke'; key: OmniRouteKey }
  | { type: 'issued'; key: IssuedOmniRouteKey }

const titles = { create: 'Create API key', edit: 'Edit API key', revoke: 'Revoke API key', issued: 'API key created' }
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function KeyStatus({ apiKey, now }: { apiKey: OmniRouteKey; now: number }) {
  if (apiKey.expiresAt && Date.parse(apiKey.expiresAt) <= now) return <Badge tone="warm">Expired</Badge>
  return apiKey.active ? <Badge tone="green">Active</Badge> : <Badge>Inactive</Badge>
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [status, setStatus] = useState('')
  const field = useRef<HTMLInputElement>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus(`${label} copied.`)
    } catch {
      field.current?.select()
      setStatus('Copy the selected value manually.')
    }
  }

  return (
    <div className={styles.copyField}>
      <label>
        {label}
        <input ref={field} readOnly value={value} autoComplete="off" spellCheck={false} onFocus={event => event.target.select()} />
      </label>
      <Button aria-label={`Copy ${label}`} onClick={() => void copy()}><Copy size={16} aria-hidden="true" /> Copy</Button>
      {status && <small role="status">{status}</small>}
    </div>
  )
}

export function OmniRouteKeys({ token, keys, error, reload, catalog }: {
  token: string
  keys?: OmniRouteKey[]
  error?: string
  reload: () => void
  catalog: { items?: OmniRouteModel[]; error?: string; reload: () => void }
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [action, setAction] = useState<Action>()
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const [now, setNow] = useState(Date.now)
  const models = catalog.items ?? []

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  function open(next: Action) {
    setFailure(undefined)
    setNotice(undefined)
    setAction(next)
    dialog.current?.showModal()
  }

  async function save(input: OmniRouteKeyInput) {
    if (pending || (action?.type !== 'create' && action?.type !== 'edit')) return
    setPending(true)
    setFailure(undefined)
    try {
      if (action.type === 'create') {
        const key = await createOmniRouteKey(token, input)
        setAction({ type: 'issued', key })
      } else {
        await updateOmniRouteKey(token, action.key.id, input)
        setNotice('API key updated.')
        dialog.current?.close()
      }
      reload()
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Could not save the API key.')
    } finally {
      setPending(false)
    }
  }

  async function revoke() {
    if (pending || action?.type !== 'revoke') return
    setPending(true)
    setFailure(undefined)
    try {
      await revokeOmniRouteKey(token, action.key.id)
      setNotice('API key revoked.')
      dialog.current?.close()
      reload()
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Could not revoke the API key.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className={styles.keyWorkspace}>
      <Card className={styles.keyHeader}>
        <span className={styles.keyIcon}><KeyRound size={22} aria-hidden="true" /></span>
        <div>
          <h2>Your OmniRoute keys</h2>
          <p>Issue inference credentials for selected models.</p>
        </div>
        <Button className={styles.primary} disabled={!models.length} aria-haspopup="dialog" onClick={() => open({ type: 'create' })}>
          <Plus size={18} aria-hidden="true" /> New API key
        </Button>
      </Card>
      {catalog.error && (
        <div className={styles.notice}>
          <p role="alert">Model catalog unavailable. {catalog.error}</p>
          <Button onClick={catalog.reload}>Retry catalog</Button>
        </div>
      )}
      {catalog.items?.length === 0 && <p className={styles.muted}>No models are available from active OmniRoute providers.</p>}
      {notice && <p role="status">{notice}</p>}
      {keys ? (
        keys.length ? (
          <Table label="Your OmniRoute API keys" columns={['Name', 'Status', 'Allowed models', 'Expiration', 'Actions']}>
            {keys.map(key => (
              <tr key={key.id}>
                <td className={styles.keyName}><strong>{key.name}</strong></td>
                <td><KeyStatus apiKey={key} now={now} /></td>
                <td>{key.allowedModels.length === 1 ? <code>{key.allowedModels[0]}</code> : `${key.allowedModels.length} models`}</td>
                <td>{key.expiresAt ? <time dateTime={key.expiresAt}>{dateFormat.format(new Date(key.expiresAt))}</time> : 'No expiration'}</td>
                <td><div className={styles.rowActions}>
                  <Button aria-label={`Edit ${key.name}`} aria-haspopup="dialog" disabled={!models.length} onClick={() => open({ type: 'edit', key })}>
                    <Pencil size={15} aria-hidden="true" /> Edit
                  </Button>
                  <Button aria-label={`Revoke ${key.name}`} aria-haspopup="dialog" onClick={() => open({ type: 'revoke', key })}>
                    <Trash2 size={15} aria-hidden="true" /> Revoke
                  </Button>
                </div></td>
              </tr>
            ))}
          </Table>
        ) : <EmptyState description="Your OmniRoute API keys will appear here after you create one." />
      ) : (
        <div className={styles.notice}>
          {error ? <><p role="alert">{error}</p><Button onClick={reload}>Retry keys</Button></> : <p role="status">Loading API keys…</p>}
        </div>
      )}
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="omniroute-dialog-title"
        onClose={() => setAction(undefined)} onCancel={event => { if (pending) event.preventDefault() }}>
        <header className={styles.dialogHeader}>
          <h2 id="omniroute-dialog-title">{action ? titles[action.type] : 'OmniRoute API key'}</h2>
          <Button aria-label="Close" disabled={pending} onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></Button>
        </header>
        {(action?.type === 'create' || action?.type === 'edit') && (
          <KeyEditor existing={action.type === 'edit' ? action.key : undefined} models={models}
            pending={pending} error={failure} onSave={input => void save(input)} />
        )}
        {action?.type === 'issued' && (
          <div className={styles.dialogBody}>
            <p>Copy the API key now. It is shown once.</p>
            <CopyField label="API key" value={action.key.apiKey} />
            <CopyField label="OpenAI-compatible base URL" value={action.key.baseUrl} />
            <footer className={styles.actions}>
              <Button className={styles.primary} onClick={() => dialog.current?.close()}>Done</Button>
            </footer>
          </div>
        )}
        {action?.type === 'revoke' && (
          <div className={styles.dialogBody}>
            <p>Revoke <strong>{action.key.name}</strong>? Clients using this key will lose access.</p>
            {failure && <p className={styles.error} role="alert">{failure}</p>}
            <footer className={styles.actions}>
              <Button disabled={pending} onClick={() => dialog.current?.close()}>Cancel</Button>
              <Button disabled={pending} className={styles.danger} onClick={() => void revoke()}>
                {pending ? 'Revoking…' : 'Revoke API key'}
              </Button>
            </footer>
          </div>
        )}
      </dialog>
    </div>
  )
}
