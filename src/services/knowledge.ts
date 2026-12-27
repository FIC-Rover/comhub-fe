import { getApiUrl } from './api'

export type KnowledgeFile = { id: string; name: string; title: string; size: number; status: string; createdAt: string }
export type KnowledgePage = { name: string | null; files: KnowledgeFile[]; total: number; hasNextPage: boolean; nameNeedsSync: boolean }

export class KnowledgeConfigurationError extends Error {}

async function request(token: string, path: string, options: RequestInit = {}) {
  const response = await fetch(getApiUrl(`knowledge/${path}`), {
    ...options,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (response.ok) return response
  if (response.status === 401) throw new Error('Sign in again to access Knowledge.')
  if (response.status === 413) throw new Error('This file exceeds the upload limit.')
  const problem = await response.json().catch(() => null)
  const message = typeof problem?.detail === 'string' ? problem.detail : `Knowledge request failed (${response.status}).`
  if (response.status === 503) throw new KnowledgeConfigurationError(message)
  throw new Error(message)
}

export async function listKnowledgeFiles(token: string, page: number, signal: AbortSignal): Promise<KnowledgePage> {
  return (await request(token, `files?page=${page}`, { signal })).json()
}

export async function syncKnowledgeName(token: string, signal: AbortSignal): Promise<{ name: string | null }> {
  return (await request(token, 'name', { method: 'POST', signal })).json()
}

export async function uploadKnowledgeFile(token: string, file: File, signal: AbortSignal) {
  const body = new FormData()
  body.append('file', file)
  await request(token, 'files', { method: 'POST', body, signal })
}
