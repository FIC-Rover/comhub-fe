import { ArrowLeft, ArrowRight, Bookmark, ChevronRight, ExternalLink, LockKeyhole, Search } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { agentResources, canDiscover, canRead, categories, formatDate, grantStatus, sourceLink } from '../data/model'
import type { Person, Resource, Workspace } from '../data/model'
import type { RunCommand } from '../data/repository'
import { CategoryIcon, CategoryTag, Empty, FormError, Modal, Status } from '../ui'

export function ResourceList({ resources, showOwner = true }: { resources: Resource[]; showOwner?: boolean }) {
  if (!resources.length) return <Empty title="No resources found" description="Try a different search or filter." />

  return <ul className="resource-list">
    {resources.map((item) => <li key={item.id}>
      <Link className="resource-row" to={`/resources/${item.id}`}>
        <CategoryIcon category={item.category} />
        <span className="resource-copy"><strong>{item.title}</strong><span>{item.description}</span></span>
        <span className="row-tag"><CategoryTag category={item.category} /></span>
        {showOwner && <span className="row-owner">{item.owner}</span>}
        <ChevronRight className="row-arrow" size={16} aria-hidden />
      </Link>
    </li>)}
  </ul>
}

const views = [
  ['available', 'Available to me'],
  ['requestable', 'Requestable'],
  ['saved', 'Saved'],
  ['requests', 'Access requests'],
] as const

export function Catalog({ workspace, person }: { workspace: Workspace; person: Person }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const owner = params.get('owner') ?? ''
  const view = views.find(([key]) => key === params.get('view'))?.[0] ?? 'available'
  const visible = workspace.resources.filter((item) => canDiscover(item, person.id, workspace.grants))
  const owners = [...new Set(visible.map((item) => item.owner))].sort()
  const terms = query.toLowerCase().trim().split(/\s+/)
  const matches = (value: string) => terms.every((term) => value.toLowerCase().includes(term))
  const people = query.trim() && view === 'available' && !category && !owner
    ? workspace.people.filter((item) => matches([item.name, item.role, item.team, item.email].join(' ')))
    : []
  const resources = visible.filter((item) => {
    const readable = canRead(item, person.id, workspace.grants)
    return matches([item.title, item.description, item.owner, item.category, readable ? item.details : ''].join(' ')) &&
      (!category || item.category === category) &&
      (!owner || item.owner === owner) &&
      (view !== 'requestable' || !readable) &&
      (view !== 'available' || readable) &&
      (view !== 'saved' || workspace.saved[person.id]?.includes(item.id))
  })

  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: key === 'q' })
  }

  return <>
    <header className="page-heading">
      <div><h1>My resources</h1><p>Find company documents, tasks, systems, and data you can use.</p></div>
    </header>
    <nav className="manage-tabs" aria-label="Resource views">
      {views.map(([key, label]) => <button key={key} className={view === key ? 'active' : ''} aria-current={view === key ? 'page' : undefined} onClick={() => filter('view', key === 'available' ? '' : key)}>{label}</button>)}
    </nav>
    {view === 'requests' ? <AccessHistory workspace={workspace} person={person} /> : <>
      <section className="panel" aria-label="Resource results">
        <div className="catalog-filters">
          <label className="search-field"><Search size={17} aria-hidden /><input aria-label="Filter resources" placeholder="Search resources…" value={query} onChange={(event) => filter('q', event.target.value)} /></label>
          <select aria-label="Resource type" value={category} onChange={(event) => filter('category', event.target.value)}>
            <option value="">All types</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select aria-label="Owning team" value={owner} onChange={(event) => filter('owner', event.target.value)}>
            <option value="">All teams</option>
            {owners.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="result-bar">
          <span role="status">{resources.length} {resources.length === 1 ? 'resource' : 'resources'}</span>
          {(query || category || owner) && <button className="text-button" onClick={() => setParams(view === 'available' ? {} : { view })}>Clear filters</button>}
        </div>
        <ResourceList resources={resources} />
      </section>
      {people.length > 0 && <section className="panel search-people">
        <div className="panel-heading"><h2>People</h2><Link className="text-link" to={`/people?q=${encodeURIComponent(query)}`}>Open directory <ArrowRight size={15} /></Link></div>
        <ul className="directory-list">
          {people.map((item) => <li key={item.id}><span className="avatar">{item.initials}</span><div><strong>{item.name}</strong><small>{item.team} · {item.role}</small></div><a className="text-link" href={`mailto:${item.email}`}>{item.email}</a></li>)}
        </ul>
      </section>}
    </>}
  </>
}

function AccessHistory({ workspace, person }: { workspace: Workspace; person: Person }) {
  const requests = workspace.requests.filter((item) => item.principalId === person.id)
  const grants = workspace.grants.filter((item) => item.principalId === person.id)
  const title = (id: string) => workspace.resources.find((item) => item.id === id)?.title ?? 'Resource unavailable'

  return <div className="detail-grid">
    <section className="panel">
      <div className="panel-heading"><h2>Submitted requests</h2></div>
      {requests.length ? <ul className="compact-list">
        {requests.map((item) => <li key={item.id}><div><strong>{title(item.resourceId)}</strong><small>{formatDate(item.createdAt)}</small></div><Status>{item.status}</Status></li>)}
      </ul> : <Empty title="No requests yet" description="Choose a requestable resource to ask for access." />}
    </section>
    <section className="panel">
      <div className="panel-heading"><h2>Individual grants</h2></div>
      {grants.length ? <ul className="compact-list">
        {grants.map((item) => <li key={item.id}><div><strong>{title(item.resourceId)}</strong><small>{item.expiresAt ? `Expires ${formatDate(item.expiresAt)}` : 'No expiry'}</small></div><Status>{grantStatus(item)}</Status></li>)}
      </ul> : <Empty title="No individual grants" />}
    </section>
  </div>
}

export function ResourceDetail({ workspace, person, run }: { workspace: Workspace; person: Person; run: RunCommand }) {
  const { id } = useParams()
  const [requesting, setRequesting] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const resource = workspace.resources.find((item) => item.id === id)

  if (!resource || !canDiscover(resource, person.id, workspace.grants)) {
    return <><Link className="back-link" to="/resources"><ArrowLeft size={16} /> My resources</Link><Empty title="Resource unavailable" description="Browse My Resources to find items available to you." /></>
  }

  const resourceId = resource.id
  const readable = canRead(resource, person.id, workspace.grants)
  const saved = workspace.saved[person.id]?.includes(resourceId) ?? false
  const pending = workspace.requests.some((item) => item.resourceId === resourceId && item.principalId === person.id && item.status === 'Pending')
  const contact = workspace.people.find((item) => item.team === resource.owner)
  const agentCanRead = agentResources(workspace, person.id).some((item) => item.id === resourceId)
  const link = readable ? sourceLink(resource.source) : undefined

  async function requestAccess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const reason = String(new FormData(event.currentTarget).get('reason') ?? '')
    setBusy(true)
    setError('')
    try {
      await run({ type: 'request-access', resourceId, reason }, 'Access request sent.')
      setRequesting(false)
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to send your request.')
    } finally {
      setBusy(false)
    }
  }

  return <>
    <Link className="back-link" to="/resources"><ArrowLeft size={16} /> My resources</Link>
    <header className="page-heading detail-heading">
      <div>
        <div className="detail-type"><CategoryIcon category={resource.category} /><span>{resource.category}</span></div>
        <h1>{resource.title}</h1>
        <p>{resource.description}</p>
      </div>
      <div className="button-group">
        <button className="button secondary" aria-pressed={saved} onClick={() => void run({ type: 'toggle-saved', resourceId }, saved ? 'Resource removed from saved.' : 'Resource saved.').catch(() => {})}>
          <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
        </button>
        {link && <a className="button primary" href={link} target="_blank" rel="noreferrer">Open source <ExternalLink size={16} /></a>}
        {!readable && !pending && <button className="button primary" onClick={() => { setError(''); setRequesting(true) }}>Request access <ArrowRight size={17} /></button>}
      </div>
    </header>
    <div className="detail-grid">
      <section className="panel detail-panel">
        <h2>About this resource</h2>
        {readable
          ? <p className="resource-details">{resource.details || 'The owning team has not added any details yet.'}</p>
          : <div className="restricted"><LockKeyhole size={20} /><div><strong>Access required</strong><p>{pending ? 'Your request is pending.' : 'Request access to view the full resource and its source.'}</p></div></div>}
      </section>
      <section className="panel detail-panel">
        <h2>Resource information</h2>
        <dl className="facts">
          <div><dt>Owning team</dt><dd>{resource.owner}</dd></div>
          <div><dt>Access</dt><dd><Status>{readable ? 'Active' : pending ? 'Pending' : resource.visibility}</Status></dd></div>
          {readable && <div><dt>My Agent</dt><dd><Link className="text-link" to="/agent">{agentCanRead ? 'Can read' : 'Add to agent scope'}</Link></dd></div>}
          {pending && <div><dt>Request</dt><dd><Link className="text-link" to="/resources?view=requests">View status</Link></dd></div>}
          <div><dt>Updated</dt><dd>{formatDate(resource.updatedAt)}</dd></div>
          {contact && <div><dt>Contact</dt><dd><a className="text-link" href={`mailto:${contact.email}`}>{contact.name}</a></dd></div>}
        </dl>
      </section>
    </div>
    {requesting && <Modal title="Request access" onClose={() => setRequesting(false)}>
      <p>Tell the reviewer why you need access to <strong>{resource.title}</strong>.</p>
      <form className="form" onSubmit={requestAccess}>
        <label>Reason<textarea name="reason" required maxLength={400} rows={4} autoFocus /></label>
        <FormError message={error} />
        <div className="form-actions"><button type="button" className="button secondary" onClick={() => setRequesting(false)}>Cancel</button><button className="button primary" disabled={busy}>Send request</button></div>
      </form>
    </Modal>}
  </>
}
