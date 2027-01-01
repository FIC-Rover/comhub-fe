import type { KnowledgeAccess } from '@/services/knowledge'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, Table } from '@/components/Ui'
import { buildWiki, listWikiBuilds } from '@/services/knowledgeWiki'
import type { WikiBuilds as Builds } from '@/services/knowledgeWiki'
import { wikiHref } from './wikiLinks'
import styles from './KnowledgeWiki.module.css'

const parseLabels: Record<string, string> = {
  pending: 'Queued', processing: 'Processing', finalizing: 'Finalizing',
  completed: 'Ready', failed: 'Failed', cancelled: 'Cancelled', deleting: 'Deleting',
}
const wikiLabels: Record<string, string> = {
  not_started: 'Not generated', pending: 'Queued', running: 'Building Wiki',
  completed: 'Ready', partial: 'Partially built', failed: 'Failed', skipped: 'Skipped',
}

export function WikiBuilds({ access }: { access: KnowledgeAccess }) {
  const action = useRef<AbortController>(null)
  const [page, setPage] = useState(1)
  const [refresh, setRefresh] = useState(0)
  const [result, setResult] = useState<Builds>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    let timer = 0
    async function load() {
      try {
        const data = await listWikiBuilds(access, page, controller.signal)
        if (controller.signal.aborted) return
        setResult(data)
        if (data.documents.some(doc => ['pending', 'processing', 'finalizing'].includes(doc.parseStatus)
          || ['pending', 'running'].includes(doc.status))) timer = window.setTimeout(load, 4000)
      } catch (failure) {
        if (!controller.signal.aborted) setError((failure as Error).message)
      }
    }
    void load()
    return () => { controller.abort(); window.clearTimeout(timer) }
  }, [page, refresh, access])

  useEffect(() => () => action.current?.abort(), [])

  function reload(next = page) {
    setPage(next)
    setError('')
    setResult(undefined)
    setRefresh(current => current + 1)
  }

  async function build(id: string, retry: boolean) {
    if (action.current) return
    const controller = new AbortController()
    action.current = controller
    setBusy(id)
    setError('')
    try {
      await buildWiki(access, id, retry, controller.signal)
      reload()
    } catch (failure) {
      if (!controller.signal.aborted) setError((failure as Error).message)
    } finally {
      action.current = null
      if (!controller.signal.aborted) setBusy('')
    }
  }

  return <Card className={styles.stack}>
    <div className={styles.bar}><h2>Wiki generation</h2><Button onClick={() => reload()}>Refresh status</Button></div>
    {error && <p role="alert">{error}</p>}
    {!result && !error && <p role="status">Loading Wiki status…</p>}
    {result && (result.documents.length ? <>
      <Table label="Wiki generation" columns={['Document', 'File processing', 'Wiki', 'Actions']}>
        {result.documents.map(doc => {
          const retry = ['partial', 'failed'].includes(doc.status)
          return <tr key={doc.id}>
            <td>{doc.title}</td>
            <td><Badge tone={doc.parseStatus === 'failed' ? 'warm' : 'neutral'}>{parseLabels[doc.parseStatus] ?? 'Unknown'}</Badge></td>
            <td><Badge tone={retry ? 'warm' : doc.status === 'completed' ? 'green' : 'neutral'}>{wikiLabels[doc.status] ?? 'Unknown'}</Badge>
              {doc.pagesTotal > 0 && <p>{doc.pagesDone} / {doc.pagesTotal} pages</p>}</td>
            <td><div className={styles.actions}>
              {['completed', 'partial'].includes(doc.status) && <Link to={wikiHref({ source: doc.id })}>View pages</Link>}
              {doc.parseStatus === 'completed' && (retry || doc.status === 'not_started') &&
                <Button disabled={!!busy} onClick={() => void build(doc.id, retry)}>
                  {busy === doc.id ? 'Queueing…' : retry ? 'Retry Wiki' : 'Generate Wiki'}
                </Button>}
            </div></td>
          </tr>
        })}
      </Table>
      <WikiPagination page={page} hasNext={result.hasNextPage} onChange={reload} />
    </> : <p>Upload a document or enable Wiki to see generation progress here.</p>)}
  </Card>
}

export function WikiPagination({ page, hasNext, onChange }: { page: number; hasNext: boolean; onChange: (page: number) => void }) {
  if (page === 1 && !hasNext) return null
  return <nav className={styles.actions} aria-label="Pagination">
    <Button disabled={page === 1} onClick={() => onChange(page - 1)}>Previous</Button>
    <Button disabled={!hasNext} onClick={() => onChange(page + 1)}>Next</Button>
  </nav>
}
