import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Badge, Button } from '@/components/Ui'
import { applyRegistryResource, deleteRegistryResource, getRegistryResource } from '@/services/agentregistry'
import type { RegistryIdentity, RegistryInput, RegistryKind, RegistryResource } from '@/services/agentregistry'
import { RegistryEditor } from './RegistryEditor'
import styles from './Registry.module.css'

export function RegistryDialog({ action, kind, singular, token, onClose, onComplete }: {
  action: { type: 'create' } | { type: 'view' | 'delete'; identity: RegistryIdentity }
  kind: RegistryKind
  singular: string
  token: string
  onClose: () => void
  onComplete: (message: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const [resource, setResource] = useState<RegistryResource>()
  const [editing, setEditing] = useState(action.type === 'create')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const [revision, setRevision] = useState(0)
  const close = () => dialog.current?.close()
  const name = action.type === 'create' ? undefined : action.identity.name
  const tag = action.type === 'create' ? undefined : action.identity.tag

  useEffect(() => {
    const modal = dialog.current
    if (modal && !modal.open) modal.showModal()
  }, [])

  useEffect(() => {
    if (action.type !== 'view' || name === undefined || tag === undefined) return
    const controller = new AbortController()
    void getRegistryResource(token, kind, { name, tag }, controller.signal).then(data => {
      if (!controller.signal.aborted) setResource(data)
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Could not load the resource.')
    })
    return () => controller.abort()
  }, [action.type, kind, name, revision, tag, token])

  async function save(input: RegistryInput) {
    if (pending) return
    setPending(true)
    setError(undefined)
    try {
      const result = await applyRegistryResource(token, kind, input)
      const message = result.status === 'staged' ? 'Resource staged by the registry.'
        : result.status === 'unchanged' ? 'Resource is unchanged.' : 'Resource saved.'
      onComplete(message)
      close()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save the resource.')
    } finally {
      setPending(false)
    }
  }

  async function remove() {
    if (action.type !== 'delete' || pending) return
    setPending(true)
    setError(undefined)
    try {
      await deleteRegistryResource(token, kind, action.identity)
      onComplete('Resource deleted.')
      close()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not delete the resource.')
    } finally {
      setPending(false)
    }
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={heading}
      onClose={onClose} onCancel={event => { if (pending) event.preventDefault() }}>
      <header className={styles.dialogHeader}>
        <h2 id={heading}>{action.type === 'delete' ? `Delete ${singular}` : action.type === 'create' ? `New ${singular}` : editing ? `Edit ${singular}` : name}</h2>
        <Button aria-label="Close" disabled={pending} onClick={close}><X size={18} aria-hidden="true" /></Button>
      </header>
      {editing && <RegistryEditor kind={kind} resource={resource} pending={pending} error={error} onClose={close} onSave={input => void save(input)} />}
      {action.type === 'view' && !editing && (
        <div className={styles.dialogBody}>
          {resource ? (
            <>
              <div className={styles.detailTitle}>
                {typeof resource.spec.title === 'string' && <strong>{resource.spec.title}</strong>}
                <Badge>{resource.metadata.tag}</Badge>
              </div>
              {typeof resource.spec.description === 'string' && resource.spec.description && <p>{resource.spec.description}</p>}
              <pre className={styles.detailSpec} aria-label="Registry spec">{JSON.stringify(resource.spec, null, 2)}</pre>
              <footer className={styles.actions}><Button className={styles.primary} onClick={() => setEditing(true)}>Edit</Button></footer>
            </>
          ) : error ? (
            <><p role="alert" className={styles.error}>{error}</p><Button onClick={() => { setError(undefined); setRevision(current => current + 1) }}>Retry</Button></>
          ) : <p role="status">Loading resource…</p>}
        </div>
      )}
      {action.type === 'delete' && (
        <div className={styles.dialogBody}>
          <p>Delete <strong>{name}</strong> with tag <strong>{tag}</strong> from your registry?</p>
          {error && <p role="alert" className={styles.error}>{error}</p>}
          <footer className={styles.actions}>
            <Button onClick={close} disabled={pending}>Cancel</Button>
            <Button className={styles.danger} disabled={pending} onClick={() => void remove()}>{pending ? 'Deleting…' : 'Delete'}</Button>
          </footer>
        </div>
      )}
    </dialog>
  )
}
