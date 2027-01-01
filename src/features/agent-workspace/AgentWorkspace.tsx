import { useId, useRef, useState } from 'react'
import { ArrowUp, Check, ChevronDown, History, MessageSquarePlus, UsersRound } from 'lucide-react'
import { Card, SearchInput } from '@/components/Ui'
import { matchesSearch } from '@/utils/matchesSearch'
import { systemAgents } from './systemAgents'
import type { SystemAgent } from './systemAgents'
import styles from './AgentWorkspace.module.css'

function AgentPortrait({ agent, className = '' }: { agent: SystemAgent; className?: string }) {
  return (
    <span className={`${styles.portrait} ${className}`} aria-hidden="true">
      {agent.portrait
        ? <img src={agent.portrait} alt="" />
        : agent.name.split(/\s+/).slice(0, 2).map(word => word[0]).join('')}
    </span>
  )
}

export function AgentWorkspace() {
  const [agent, setAgent] = useState(systemAgents[0])
  const [query, setQuery] = useState('')
  const [directoryOpen, setDirectoryOpen] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const directoryId = useId()
  const historyId = useId()
  const historyTitleId = useId()
  const availabilityId = useId()
  const directoryToggle = useRef<HTMLButtonElement>(null)
  const composer = useRef<HTMLTextAreaElement>(null)
  const historyPanel = useRef<HTMLDivElement>(null)
  const matchingAgents = systemAgents.filter(item => matchesSearch(query, item.name, item.specialty, item.description))
  const draft = drafts[agent.id] ?? ''

  function selectAgent(item: SystemAgent) {
    setAgent(item)
    setDirectoryOpen(false)
    if (directoryToggle.current?.getClientRects().length) directoryToggle.current.focus()
  }

  function updateDraft(value: string) {
    setDrafts(current => ({ ...current, [agent.id]: value }))
  }

  return (
    <div className={styles.workspace}>
      <div className={styles.frame}>
        <button className={styles.directoryToggle} type="button" ref={directoryToggle} aria-expanded={directoryOpen}
          aria-controls={directoryId} onClick={() => setDirectoryOpen(open => !open)}>
          <UsersRound size={18} aria-hidden="true" /> Choose an agent <ChevronDown size={16} aria-hidden="true" />
        </button>

        <aside id={directoryId} className={styles.directory} data-open={directoryOpen} aria-label="System agents">
          <header className={styles.directoryHeader}>
            <h2>System agents</h2>
            <SearchInput label="Search agents" value={query} onChange={setQuery} />
          </header>
          {matchingAgents.length ? (
            <ul className={styles.agentList}>
              {matchingAgents.map(item => (
                <li key={item.id}>
                  <button type="button" className={styles.agentCard} data-tone={item.tone}
                    aria-pressed={item.id === agent.id} onClick={() => selectAgent(item)}>
                    <AgentPortrait agent={item} />
                    <span className={styles.agentLabel}><strong>{item.name}</strong><small>{item.specialty}</small></span>
                    {item.id === agent.id && <span className={styles.selected}><Check size={13} aria-hidden="true" /></span>}
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className={styles.noResults} role="status">No agents match your search.</p>}
        </aside>

        <Card className={styles.chat}>
          <header className={styles.chatHeader} data-tone={agent.tone}>
            <AgentPortrait agent={agent} />
            <div className={styles.chatIdentity}><h2>{agent.name}</h2><p>{agent.specialty}</p></div>
            <button className={styles.iconButton} type="button" popoverTarget={historyId}
              title="Chat history" aria-label="Chat history">
              <History size={18} aria-hidden="true" />
            </button>
            <button className={styles.iconButton} type="button" title="New chat" aria-label="New chat"
              onClick={() => { historyPanel.current?.hidePopover(); updateDraft(''); composer.current?.focus() }}>
              <MessageSquarePlus size={18} aria-hidden="true" />
            </button>
            <div className={styles.history} ref={historyPanel} id={historyId} popover="auto"
              role="region" aria-labelledby={historyTitleId}>
              <h3 id={historyTitleId}>Chat history</h3>
              <p>No conversations with {agent.name} yet.</p>
            </div>
          </header>

          <div className={styles.intro} data-tone={agent.tone}>
            <AgentPortrait agent={agent} className={styles.introPortrait} />
            <h3>{agent.mission}</h3>
            <p>{agent.description}</p>
          </div>

          <div className={styles.composerArea}>
            <div className={styles.composer}>
              <textarea ref={composer} value={draft} rows={2} maxLength={4000}
                aria-label={`Draft a message to ${agent.name}`} aria-describedby={availabilityId}
                placeholder={`Draft a message to ${agent.name}…`} onChange={event => updateDraft(event.target.value)} />
              <button className={styles.send} type="button" disabled aria-label="Send message" aria-describedby={availabilityId}>
                <ArrowUp size={20} aria-hidden="true" />
              </button>
            </div>
            <p className={styles.availability} id={availabilityId}>Messages can be sent once this agent is connected.</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
