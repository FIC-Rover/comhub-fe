import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, CodeXml, FlaskConical, Plug, Unplug } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import type { To } from 'react-router-dom'
import { Badge, Button, EmptyState, SearchInput } from '@/components/Ui'
import { matchesSearch } from '@/utils/matchesSearch'
import { mcpServers } from './mock'
import type { McpServer, McpTool } from './mock'
import styles from './ApplicationCatalog.module.css'

const initialConnections = mcpServers.filter(server => server.initiallyConnected).map(server => server.id)
const toolCount = mcpServers.reduce((total, server) => total + server.tools.length, 0)

function ConnectionBadge({ connected }: { connected: boolean }) {
  return <Badge tone={connected ? 'green' : 'neutral'}>{connected ? 'Connected' : 'Not connected'}</Badge>
}

function ToolDetails({ tool }: { tool: McpTool }) {
  return (
    <details className={styles.tool}>
      <summary className={styles.toolSummary}>
        <span className={styles.toolIcon}><CodeXml size={17} aria-hidden="true" /></span>
        <span className={styles.toolCopy}>
          <code>{tool.name}</code>
          <span>{tool.description}</span>
        </span>
        <ChevronRight className={styles.toolChevron} size={17} aria-hidden="true" />
      </summary>
      <div className={styles.examples}>
        <div><h4>Example input</h4><pre>{JSON.stringify(tool.exampleInput, null, 2)}</pre></div>
        <div><h4>Sample response</h4><pre>{JSON.stringify(tool.exampleOutput, null, 2)}</pre></div>
      </div>
    </details>
  )
}

function ServerDetail({ server, connected, backTo, onToggleConnection }: {
  server: McpServer
  connected: boolean
  backTo: To
  onToggleConnection: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className={styles.detailView}>
      <Link className={styles.backLink} to={backTo}>
        <ArrowLeft size={16} aria-hidden="true" /> All systems
      </Link>
      <section className={styles.detail} aria-labelledby="mcp-server-title">
        <header>
          <h2 id="mcp-server-title" ref={heading} tabIndex={-1}>{server.name}</h2>
          <p className={styles.owner}>Owned by {server.owner}</p>
          <p className={styles.serverDescription}>{server.description}</p>
        </header>

        <section className={styles.connection} aria-labelledby="mcp-connection-title">
          <div className={styles.connectionCopy}>
            <div className={styles.connectionTitle}>
              <h3 id="mcp-connection-title">Connection</h3>
              <ConnectionBadge connected={connected} />
            </div>
            <p>{connected ? 'A demo connection is active.' : 'Simulate connecting to this MCP server.'}</p>
          </div>
          <Button className={connected ? styles.disconnectButton : styles.connectButton} onClick={onToggleConnection}>
            {connected ? <Unplug size={16} aria-hidden="true" /> : <Plug size={16} aria-hidden="true" />}
            {connected ? 'Disconnect' : 'Connect'}
          </Button>
        </section>

        <section aria-labelledby="mcp-tools-title">
          <div className={styles.toolsHeader}>
            <h3 id="mcp-tools-title">Tools <span className={styles.count}>{server.tools.length}</span></h3>
            <Badge>Read-only</Badge>
          </div>
          <p className={styles.toolHint}>Expand a tool to see what it accepts and returns.</p>
          <div className={styles.toolList}>
            {server.tools.map(tool => <ToolDetails key={tool.name} tool={tool} />)}
          </div>
        </section>
      </section>
    </div>
  )
}

export function ApplicationCatalog() {
  const [query, setQuery] = useState('')
  const [connections, setConnections] = useState(initialConnections)
  const [announcement, setAnnouncement] = useState('')
  const [params] = useSearchParams()
  const previousServerId = useRef<string | undefined>(undefined)
  const selected = mcpServers.find(server => server.id === params.get('server'))
  const selectedId = selected?.id

  const visible = mcpServers.filter(server =>
    matchesSearch(query, server.name, server.description, server.owner,
      ...server.tools.flatMap(tool => [tool.name, tool.name.replaceAll('_', ' '), tool.description])),
  )

  useEffect(() => {
    const previousId = previousServerId.current
    previousServerId.current = selectedId
    if (!selectedId && previousId) {
      document.getElementById(`mcp-card-${previousId}`)?.focus()
    }
  }, [selectedId])

  function catalogUrl(serverId?: string) {
    const next = new URLSearchParams(params)
    if (serverId) next.set('server', serverId)
    else next.delete('server')
    return { search: next.toString() }
  }

  function toggleConnection(server: McpServer) {
    const isConnected = connections.includes(server.id)
    setConnections(current => isConnected ? current.filter(id => id !== server.id) : [...current, server.id])
    setAnnouncement(`${server.name} ${isConnected ? 'disconnected' : 'connected'} in this demo.`)
  }

  return (
    <div className={styles.catalog}>
      <div className={styles.demoNotice}>
        <FlaskConical size={17} aria-hidden="true" />
        <p><strong>Demo mode</strong> uses sample data and simulates connections.</p>
      </div>
      {selected ? (
        <ServerDetail
          key={selected.id}
          server={selected}
          connected={connections.includes(selected.id)}
          backTo={catalogUrl()}
          onToggleConnection={() => toggleConnection(selected)}
        />
      ) : (
        <section aria-labelledby="mcp-directory-title">
          <header className={styles.overview}>
            <div>
              <h2 id="mcp-directory-title">Available systems</h2>
              <p>Browse the Model Context Protocol (MCP) servers that give people and AI agents access to internal information.</p>
            </div>
            <dl className={styles.stats}>
              <div><dt>Systems</dt><dd>{mcpServers.length}</dd></div>
              <div><dt>Tools</dt><dd>{toolCount}</dd></div>
              <div><dt>Connected</dt><dd>{connections.length}</dd></div>
            </dl>
          </header>

          <div className={styles.toolbar}>
            <SearchInput label="Search systems or tools" value={query} onChange={setQuery} />
            <span className={styles.resultCount} role="status">
              {query.trim() && `${visible.length} of ${mcpServers.length} systems`}
            </span>
          </div>

          {visible.length > 0 ? (
            <ul className={styles.serverGrid}>
              {visible.map(server => (
                <li key={server.id}>
                  <Link id={`mcp-card-${server.id}`} to={catalogUrl(server.id)} className={styles.serverCard}>
                    <div className={styles.cardHeader}>
                      <h3>{server.name}</h3>
                      <ConnectionBadge connected={connections.includes(server.id)} />
                    </div>
                    <p>{server.description}</p>
                    <div className={styles.cardFooter}>
                      <span>{server.tools.length} tools</span>
                      <span className={styles.cardAction}>View details <ChevronRight size={16} aria-hidden="true" /></span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState description="Try a different system name or tool." />}
        </section>
      )}

      <span className={styles.srOnly} role="status">{announcement}</span>
    </div>
  )
}
