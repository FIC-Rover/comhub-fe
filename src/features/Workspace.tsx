import { ArrowRight, ArrowUpRight, Bot, Clock3, Mail, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { agentResources, canRead, categories } from '../data/model'
import type { Person, Workspace } from '../data/model'
import { CategoryIcon, Empty } from '../ui'
import { ResourceList } from './Catalog'

export function Overview({ workspace, person }: { workspace: Workspace; person: Person }) {
  const accessible = workspace.resources.filter((item) => canRead(item, person.id, workspace.grants))
  const agentCount = agentResources(workspace, person.id).length
  const requests = workspace.requests.filter((item) => item.principalId === person.id && item.status === 'Pending').length
  const recent = [...accessible].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)).slice(0, 5)

  return <>
    <section className="hero">
      <div className="hero-copy">
        <h1>Welcome, {person.name.split(' ')[0]}.</h1>
        <p>Find the documents, work, and systems available to you.</p>
        <Link className="button hero-button" to="/resources">Open my resources <ArrowRight size={17} /></Link>
      </div>
    </section>
    <div className="metrics" aria-label="Resources available to you">
      {categories.map((category) => <Link key={category} to={`/resources?category=${encodeURIComponent(category)}`} className="metric">
        <div className="metric-top"><CategoryIcon category={category} /><ArrowUpRight className="metric-arrow" size={16} aria-hidden /></div>
        <strong>{accessible.filter((item) => item.category === category).length}</strong><span className="metric-label">{category}</span>
      </Link>)}
    </div>
    <div className="overview-grid">
      <section className="panel">
        <div className="panel-heading"><h2>Recently updated</h2><Link className="text-link" to="/resources">View all <ArrowRight size={15} /></Link></div>
        <ResourceList resources={recent} showOwner={false} />
      </section>
      <div className="side-panels">
        <section className="panel home-summary">
          <span className="icon-tile lavender"><Bot size={19} aria-hidden /></span>
          <h2>My agent</h2>
          <p>{agentCount} {agentCount === 1 ? 'resource' : 'resources'} in your agent’s read scope.</p>
          <Link className="text-link" to="/agent">Review agent access <ArrowRight size={15} /></Link>
        </section>
        <section className="panel home-summary">
          <span className="icon-tile sand"><Clock3 size={18} aria-hidden /></span>
          <h2>Access requests</h2>
          <p>{requests ? `${requests} pending ${requests === 1 ? 'request' : 'requests'}` : 'No pending requests'}.</p>
          <Link className="text-link" to="/resources?view=requests">View my requests <ArrowRight size={15} /></Link>
        </section>
      </div>
    </div>
  </>
}

export function Directory({ workspace }: { workspace: Workspace }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const team = params.get('team') ?? ''
  const teams = [...new Set(workspace.people.map((person) => person.team))].sort()
  const people = workspace.people.filter((person) =>
    (!team || person.team === team) &&
    [person.name, person.role, person.team, person.email].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )

  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: key === 'q' })
  }

  return <>
    <header className="page-heading"><div><h1>People</h1><p>Find colleagues, their teams, and work contact details.</p></div></header>
    <section className="panel">
      <div className="catalog-filters">
        <label className="search-field"><Search size={17} aria-hidden /><input aria-label="Search people" placeholder="Search people or teams…" value={query} onChange={(event) => filter('q', event.target.value)} /></label>
        <select aria-label="Team" value={team} onChange={(event) => filter('team', event.target.value)}><option value="">All teams</option>{teams.map((item) => <option key={item}>{item}</option>)}</select>
      </div>
      {people.length === 0 && <Empty title="No people found" description="Try another name or team." />}
      <ul className="directory-list">
        {people.map((person) => <li key={person.id}>
          <span className="avatar">{person.initials}</span>
          <div><strong>{person.name}</strong><small>{person.role}</small></div>
          <Link className="text-link directory-team" to={`/resources?owner=${encodeURIComponent(person.team)}`}>{person.team}</Link>
          <a className="icon-button" aria-label={`Email ${person.name}`} title={person.email} href={`mailto:${person.email}`}><Mail size={17} /></a>
        </li>)}
      </ul>
    </section>
  </>
}
