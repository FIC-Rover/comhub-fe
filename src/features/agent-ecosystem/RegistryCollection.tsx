import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Badge, Button, Card, EmptyState, SearchInput, Table } from '@/components/Ui'
import { listRegistryResources } from '@/services/agentregistry'
import type { RegistryIdentity, RegistryKind } from '@/services/agentregistry'
import { matchesSearch } from '@/utils/matchesSearch'
import { RegistryDialog } from './RegistryDialog'
import styles from './Registry.module.css'

type Action = { type: 'create' } | { type: 'view' | 'delete'; identity: RegistryIdentity }
type Result = { page: Awaited<ReturnType<typeof listRegistryResources>> } | { error: string }

export function RegistryCollection({ kind, label, singular, token }: {
  kind: RegistryKind
  label: string
  singular: string
  token: string
}) {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined])
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState<Result>()
  const [query, setQuery] = useState('')
  const [action, setAction] = useState<Action>()
  const [notice, setNotice] = useState<string>()
  const cursor = cursors.at(-1)
  const page = result && 'page' in result ? result.page : undefined
  const visible = page?.items.filter(({ metadata, spec }) => matchesSearch(query,
    metadata.name, metadata.tag, typeof spec.title === 'string' ? spec.title : '',
    typeof spec.description === 'string' ? spec.description : ''))

  useEffect(() => {
    const controller = new AbortController()
    void listRegistryResources(token, kind, cursor, controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ page: data })
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        setResult({ error: error instanceof Error ? error.message : 'Could not load the registry.' })
      }
    })
    return () => controller.abort()
  }, [token, kind, cursor, revision])

  function changePage(next: (string | undefined)[]) {
    setResult(undefined)
    setCursors(next)
  }

  function reload() {
    setResult(undefined)
    setRevision(current => current + 1)
  }

  function complete(message: string) {
    setNotice(message)
    setCursors([undefined])
    reload()
  }

  return (
    <div className={styles.workspace}>
      <div className={styles.toolbar}>
        <SearchInput label={`Search ${label.toLowerCase()} on this page`} value={query} onChange={setQuery} />
        <Button className={styles.primary} aria-haspopup="dialog" onClick={() => setAction({ type: 'create' })}>
          <Plus size={17} aria-hidden="true" /> New {singular}
        </Button>
      </div>
      {notice && <p role="status">{notice}</p>}
      {page ? (
        <>
          {visible?.length ? (
            <Table label={label} columns={['Name', 'Tag', 'Description', 'Actions']}>
              {visible.map(({ metadata, spec }) => (
                <tr key={`${metadata.name}:${metadata.tag}`}>
                  <td className={styles.resourceName}>
                    <button type="button" className={styles.resourceLink} aria-haspopup="dialog"
                      onClick={() => setAction({ type: 'view', identity: metadata })}>
                      {typeof spec.title === 'string' && spec.title ? spec.title : metadata.name}
                    </button>
                    {typeof spec.title === 'string' && spec.title && spec.title !== metadata.name && <small>{metadata.name}</small>}
                  </td>
                  <td><Badge>{metadata.tag}</Badge></td>
                  <td className={styles.description}>{typeof spec.description === 'string' && spec.description ? spec.description : '—'}</td>
                  <td>
                    <Button className={styles.rowButton} aria-haspopup="dialog" aria-label={`Delete ${metadata.name}, tag ${metadata.tag}`}
                      onClick={() => setAction({ type: 'delete', identity: metadata })}>
                      <Trash2 size={15} aria-hidden="true" /> Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </Table>
          ) : <EmptyState description={page.items.length ? 'Try a different search.' : `Create a ${singular} to add it to your registry.`} />}
          {(cursors.length > 1 || page.nextCursor) && (
            <nav className={styles.pagination} aria-label={`${label} pagination`}>
              <span>Page {cursors.length}</span>
              <Button disabled={cursors.length === 1} onClick={() => changePage(cursors.slice(0, -1))}>Previous</Button>
              <Button disabled={!page.nextCursor} onClick={() => changePage([...cursors, page.nextCursor])}>Next</Button>
            </nav>
          )}
        </>
      ) : (
        <Card className={styles.notice}>
          {result && 'error' in result ? (
            <><p role="alert">{result.error}</p><Button onClick={reload}>Retry</Button></>
          ) : <p role="status">Loading {label.toLowerCase()}…</p>}
        </Card>
      )}
      {action && (
        <RegistryDialog action={action} kind={kind} singular={singular} token={token}
          onClose={() => setAction(undefined)} onComplete={complete} />
      )}
    </div>
  )
}
