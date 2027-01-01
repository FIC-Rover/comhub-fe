import type { KnowledgeAccess } from '@/services/knowledge'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card } from '@/components/Ui'
import { askWiki, createWikiChat, loadWikiChat, stopWikiChat } from '@/services/knowledgeWiki'
import type { WikiMessage } from '@/services/knowledgeWiki'
import { WikiMarkdown } from './WikiMarkdown'
import { wikiHref } from './wikiLinks'
import styles from './KnowledgeWiki.module.css'

export function WikiChat({ access, storageKey, article, useArticle, setUseArticle, close }: {
  access: KnowledgeAccess; storageKey: string; article: { slug: string; title: string } | null
  useArticle: boolean; setUseArticle: (value: boolean) => void; close: () => void
}) {
  const [session, setSession] = useState(() => sessionStorage.getItem(storageKey) ?? '')
  const [messages, setMessages] = useState<WikiMessage[]>([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(!!session)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [active, setActive] = useState('')
  const request = useRef<AbortController>(null)
  const end = useRef<HTMLDivElement>(null)
  const mounted = useRef(true)
  const scopeArticle = useArticle ? article : null

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; request.current?.abort() }
  }, [])

  useEffect(() => {
    const stored = sessionStorage.getItem(storageKey)
    if (!stored || !loading) return
    const controller = new AbortController()
    loadWikiChat(access, stored, controller.signal).then(setMessages).catch(failure => {
      if (!controller.signal.aborted) setError((failure as Error).message)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [storageKey, access, loading])

  useEffect(() => {
    if (sending) end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, sending])

  function reset() {
    sessionStorage.removeItem(storageKey)
    setSession('')
    setMessages([])
    setError('')
  }

  async function send(query: string) {
    query = query.trim()
    if (!query || request.current || loading) return
    const controller = new AbortController()
    request.current = controller
    setSending(true)
    setError('')
    try {
      let conversation = session
      if (!conversation) {
        conversation = (await createWikiChat(access, controller.signal)).id
        sessionStorage.setItem(storageKey, conversation)
        setSession(conversation)
      }
      setQuestion('')
      const reply: WikiMessage = { id: crypto.randomUUID(), role: 'assistant', content: '', references: [] }
      setMessages(current => [...current, { id: crypto.randomUUID(), role: 'user', content: query, references: [] }, reply])
      await askWiki(access, conversation, query, scopeArticle?.slug ?? '', controller.signal, event => {
        if (event.type === 'start') setActive(event.data.messageId)
        if (event.type === 'answer') {
          setMessages(current => current.map(message => message.id === reply.id
            ? { ...message, content: message.content + event.data.text } : message))
        }
        if (event.type === 'references') {
          setMessages(current => current.map(message => message.id === reply.id
            ? { ...message, references: event.data } : message))
        }
      })
    } catch (failure) {
      if (!controller.signal.aborted) setError((failure as Error).message)
    } finally {
      request.current = null
      if (mounted.current) { setSending(false); setActive('') }
    }
  }

  async function stop() {
    if (!request.current || !active) return
    try {
      await stopWikiChat(access, session, active, request.current.signal)
    } catch (failure) {
      if (request.current && !request.current.signal.aborted) setError((failure as Error).message)
    }
  }

  return <Card className={styles.chat}>
    <div className={styles.bar}><h2>Ask Wiki</h2><div className={styles.actions}>
      <Button disabled={sending || loading} onClick={reset}>New chat</Button>
      <Button onClick={close}>Close</Button>
    </div></div>
    <label className={styles.scope}>Search scope
      <select value={scopeArticle ? 'article' : 'wiki'} onChange={event => setUseArticle(event.target.value === 'article')}>
        {article && <option value="article">This page · {article.title}</option>}
        <option value="wiki">My Wiki</option>
      </select>
    </label>
    <div className={styles.messages} role="log" aria-label="Wiki conversation">
      {loading && <p role="status">Loading conversation…</p>}
      {!loading && !messages.length && <Button onClick={() => void send(scopeArticle
        ? 'Explain this Wiki page and cite the main sources.'
        : 'What are the main topics in my Wiki? Link to the relevant pages.')}>
        {scopeArticle ? 'Explain this page' : 'Explore my Wiki'}
      </Button>}
      {messages.map(message => <div key={message.id} className={message.role === 'user' ? styles.question : styles.answer}>
        {message.role === 'user' ? <p>{message.content}</p> : message.content
          ? <WikiMarkdown content={message.content} /> : sending ? <p>Looking through your Wiki…</p> : null}
        {!!message.references.length && <details>
          <summary>Sources ({message.references.length})</summary>
          {message.references.map((ref, index) => <div className={styles.reference} key={`${ref.chunkId}-${index}`}>
            <Link to={wikiHref({ document: ref.documentId, ...(ref.chunkId && { chunk: ref.chunkId }) })}>
              [{index + 1}] {ref.title || 'Source excerpt'}</Link>
            {ref.excerpt && <p>{ref.excerpt}</p>}
          </div>)}
        </details>}
      </div>)}
      <div ref={end} />
    </div>
    {error && <p role="alert">{error}</p>}
    <form className={styles.stack} onSubmit={event => { event.preventDefault(); void send(question) }}>
      <textarea aria-label="Ask a question about your Wiki" placeholder="Ask a question about your Wiki…"
        value={question} onChange={event => setQuestion(event.target.value)} maxLength={4000} rows={2} />
      <div className={styles.actions}>
        <Button type="submit" disabled={loading || sending || !question.trim()}>Send</Button>
        {sending && <Button disabled={!active} onClick={() => void stop()}>Stop</Button>}
      </div>
    </form>
  </Card>
}
