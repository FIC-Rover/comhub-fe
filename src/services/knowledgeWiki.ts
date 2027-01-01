import { requestKnowledge } from './knowledge'
import type { KnowledgeAccess } from './knowledge'

export type WikiSummary = { slug: string; title: string; summary: string; type: string; category: string[] }
export type WikiOverview = { hasLibrary: boolean; enabled: boolean; autoGenerate: boolean; building: boolean; pages: WikiSummary[]; hasNextPage: boolean }
export type WikiArticle = {
  page: WikiSummary
  content: string
  notes: { title: string; content: string }[]
  sources: { id: string; title: string }[]
  related: { slug: string; title: string }[]
}
export type WikiBuild = { id: string; title: string; parseStatus: string; status: string; pagesDone: number; pagesTotal: number }
export type WikiBuilds = { documents: WikiBuild[]; hasNextPage: boolean }
export type WikiSource = { title: string; excerpts: string[]; hasNextPage: boolean }
export type WikiReference = { documentId: string; chunkId: string; title: string; excerpt: string }
export type WikiMessage = { id: string; role: 'user' | 'assistant'; content: string; references: WikiReference[] }

type WikiEvent =
  | { type: 'start'; data: { messageId: string } }
  | { type: 'answer'; data: { text: string } }
  | { type: 'references'; data: WikiReference[] }
  | { type: 'complete'; data: object }
  | { type: 'error'; data: { message: string } }

async function getWiki<T>(access: KnowledgeAccess, path: string, signal: AbortSignal): Promise<T> {
  return (await requestKnowledge(access, `wiki/${path}`, { signal })).json()
}

function postWiki(access: KnowledgeAccess, path: string, signal: AbortSignal, body?: object) {
  return requestKnowledge(access, `wiki/${path}`, {
    method: 'POST', signal,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
}

export function listWiki(access: KnowledgeAccess, page: number, query: string, source: string, signal: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), query })
  if (source) params.set('source', source)
  return getWiki<WikiOverview>(access, `pages?${params}`, signal)
}

export function readWiki(access: KnowledgeAccess, slug: string, signal: AbortSignal) {
  return getWiki<WikiArticle>(access, `article?${new URLSearchParams({ slug })}`, signal)
}

export function enableWiki(access: KnowledgeAccess, signal: AbortSignal) {
  return postWiki(access, 'enable', signal)
}

export function listWikiBuilds(access: KnowledgeAccess, page: number, signal: AbortSignal) {
  return getWiki<WikiBuilds>(access, `builds?page=${page}`, signal)
}

export function buildWiki(access: KnowledgeAccess, document: string, retry: boolean, signal: AbortSignal) {
  return postWiki(access, `builds/${encodeURIComponent(document)}?retry=${retry}`, signal)
}

export function readWikiSource(access: KnowledgeAccess, document: string, chunk: string, page: number, signal: AbortSignal) {
  const params = new URLSearchParams({ page: String(page) })
  if (chunk) params.set('chunk', chunk)
  return getWiki<WikiSource>(access, `sources/${encodeURIComponent(document)}?${params}`, signal)
}

export async function createWikiChat(access: KnowledgeAccess, signal: AbortSignal): Promise<{ id: string }> {
  return (await postWiki(access, 'conversations', signal)).json()
}

export function loadWikiChat(access: KnowledgeAccess, session: string, signal: AbortSignal) {
  return getWiki<WikiMessage[]>(access, `conversations/${encodeURIComponent(session)}`, signal)
}

export function stopWikiChat(access: KnowledgeAccess, session: string, messageId: string, signal: AbortSignal) {
  return postWiki(access, `conversations/${encodeURIComponent(session)}/stop`, signal, { messageId })
}

export async function askWiki(access: KnowledgeAccess, session: string, query: string, slug: string, signal: AbortSignal,
  onEvent: (event: WikiEvent) => void) {
  const response = await postWiki(access, `conversations/${encodeURIComponent(session)}`, signal, { query, slug })
  if (!response.body || !response.headers.get('content-type')?.includes('text/event-stream')) {
    throw new Error('The Wiki reply is unavailable.')
  }
  const stream = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  try {
    while (true) {
      const { value, done } = await stream.read()
      if (done) throw new Error('The Wiki reply was interrupted.')
      buffer += value
      const frames = buffer.split(/\r?\n\r?\n/)
      buffer = frames.pop() ?? ''
      for (const frame of frames) {
        const lines = frame.split(/\r?\n/)
        const type = lines.find(line => line.startsWith('event:'))?.slice(6).trim()
        const data = lines.filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n')
        if (!type || !data) continue
        const event = { type, data: JSON.parse(data) } as WikiEvent
        if (event.type === 'error') throw new Error(event.data.message)
        onEvent(event)
        if (event.type === 'complete') return
      }
    }
  } finally {
    await stream.cancel().catch(() => {})
    stream.releaseLock()
  }
}
