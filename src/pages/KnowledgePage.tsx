import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button, Card, PageHeader } from '@/components/Ui'
import { loginPath } from '@/constants/auth'
import { navigation } from '@/constants/navigation'
import { useAuthSession } from '@/features/auth/authContext'
import { KnowledgeFiles } from '@/features/knowledge/KnowledgeLibrary'
import { KnowledgeWiki } from '@/features/knowledge/KnowledgeWiki'
import { WikiBuilds } from '@/features/knowledge/WikiBuilds'
import { wikiHref, workspaceHref } from '@/features/knowledge/wikiLinks'
import { createKnowledgeWorkspace, listKnowledgeWorkspaces } from '@/services/knowledge'
import type { KnowledgeWorkspace } from '@/services/knowledge'
import styles from '@/features/knowledge/KnowledgeWiki.module.css'

function KnowledgeContent({ token, user, workspaceId }: { token: string; user: string; workspaceId?: string }) {
  const [params] = useSearchParams()
  const documents = params.get('view') === 'documents'
  const [revision, setRevision] = useState(0)
  const access = useMemo(() => ({ token, workspaceId }), [token, workspaceId])

  return <div className={styles.stack}>
    <nav className={styles.viewNav} aria-label="Knowledge">
      <Link to={wikiHref()} aria-current={documents ? undefined : 'page'}>Wiki</Link>
      <Link to={wikiHref({ view: 'documents' })} aria-current={documents ? 'page' : undefined}>Documents</Link>
    </nav>
    {documents ? <>
      <KnowledgeFiles access={access} onUploaded={() => setRevision(current => current + 1)} />
      <WikiBuilds key={revision} access={access} />
    </> : <KnowledgeWiki access={access} user={user} />}
  </div>
}

function KnowledgeWorkspaces({ token, user }: { token: string; user: string }) {
  const { workspaceId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [workspaces, setWorkspaces] = useState<KnowledgeWorkspace[]>()
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [reload, setReload] = useState(0)
  const request = useRef<AbortController>(null)
  const selected = workspaces?.find(workspace => workspace.id === workspaceId)

  useEffect(() => {
    const controller = new AbortController()
    listKnowledgeWorkspaces(token, controller.signal).then(items => {
      if (!controller.signal.aborted) {
        setWorkspaces(items)
        setError('')
      }
    }).catch(failure => {
      if (!controller.signal.aborted) setError((failure as Error).message)
    })
    return () => controller.abort()
  }, [token, reload])

  useEffect(() => () => request.current?.abort(), [])

  async function create() {
    if (request.current || !name.trim()) return
    const controller = new AbortController()
    request.current = controller
    setError('')
    setCreating(true)
    try {
      const workspace = await createKnowledgeWorkspace(token, name.trim(), controller.signal)
      if (controller.signal.aborted) return
      setWorkspaces(current => [...(current ?? []).filter(item => item.id !== workspace.id), workspace])
      setName('')
      void navigate(`${workspaceHref(workspace.id)}${wikiHref({ view: 'documents' })}`)
    } catch (failure) {
      if (!controller.signal.aborted) setError((failure as Error).message)
    } finally {
      request.current = null
      if (!controller.signal.aborted) setCreating(false)
    }
  }

  return <div className={styles.stack}>
    <Card className={styles.stack}>
      <div className={styles.bar}>
        <label className={styles.scope}>Workspace
          <select value={workspaceId ?? ''} disabled={!workspaces || creating}
            onChange={event => {
              const view = params.get('view') === 'documents' ? wikiHref({ view: 'documents' }) : ''
              void navigate(workspaceHref(event.target.value) + view)
            }}>
            <option value="">Personal Knowledge</option>
            {workspaceId && !selected && <option value={workspaceId}>Selected workspace</option>}
            {workspaces?.map(workspace => <option value={workspace.id} key={workspace.id}>{workspace.name}</option>)}
          </select>
        </label>
        <form className={styles.actions} onSubmit={event => { event.preventDefault(); void create() }}>
          <input type="text" aria-label="Workspace name" placeholder="Workspace name" maxLength={80}
            value={name} onChange={event => setName(event.target.value)} disabled={creating || !workspaces} />
          <Button type="submit" disabled={creating || !workspaces || !name.trim()}>
            {creating ? 'Creating…' : 'Create workspace'}
          </Button>
        </form>
      </div>
      {!workspaces && !error && <p role="status">Loading workspaces…</p>}
      {error && <div className={styles.actions}>
        <p role="alert">{error}</p>
        {!workspaces && <Button onClick={() => { setError(''); setReload(current => current + 1) }}>Retry</Button>}
      </div>}
    </Card>
    {workspaces && workspaceId && !selected && <Card><p role="alert">Workspace not found.</p></Card>}
    {(!workspaceId || selected) && <KnowledgeContent key={workspaceId ?? 'personal'} token={token} user={user} workspaceId={workspaceId} />}
  </div>
}

export function KnowledgePage() {
  const session = useAuthSession()
  return <>
    <PageHeader title={navigation.knowledge.label} description="Read Wiki pages generated from your documents and ask questions with sources." />
    {session ? <KnowledgeWorkspaces key={session.user.id} token={session.access_token} user={session.user.id} />
      : <Card>{session === undefined ? <p role="status">Checking your session…</p> : <Link to={loginPath}>Sign in to access Knowledge</Link>}</Card>}
  </>
}
