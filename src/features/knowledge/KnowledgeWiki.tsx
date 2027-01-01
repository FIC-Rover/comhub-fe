import type { KnowledgeAccess } from '@/services/knowledge'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookOpen, FileText, MessageCircle } from 'lucide-react'
import { Button, Card, SearchInput } from '@/components/Ui'
import { enableWiki, listWiki, readWiki, readWikiSource } from '@/services/knowledgeWiki'
import type { WikiArticle, WikiOverview, WikiSource } from '@/services/knowledgeWiki'
import { WikiPagination } from './WikiBuilds'
import { WikiChat } from './WikiChat'
import { WikiMarkdown } from './WikiMarkdown'
import { wikiHref, wikiTitle } from './wikiLinks'
import styles from './KnowledgeWiki.module.css'

export function KnowledgeWiki({ access, user }: { access: KnowledgeAccess; user: string }) {
  const [params] = useSearchParams()
  const slug = params.get('article') ?? ''
  const source = params.get('source') ?? ''
  const document = params.get('document') ?? ''
  const chunk = params.get('chunk') ?? ''
  const [result, setResult] = useState<WikiOverview>()
  const [error, setError] = useState('')
  const [enabledError, setEnabledError] = useState('')
  const [enabling, setEnabling] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [useArticle, setUseArticle] = useState(false)
  const [article, setArticle] = useState<WikiArticle>()
  const focused = article?.page.slug === slug ? article.page : null

  useEffect(() => {
    const controller = new AbortController()
    let timer: number
    async function load() {
      try {
        const data = await listWiki(access, page, query, source, controller.signal)
        if (controller.signal.aborted) return
        setResult(data)
        setError('')
        if (data.building) timer = window.setTimeout(load, 4000)
      } catch (failure) {
        if (!controller.signal.aborted) setError((failure as Error).message)
      }
    }
    timer = window.setTimeout(load, query ? 250 : 0)
    return () => { controller.abort(); window.clearTimeout(timer) }
  }, [access, page, query, source, refresh])

  async function enable() {
    setEnabling(true)
    setEnabledError('')
    try {
      await enableWiki(access, AbortSignal.timeout(30000))
      setRefresh(current => current + 1)
    } catch (failure) {
      setEnabledError((failure as Error).message)
    } finally {
      setEnabling(false)
    }
  }

  return <div className={styles.stack}>
    <div className={styles.bar}>
      <div>
        <h2>{access.workspaceId ? 'Workspace Wiki' : 'Personal Wiki'}</h2>
        {result?.building && <p role="status">Updating Wiki from your documents…</p>}
      </div>
      <div className={styles.actions}>
        <Button onClick={() => setRefresh(current => current + 1)}>Refresh</Button>
        <Button disabled={!result?.enabled || (!result.pages.length && !focused && !chatOpen && !query && !source)}
          onClick={() => { setUseArticle(false); setChatOpen(open => !open) }} aria-expanded={chatOpen}><MessageCircle size={16} /> Ask Wiki</Button>
      </div>
    </div>
    {error && <p role="alert">{error}</p>}
    {!result && !error && <p role="status">Loading Wiki…</p>}
    {result && !result.enabled && <Card className={styles.stack}>
      <BookOpen aria-hidden="true" />
      <h2>{result.hasLibrary ? 'Enable your Wiki' : 'Build your personal Wiki'}</h2>
      {result.hasLibrary ? <>
        <p>Enable Wiki, then generate pages for existing files from Documents.</p>
        <div><Button disabled={enabling} onClick={() => void enable()}>{enabling ? 'Enabling…' : 'Enable Wiki'}</Button></div>
        {enabledError && <p role="alert">{enabledError}</p>}
      </> : <><p>Upload a source document to generate your first Wiki pages.</p><Link to={wikiHref({ view: 'documents' })}>Upload documents</Link></>}
    </Card>}
    {result?.enabled && !result.autoGenerate && <Card className={styles.stack}>
      <p>Automatic Wiki generation is paused.</p>
      <div><Button disabled={enabling} onClick={() => void enable()}>{enabling ? 'Enabling…' : 'Enable automatic generation'}</Button></div>
      {enabledError && <p role="alert">{enabledError}</p>}
    </Card>}
    {result?.enabled && <div className={styles.layout}>
      <Card className={styles.directory}>
        <h3>Wiki pages</h3>
        <SearchInput label="Search Wiki" value={query} onChange={value => { setQuery(value); setPage(1) }} />
        {source && <Link to={wikiHref()}>Clear document filter</Link>}
        <nav aria-label="Wiki pages">
          {result.pages.map(item => <Link key={item.slug} aria-current={slug === item.slug ? 'page' : undefined}
            to={wikiHref({ article: item.slug, ...(source && { source }) })}>
            <span>{item.title}</span>
            <small>{item.category.join(' / ') || item.type}</small>
          </Link>)}
        </nav>
        {!result.pages.length && <p>{query ? 'No matching pages.' : 'No published pages yet.'}</p>}
        <WikiPagination page={page} hasNext={result.hasNextPage} onChange={setPage} />
      </Card>
      <div className={chatOpen ? styles.readerWithChat : styles.reader}>
        {document ? <SourceReader key={`${document}/${chunk}`} access={access} document={document} chunk={chunk} />
          : slug ? <ArticleReader key={slug} access={access} slug={slug} onRead={setArticle} onAsk={() => { setUseArticle(true); setChatOpen(true) }} />
          : <Card className={styles.stack}>
            <h2>{result.pages.length ? 'Browse your Wiki' : result.building ? 'Building Wiki pages' : 'Your Wiki is empty'}</h2>
            <p>{result.pages.length ? 'Open a page to read it, follow related topics and inspect its sources.'
              : result.building ? 'New pages appear here as WeKnora publishes them.'
              : 'Check generation progress or add source documents.'}</p>
            {!result.pages.length && <Link to={wikiHref({ view: 'documents' })}>Open documents</Link>}
          </Card>}
        {chatOpen && <WikiChat access={access} storageKey={`comhub:wiki-chat:${user}:${access.workspaceId ?? 'personal'}`} article={focused} useArticle={useArticle} setUseArticle={setUseArticle} close={() => setChatOpen(false)} />}
      </div>
    </div>}
  </div>
}

function ArticleReader({ access, slug, onRead, onAsk }: {
  access: KnowledgeAccess; slug: string; onRead: (article: WikiArticle) => void; onAsk: () => void
}) {
  const [article, setArticle] = useState<WikiArticle>()
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    readWiki(access, slug, controller.signal).then(data => {
      if (controller.signal.aborted) return
      setArticle(data)
      onRead(data)
    }).catch(failure => {
      if (!controller.signal.aborted) setError((failure as Error).message)
    })
    return () => controller.abort()
  }, [access, slug, onRead])

  if (!article) return <Card>{error ? <p role="alert">{error}</p> : <p role="status">Loading Wiki page…</p>}</Card>

  return <Card className={styles.stack}>
    <div className={styles.bar}>
      <h2>{article.page.title}</h2>
      <Button onClick={onAsk}><MessageCircle size={16} /> Ask about this page</Button>
    </div>
    <WikiMarkdown content={article.content.startsWith(`# ${article.page.title}\n`)
      ? article.content.slice(article.page.title.length + 3).trimStart() : article.content} />
    {!!article.notes.length && <section className={styles.links}><h3>Notes by source</h3>
      {article.notes.map((note, index) => <details key={index}>
        <summary>{note.title || 'Source notes'}</summary><WikiMarkdown content={note.content} />
      </details>)}
    </section>}
    {!!article.sources.length && <section className={styles.links}><h3>Source documents</h3>
      {article.sources.map(ref => <Link key={ref.id} to={wikiHref({ document: ref.id, article: slug })}>
        <FileText size={15} /> {ref.title || `Document ${ref.id.slice(0, 8)}`}
      </Link>)}
    </section>}
    {!!article.related.length && <section className={styles.links}><h3>Linked from</h3>
      {article.related.map(ref => <Link key={ref.slug} to={wikiHref({ article: ref.slug })}>{ref.title || wikiTitle(ref.slug)}</Link>)}
    </section>}
  </Card>
}

function SourceReader({ access, document, chunk }: { access: KnowledgeAccess; document: string; chunk: string }) {
  const [params] = useSearchParams()
  const [page, setPage] = useState(1)
  const [source, setSource] = useState<WikiSource>()
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    readWikiSource(access, document, chunk, page, controller.signal).then(setSource).catch(failure => {
      if (!controller.signal.aborted) setError((failure as Error).message)
    })
    return () => controller.abort()
  }, [access, document, chunk, page])
  const article = params.get('article')

  return <Card className={styles.stack}>
    <div className={styles.bar}>
      <h2>{source?.title || 'Source document'}</h2>
      <Link to={wikiHref(article ? { article } : {})}>Back to Wiki</Link>
    </div>
    {error ? <p role="alert">{error}</p> : !source ? <p role="status">Loading source text…</p> : <>
      {source.excerpts.length ? source.excerpts.map((excerpt, index) => <div key={index} className={styles.excerpt}>
        <WikiMarkdown content={excerpt} />
      </div>) : <p>This document has no readable text excerpts yet.</p>}
      <WikiPagination page={page} hasNext={source.hasNextPage} onChange={next => { setSource(undefined); setError(''); setPage(next) }} />
    </>}
  </Card>
}
