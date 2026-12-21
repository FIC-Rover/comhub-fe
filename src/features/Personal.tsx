import { ArrowRight, Bot, Database, Plug, SlidersHorizontal, UsersRound } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { agentResources, canRead } from '../data/model'
import type { Integration, Person, Workspace } from '../data/model'
import type { RunCommand } from '../data/repository'
import { integrations } from '../data/seed'
import { CategoryIcon, Empty, FormError, Modal } from '../ui'

export function MyAgent({ workspace, person, run }: { workspace: Workspace; person: Person; run: RunCommand }) {
  const savedResources = agentResources(workspace, person.id)
  const savedIds = savedResources.map((item) => item.id)
  const savedPeople = workspace.agents[person.id]?.peopleDirectory ?? false
  const [selected, setSelected] = useState(savedIds)
  const [directory, setDirectory] = useState(savedPeople)
  const [busy, setBusy] = useState(false)
  const accessible = workspace.resources.filter((item) => canRead(item, person.id, workspace.grants))
  const dirty = selected.length !== savedIds.length || selected.some((id) => !savedIds.includes(id)) || directory !== savedPeople
  const providerConnections = (workspace.connections[person.id] ?? []).filter((item) => item.model)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    try {
      await run({ type: 'save-agent', settings: { resources: selected, peopleDirectory: directory } }, 'Agent scope saved.')
    } catch {
      // The workspace reports the failed operation.
    } finally {
      setBusy(false)
    }
  }

  return <>
    <header className="page-heading"><div><h1>My agent</h1><p>Choose which resources your personal agent can read on your behalf.</p></div></header>
    <div className="detail-grid">
      <section className="panel">
        <div className="panel-heading"><h2>Read permissions</h2><span className="pill lavender">Read only</span></div>
        <form onSubmit={save}>
          <label className="scope-row">
            <span className="icon-tile mint"><UsersRound size={18} aria-hidden /></span>
            <span><strong>People directory</strong><small>Names, teams, roles, and work contact details.</small></span>
            <input type="checkbox" checked={directory} onChange={(event) => setDirectory(event.target.checked)} />
          </label>
          {!accessible.length && <Empty title="No resources available to share" />}
          {accessible.map((item) => <label className="scope-row" key={item.id}>
            <CategoryIcon category={item.category} />
            <span><strong>{item.title}</strong><small>{item.category} · {item.owner}</small></span>
            <input type="checkbox" checked={selected.includes(item.id)} onChange={(event) => setSelected(event.target.checked ? [...selected, item.id] : selected.filter((id) => id !== item.id))} />
          </label>)}
          <div className="scope-footer"><span>{selected.length} selected</span><button className="button primary" disabled={!dirty || busy}>Save agent scope</button></div>
        </form>
      </section>
      <div className="side-panels">
        <section className="panel home-summary">
          <span className="icon-tile lavender"><Bot size={19} aria-hidden /></span>
          <h2>What your agent can read</h2>
          <p>{savedResources.length} saved {savedResources.length === 1 ? 'resource' : 'resources'}{savedPeople ? ' and the People directory' : ''}. Your agent’s scope follows your current access.</p>
        </section>
        <section className="panel home-summary">
          <span className="icon-tile blue"><SlidersHorizontal size={18} aria-hidden /></span>
          <h2>AI providers</h2>
          <p>{providerConnections.length ? providerConnections.map((item) => integrations.find((provider) => provider.id === item.integrationId)?.name).join(', ') : 'No provider preferences saved.'}</p>
          <Link className="text-link" to="/integrations">Open integrations <ArrowRight size={15} /></Link>
        </section>
      </div>
    </div>
  </>
}

export function Integrations({ workspace, person, run }: { workspace: Workspace; person: Person; run: RunCommand }) {
  const [selected, setSelected] = useState<Integration>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const connections = workspace.connections[person.id] ?? []
  const configured = connections.find((item) => item.integrationId === selected?.id)

  async function configure(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    const model = new FormData(event.currentTarget).get('model')?.toString()
    setBusy(true)
    setError('')
    try {
      await run({ type: 'configure-integration', integrationId: selected.id, model }, 'Integration preference saved.')
      setSelected(undefined)
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to save the integration.')
    } finally {
      setBusy(false)
    }
  }

  async function disconnect() {
    if (!selected) return
    setBusy(true)
    setError('')
    try {
      await run({ type: 'disconnect-integration', integrationId: selected.id }, 'Integration preference removed.')
      setSelected(undefined)
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to remove the integration.')
    } finally {
      setBusy(false)
    }
  }

  return <>
    <header className="page-heading"><div><h1>Integrations</h1><p>Choose sources for your workspace and providers for your agent.</p></div></header>
    <div className="integration-note"><Plug size={17} aria-hidden /><span>Demo workspace. Saved preferences are ready for future authorization and sync.</span></div>
    {(['Data sources', 'AI providers'] as const).map((category) => <section className="integration-section" key={category}>
      <h2>{category}</h2>
      <div className="integrations-grid">
        {integrations.filter((item) => item.category === category).map((item) => {
          const hasSetup = connections.some((connection) => connection.integrationId === item.id)
          const Icon = item.models ? Bot : Database
          return <article className="panel integration-card" key={item.id}>
            <div className="integration-top"><span className={`icon-tile ${item.models ? 'lavender' : 'mint'}`}><Icon size={18} aria-hidden /></span>{hasSetup && <span className="pill mint">Setup saved</span>}</div>
            <h3>{item.name}</h3>
            <p>{item.purpose}</p>
            <button className="button secondary small" onClick={() => { setSelected(item); setError('') }}>{hasSetup ? 'Edit setup' : 'Set up'} <span className="sr-only">{item.name}</span><ArrowRight size={14} /></button>
          </article>
        })}
      </div>
    </section>)}
    {selected && <Modal title={`Set up ${selected.name}`} onClose={() => setSelected(undefined)}>
      <p>{selected.models ? 'Save a model preference. Provider credentials will be managed by the backend.' : 'Save this source as a preference for your account. Authorization and syncing will be available with the backend.'}</p>
      <form className="form" onSubmit={configure}>
        {selected.models && <label>Model preference<select name="model" defaultValue={configured?.model}>{selected.models.map((model) => <option key={model}>{model}</option>)}</select></label>}
        <FormError message={error} />
        <div className="form-actions">
          {configured && <button type="button" className="button secondary" disabled={busy} onClick={() => void disconnect()}>Remove setup</button>}
          <button className="button primary" disabled={busy}>Save setup</button>
        </div>
      </form>
    </Modal>}
  </>
}
