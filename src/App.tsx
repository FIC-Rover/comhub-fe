import { Bot, ChevronDown, ChevronRight, CircleAlert, CircleCheck, FlaskConical, LayoutGrid, LibraryBig, LogOut, Menu, Plug, Search, Settings2, UsersRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router'
import { repository, sessionRepository } from './data/repository'
import type { RunCommand } from './data/repository'
import type { Person, Workspace } from './data/model'
import { Catalog, ResourceDetail } from './features/Catalog'
import { Manage } from './features/Manage'
import { Directory, Overview } from './features/Workspace'
import { Integrations, MyAgent } from './features/Personal'
import { SignIn } from './features/SignIn'
import { Empty } from './ui'

const navigation = [
  { to: '/', label: 'Home', icon: LayoutGrid },
  { to: '/resources', label: 'My Resources', icon: LibraryBig },
  { to: '/people', label: 'People', icon: UsersRound },
  { to: '/agent', label: 'My Agent', icon: Bot },
  { to: '/integrations', label: 'Integrations', icon: Plug },
]
const manage = { to: '/manage', label: 'Administration', icon: Settings2 }

function Shell({ children, person, signOut }: { children: ReactNode; person: Person; signOut: () => void }) {
  const location = useLocation()
  const navigate = useNavigate()
  const search = useRef<HTMLInputElement>(null)
  const profile = useRef<HTMLDetailsElement>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const page = [...navigation, manage].find((item) => item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to))
  const subpage = location.pathname.startsWith('/resources/')

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault()
        search.current?.focus()
      }
      if (event.key === 'Escape') {
        setMobileOpen(false)
        if (profile.current) profile.current.open = false
      }
    }
    function closeProfile(event: PointerEvent) {
      if (event.target instanceof Node && !profile.current?.contains(event.target) && profile.current) profile.current.open = false
    }
    window.addEventListener('keydown', keydown)
    document.addEventListener('pointerdown', closeProfile)
    return () => {
      window.removeEventListener('keydown', keydown)
      document.removeEventListener('pointerdown', closeProfile)
    }
  }, [])

  function searchCatalog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = search.current?.value.trim()
    navigate(query ? `/resources?q=${encodeURIComponent(query)}` : '/resources')
    search.current?.blur()
    setMobileOpen(false)
  }

  return <div className="app-shell">
    <a href="#main" className="skip-link">Skip to content</a>
    {mobileOpen && <button type="button" className="nav-overlay" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`} id="workspace-sidebar">
      <Link className="brand" to="/" onClick={() => setMobileOpen(false)}><img src="/favicon.svg" alt="" width="38" height="38" /><span>ComHub</span></Link>
      <nav className="sidebar-nav" aria-label="Workspace">
        <p>Workspace</p>
        {navigation.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMobileOpen(false)}><Icon size={18} aria-hidden />{label}</NavLink>)}
        {person.admin && <><p>Workspace settings</p><NavLink to={manage.to} onClick={() => setMobileOpen(false)}><Settings2 size={18} aria-hidden />{manage.label}</NavLink></>}
      </nav>
      <div className="sidebar-note">
        <span className="icon-tile mint"><FlaskConical size={16} aria-hidden /></span>
        <div><strong>Demo workspace</strong><small>Data stays in this browser.</small></div>
      </div>
    </aside>
    <div className="app-content">
      <header className="topbar">
        <button className="icon-button mobile-menu" type="button" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} aria-controls="workspace-sidebar" onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <span>Workspace</span><ChevronRight size={14} aria-hidden />
          {subpage ? <><Link to="/resources">My Resources</Link><ChevronRight size={14} aria-hidden /><strong>Details</strong></> : <strong>{page?.label ?? 'Page not found'}</strong>}
        </nav>
        <form className="global-search search-field" role="search" onSubmit={searchCatalog}>
          <Search size={17} aria-hidden /><input ref={search} aria-label="Search workspace" placeholder="Search workspace…" /><kbd aria-hidden>⌘ K</kbd>
        </form>
        <details className="profile" ref={profile}>
          <summary aria-label={`Account menu for ${person.name}`}><span className="avatar">{person.initials}</span><span className="profile-text"><strong>{person.name}</strong><small>{person.role}</small></span><ChevronDown size={15} aria-hidden /></summary>
          <div className="profile-options">
            <span className="account-email">{person.email}</span>
            <button onClick={signOut}><span>Sign out</span><LogOut size={16} aria-hidden /></button>
          </div>
        </details>
      </header>
      <main id="main" className="content" tabIndex={-1}>{children}</main>
    </div>
  </div>
}

export default function App() {
  const [session, setSession] = useState<string | null>()
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    sessionRepository.current().then(setSession).catch(() => setError('ComHub could not open a demo session in this browser.'))
  }, [])

  async function signIn(email: string) {
    const id = await sessionRepository.signIn(email)
    const next = location.state?.returnTo
    setSession(id)
    navigate(typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/', { replace: true })
  }

  async function signOut() {
    try {
      await sessionRepository.signOut()
      setSession(null)
      navigate('/login', { replace: true })
    } catch {
      setError('ComHub could not clear the demo session. Check your browser storage settings.')
    }
  }

  if (error || session === undefined) return <div className="loading" role="status">{error || 'Opening ComHub…'}</div>
  if (!session) {
    if (location.pathname === '/login') return <SignIn signIn={signIn} />
    return <Navigate to="/login" replace state={{ returnTo: location.pathname + location.search }} />
  }
  if (location.pathname === '/login') return <Navigate to="/" replace />

  return <WorkspaceApp key={session} personId={session} signOut={() => void signOut()} />
}

function WorkspaceApp({ personId, signOut }: { personId: string; signOut: () => void }) {
  const [workspace, setWorkspace] = useState<Workspace>()
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState<{ message: string; error?: boolean }>()
  const location = useLocation()

  useEffect(() => {
    let active = true
    repository.load().then((data) => {
      if (active) setWorkspace(data)
    }).catch(() => {
      if (active) setLoadError('ComHub could not read the demo workspace in this browser.')
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(undefined), 4500)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const person = workspace?.people.find((member) => member.id === personId)
  if (!workspace || !person) return <div className="loading" role="status">{loadError || 'Loading workspace…'}</div>

  const run: RunCommand = async (command, success) => {
    try {
      setWorkspace(await repository.dispatch(person.id, command))
      if (success) setNotice({ message: success })
    } catch (problem) {
      setNotice({ message: problem instanceof Error ? problem.message : 'Unable to save this change.', error: true })
      throw problem
    }
  }

  return <Shell person={person} signOut={signOut}>
    <Routes>
      <Route path="/" element={<Overview workspace={workspace} person={person} />} />
      <Route path="/resources" element={<Catalog workspace={workspace} person={person} />} />
      <Route path="/resources/:id" element={<ResourceDetail key={location.pathname} workspace={workspace} person={person} run={run} />} />
      <Route path="/people" element={<Directory workspace={workspace} />} />
      <Route path="/agent" element={<MyAgent workspace={workspace} person={person} run={run} />} />
      <Route path="/integrations" element={<Integrations workspace={workspace} person={person} run={run} />} />
      <Route path="/catalog" element={<Navigate to="/resources" replace />} />
      <Route path="/directory" element={<Navigate to="/people" replace />} />
      <Route path="/access" element={<Navigate to="/resources?view=requests" replace />} />
      <Route path="/manage" element={person.admin ? <Manage workspace={workspace} run={run} /> : <Empty title="Management access required" description="Sign in with a workspace administrator account to manage access." />} />
      <Route path="*" element={<div className="panel"><Empty title="Page not found" description="Use the navigation to return to the workspace." /></div>} />
    </Routes>
    {notice && <div className={`toast ${notice.error ? 'toast-error' : ''}`} role={notice.error ? 'alert' : 'status'}>
      {notice.error ? <CircleAlert size={18} /> : <CircleCheck size={18} />}{notice.message}
      <button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice(undefined)}><X size={16} /></button>
    </div>}
  </Shell>
}
