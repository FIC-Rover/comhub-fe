import { getApiUrl } from './api'

export type KnowledgeAccess = { token: string; workspaceId?: string }
export type KnowledgeWorkspace = { id: string; name: string }

export type KnowledgeFile = { id: string; name: string; title: string; size: number; status: string; createdAt: string }
export type KnowledgePage = { name: string | null; files: KnowledgeFile[]; total: number; hasNextPage: boolean; nameNeedsSync: boolean }

export class KnowledgeConfigurationError extends Error {}

export async function requestKnowledge({ token, workspaceId }: KnowledgeAccess, path: string, options: RequestInit = {}) {
  const query = workspaceId ? new URLSearchParams({ workspaceId }) : null
  const scope = query ? `${path.includes('?') ? '&' : '?'}${query}` : ''
  const response = await fetch(getApiUrl(`knowledge/${path}${scope}`), {
    ...options,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })
  if (response.ok) return response
  if (response.status === 401) throw new Error('Sign in again to access Knowledge.')
  if (response.status === 413) throw new Error('This file exceeds the upload limit.')
  const problem = await response.json().catch(() => null)
  const message = typeof problem?.detail === 'string' ? problem.detail : `Knowledge request failed (${response.status}).`
  if (response.status === 503) throw new KnowledgeConfigurationError(message)
  throw new Error(message)
}

export async function listKnowledgeFiles(access: KnowledgeAccess, page: number, signal: AbortSignal): Promise<KnowledgePage> {
  return (await requestKnowledge(access, `files?page=${page}`, { signal })).json()
}

export async function syncKnowledgeName(access: KnowledgeAccess, signal: AbortSignal): Promise<{ name: string | null }> {
  return (await requestKnowledge(access, 'name', { method: 'POST', signal })).json()
}

export async function uploadKnowledgeFile(access: KnowledgeAccess, file: File, signal: AbortSignal) {
  const body = new FormData()
  body.append('file', file)
  await requestKnowledge(access, 'files', { method: 'POST', body, signal })
}

export async function listKnowledgeWorkspaces(token: string, signal: AbortSignal): Promise<KnowledgeWorkspace[]> {
  return (await requestKnowledge({ token }, 'workspaces', { signal })).json()
}

export async function createKnowledgeWorkspace(token: string, name: string, signal: AbortSignal): Promise<KnowledgeWorkspace> {
  return (await requestKnowledge({ token }, 'workspaces', {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }),
  })).json()
}
