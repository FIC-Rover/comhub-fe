import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { categories, formatDate, grantStatus } from '../data/model'
import type { AccessRequest, Category, Resource, ResourceStatus, Visibility, Workspace } from '../data/model'
import type { RunCommand } from '../data/repository'
import { CategoryIcon, Empty, FormError, Modal, Status } from '../ui'

const tabs = [
  ['resources', 'Resources'],
  ['requests', 'Access requests'],
  ['grants', 'Access grants'],
  ['activity', 'Activity log'],
] as const

type OpenDialog =
  | { type: 'resource'; resource?: Resource }
  | { type: 'review'; request: AccessRequest }
  | { type: 'grant' }

const field = (data: FormData, key: string) => String(data.get(key) ?? '')
const expiration = (value: string) => value ? new Date(`${value}T23:59:59`).toISOString() : undefined

export function Manage({ workspace, run }: { workspace: Workspace; run: RunCommand }) {
  const [params, setParams] = useSearchParams()
  const [dialog, setDialog] = useState<OpenDialog>()
  const [query, setQuery] = useState('')
  const tab = tabs.find(([key]) => key === params.get('tab'))?.[0] ?? 'resources'
  const pending = workspace.requests.filter((request) => request.status === 'Pending').length
  const resources = workspace.resources.filter((item) => [item.title, item.owner, item.status].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const principals = workspace.people
  const resourceName = (id: string) => workspace.resources.find((item) => item.id === id)?.title ?? 'Resource unavailable'
  const principalName = (id: string) => principals.find((item) => item.id === id)?.name ?? 'Unknown identity'

  return <>
    <header className="page-heading">
      <div><h1>Administration</h1><p>Publish workspace resources and review access requests.</p></div>
      {tab === 'resources' && <button className="button primary" onClick={() => setDialog({ type: 'resource' })}><Plus size={18} /> Add resource</button>}
      {tab === 'grants' && <button className="button primary" onClick={() => setDialog({ type: 'grant' })}><Plus size={18} /> Grant access</button>}
    </header>
    <nav className="manage-tabs" aria-label="Management sections">
      {tabs.map(([key, label]) => <button key={key} className={tab === key ? 'active' : ''} aria-current={tab === key ? 'page' : undefined} onClick={() => setParams(key === 'resources' ? {} : { tab: key })}>
        {label}{key === 'requests' && pending > 0 && <span>{pending}</span>}
      </button>)}
    </nav>
    {tab === 'resources' && <section className="panel">
      <div className="catalog-filters"><label className="search-field"><Search size={17} aria-hidden /><input aria-label="Search managed resources" placeholder="Search managed resources…" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
      {resources.length === 0 && <Empty title="No matching resources" />}
      <ul className="management-list">
        {resources.map((item) => <li key={item.id}>
          <CategoryIcon category={item.category} />
          <div className="management-copy"><strong>{item.title}</strong><small>{item.owner} · {item.category}</small></div>
          <Status>{item.status}</Status>
          <button className="button secondary small" onClick={() => setDialog({ type: 'resource', resource: item })}>Edit<span className="sr-only"> {item.title}</span></button>
        </li>)}
      </ul>
    </section>}
    {tab === 'requests' && <section className="panel">
      {workspace.requests.length === 0 && <Empty title="No access requests" />}
      <ul className="management-list">
        {workspace.requests.map((item) => <li key={item.id}>
          <div className="management-copy"><strong>{resourceName(item.resourceId)}</strong><small>{principalName(item.principalId)} · {formatDate(item.createdAt)}</small><p>{item.reason}</p></div>
          <Status>{item.status}</Status>
          {item.status === 'Pending' && <button className="button secondary small" onClick={() => setDialog({ type: 'review', request: item })}>Review<span className="sr-only"> request for {resourceName(item.resourceId)}</span></button>}
        </li>)}
      </ul>
    </section>}
    {tab === 'grants' && <section className="panel">
      {workspace.grants.length === 0 && <Empty title="No access grants" />}
      <ul className="management-list">
        {workspace.grants.map((item) => <li key={item.id}>
          <div className="management-copy"><strong>{resourceName(item.resourceId)}</strong><small>{principalName(item.principalId)} · {item.expiresAt ? `Expires ${formatDate(item.expiresAt)}` : 'No expiry'}</small></div>
          <Status>{grantStatus(item)}</Status>
          {grantStatus(item) === 'Active' && <button className="button secondary small" onClick={() => void run({ type: 'revoke-access', id: item.id }, 'Access revoked.').catch(() => {})}>Revoke<span className="sr-only"> access for {principalName(item.principalId)} to {resourceName(item.resourceId)}</span></button>}
        </li>)}
      </ul>
    </section>}
    {tab === 'activity' && <section className="panel">
      {workspace.activity.length === 0 && <Empty title="No activity yet" />}
      <ul className="management-list">
        {workspace.activity.map((item) => <li key={item.id}><div className="management-copy"><strong>{item.message}</strong><small>{formatDate(item.date)}</small></div></li>)}
      </ul>
    </section>}
    {dialog && <ManageDialog key={dialog.type} dialog={dialog} workspace={workspace} run={run} close={() => setDialog(undefined)} />}
  </>
}

function ManageDialog({ dialog, workspace, run, close }: { dialog: OpenDialog; workspace: Workspace; run: RunCommand; close: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const teams = [...new Set(workspace.people.map((person) => person.team))].sort()

  async function submit(command: Parameters<RunCommand>[0], message: string) {
    setError('')
    setBusy(true)
    try {
      await run(command, message)
      close()
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to save this change.')
    } finally {
      setBusy(false)
    }
  }

  if (dialog.type === 'resource') {
    const item = dialog.resource
    function save(event: FormEvent<HTMLFormElement>) {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      void submit({
        type: 'save-resource', id: item?.id,
        resource: {
          title: field(data, 'title'), description: field(data, 'description'), owner: field(data, 'owner'), source: field(data, 'source'),
          details: field(data, 'details'), category: field(data, 'category') as Category,
          visibility: field(data, 'visibility') as Visibility, status: field(data, 'status') as ResourceStatus,
        },
      }, item ? 'Resource updated.' : 'Resource added.')
    }

    return <Modal title={item ? 'Edit resource' : 'Add resource'} onClose={close}>
      <form className="form" onSubmit={save}>
        <label>Title<input name="title" defaultValue={item?.title} required maxLength={100} /></label>
        <label>Summary<textarea name="description" defaultValue={item?.description} required rows={2} maxLength={180} /></label>
        <div className="form-grid">
          <label>Type<select name="category" defaultValue={item?.category}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>Owning team<select name="owner" defaultValue={item?.owner}>{teams.map((team) => <option key={team}>{team}</option>)}</select></label>
          <label>Visibility<select name="visibility" defaultValue={item?.visibility ?? 'Requestable'}><option>Workspace</option><option>Requestable</option><option>Private</option></select></label>
          <label>Status<select name="status" defaultValue={item?.status ?? 'Draft'}><option>Draft</option><option>Published</option><option>Archived</option></select></label>
        </div>
        <label>Source URL <small>Optional</small><input name="source" type="url" placeholder="https://…" defaultValue={item?.source} /></label>
        <label>Details <small>Optional</small><textarea name="details" defaultValue={item?.details} rows={3} maxLength={3000} /></label>
        <FormError message={error} />
        <div className="form-actions"><button type="button" className="button secondary" onClick={close}>Cancel</button><button className="button primary" disabled={busy}>Save resource</button></div>
      </form>
    </Modal>
  }

  if (dialog.type === 'review') {
    const { request } = dialog
    const requestedResource = workspace.resources.find((item) => item.id === request.resourceId)
    const requester = workspace.people.find((item) => item.id === request.principalId)
    return <Modal title="Review access request" onClose={close}>
      <p><strong>{requester?.name}</strong> requested access to <strong>{requestedResource?.title}</strong>.</p>
      <blockquote>{request.reason}</blockquote>
      <form className="form" onSubmit={(event) => {
        event.preventDefault()
        void submit({ type: 'review-request', id: request.id, decision: 'Approved', expiresAt: expiration(field(new FormData(event.currentTarget), 'expires')) }, 'Access request approved.')
      }}>
        <label>Expiry date <small>Optional</small><input name="expires" type="date" /></label>
        <FormError message={error} />
        <div className="form-actions">
          <button type="button" className="button secondary" disabled={busy} onClick={() => void submit({ type: 'review-request', id: request.id, decision: 'Declined' }, 'Access request declined.')}>Decline</button>
          <button className="button primary" disabled={busy}>Approve access</button>
        </div>
      </form>
    </Modal>
  }

  const principals = workspace.people
  const resources = workspace.resources.filter((item) => item.status === 'Published')
  return <Modal title="Grant access" onClose={close}>
    <form className="form" onSubmit={(event) => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      void submit({ type: 'grant-access', principalId: field(data, 'identity'), resourceId: field(data, 'resource'), expiresAt: expiration(field(data, 'expires')) }, 'Access granted.')
    }}>
      <label>Identity<select name="identity" required defaultValue=""><option value="" disabled>Select a workspace member</option>{principals.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Resource<select name="resource" defaultValue="" required><option value="" disabled>Select a published resource</option>{resources.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      <label>Expiry date <small>Optional</small><input name="expires" type="date" /></label>
      <FormError message={error} />
      <div className="form-actions"><button type="button" className="button secondary" onClick={close}>Cancel</button><button className="button primary" disabled={busy}>Grant read access</button></div>
    </form>
  </Modal>
}
