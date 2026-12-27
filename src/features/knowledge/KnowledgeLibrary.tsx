import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, EmptyState, Table } from '@/components/Ui'
import collection from '@/components/Collection.module.css'
import { loginPath } from '@/constants/auth'
import { useAuthSession } from '@/features/auth/authContext'
import { KnowledgeConfigurationError, listKnowledgeFiles, syncKnowledgeName, uploadKnowledgeFile } from '@/services/knowledge'
import type { KnowledgePage } from '@/services/knowledge'
import styles from './KnowledgeLibrary.module.css'

const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const size = new Intl.NumberFormat(undefined, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 })
const processing = ['pending', 'processing', 'finalizing']
const statusLabels: Record<string, string> = {
  pending: 'Queued', processing: 'Processing', finalizing: 'Finalizing', completed: 'Ready',
  failed: 'Failed', cancelled: 'Cancelled', deleting: 'Deleting',
}

function KnowledgeFiles({ token }: { token: string }) {
  const input = useRef<HTMLInputElement>(null)
  const upload = useRef<AbortController>(null)
  const [page, setPage] = useState(1)
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState<KnowledgePage | Error>()
  const [uploading, setUploading] = useState(false)
  const [batch, setBatch] = useState<{ name: string; message: string; failed?: boolean }[]>([])
  const [batchError, setBatchError] = useState('')
  const [nameError, setNameError] = useState('')
  const library = result instanceof Error ? undefined : result

  useEffect(() => {
    const controller = new AbortController()
    let timer: number | undefined
    let nameSyncAttempted = false
    async function load() {
      try {
        const response = await listKnowledgeFiles(token, page, controller.signal)
        if (controller.signal.aborted) return
        setResult(response)
        if (response.nameNeedsSync && !nameSyncAttempted) {
          nameSyncAttempted = true
          try {
            const { name } = await syncKnowledgeName(token, controller.signal)
            if (controller.signal.aborted) return
            setResult({ ...response, name })
            setNameError('')
          } catch (error) {
            if (controller.signal.aborted) return
            setNameError(error instanceof Error ? error.message : 'Could not update the knowledge base name.')
          }
        } else if (!response.nameNeedsSync) {
          setNameError('')
        }
        if (response.files.some(file => processing.includes(file.status))) {
          timer = window.setTimeout(load, 3000)
        }
      } catch (error) {
        if (!controller.signal.aborted) setResult(error instanceof Error ? error : new Error('Could not load files.'))
      }
    }
    void load()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [page, revision, token])

  useEffect(() => () => upload.current?.abort(), [])

  function reload(nextPage = page) {
    setPage(nextPage)
    setResult(undefined)
    setRevision(current => current + 1)
  }

  async function uploadFiles(files: File[]) {
    if (!files.length || upload.current) return
    const controller = new AbortController()
    upload.current = controller
    setUploading(true)
    setBatch([])
    setBatchError('')
    for (const file of files) {
      if (controller.signal.aborted) return
      try {
        if (file.size === 0) throw new Error('The file is empty.')
        if (file.size > 50 * 1024 * 1024) throw new Error('The upload limit is 50 MB per file.')
        await uploadKnowledgeFile(token, file, controller.signal)
        if (!controller.signal.aborted) setBatch(current => [...current, { name: file.name, message: 'Uploaded' }])
      } catch (error) {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : 'Upload failed.'
        if (error instanceof KnowledgeConfigurationError) {
          setBatchError(message)
          break
        }
        setBatch(current => [...current, { name: file.name, message, failed: true }])
      }
    }
    upload.current = null
    setUploading(false)
    reload(1)
  }

  return (
    <div className={collection.stack}>
      <div className={styles.header}>
        <div>
          <h2>{library?.name || 'Personal Knowledge'}</h2>
          {library && <p>{library.total} {library.total === 1 ? 'document' : 'documents'}</p>}
        </div>
        <input ref={input} type="file" multiple hidden onChange={event => {
          const files = Array.from(event.currentTarget.files ?? [])
          event.currentTarget.value = ''
          void uploadFiles(files)
        }} />
        <div className={styles.actions}>
          <Button onClick={() => { setBatchError(''); reload() }}>Refresh</Button>
          <Button disabled={uploading || result instanceof KnowledgeConfigurationError}
            onClick={() => input.current?.click()}>{uploading ? 'Uploading…' : 'Upload files'}</Button>
        </div>
      </div>
      {nameError && <p role="alert">{nameError}</p>}
      {batchError && <p role="alert">{batchError}</p>}
      {batch.length > 0 && <Card className={styles.batch}>
        <h3>Latest upload</h3>
        <ul aria-live="polite">{batch.map(({ name, message, failed }, index) => (
          <li key={index}><strong>{name}</strong> <Badge tone={failed ? 'warm' : 'green'}>{message}</Badge></li>
        ))}</ul>
      </Card>}
      {result instanceof Error ? <Card><p role="alert">{result.message}</p></Card>
        : !result ? <p role="status">Loading files…</p> : (
          <div className={collection.stack}>
            {result.files.length ? (
              <Table label="Personal knowledge files" columns={['File', 'Size', 'Uploaded', 'Status']}>
                {result.files.map(file => (
                  <tr key={file.id}>
                    <td>{file.name || file.title}
                      {file.name && file.title && file.title !== file.name && <p className={styles.fileTitle}>{file.title}</p>}
                    </td>
                    <td>{file.size > 0 ? size.format(file.size / 1024) : '—'}</td>
                    <td>{file.createdAt ? date.format(new Date(file.createdAt)) : '—'}</td>
                    <td><Badge tone={file.status === 'completed' ? 'green' : file.status === 'failed' ? 'warm' : 'neutral'}>
                      {statusLabels[file.status] ?? 'Unknown'}
                    </Badge></td>
                  </tr>
                ))}
              </Table>
            ) : <EmptyState description="Upload files to start building your personal knowledge." />}
            {(page > 1 || result.hasNextPage) && <nav className={collection.toolbar} aria-label="Knowledge pagination">
              <Button disabled={page === 1} onClick={() => reload(page - 1)}>Previous</Button>
              <Button disabled={!result.hasNextPage} onClick={() => reload(page + 1)}>Next</Button>
            </nav>}
          </div>
        )}
    </div>
  )
}

export function KnowledgeLibrary() {
  const session = useAuthSession()
  if (session) return <KnowledgeFiles key={session.user.id} token={session.access_token} />
  return <Card>{session === undefined ? <p role="status">Checking your session…</p> : <Link to={loginPath}>Sign in to access Knowledge</Link>}</Card>
}
