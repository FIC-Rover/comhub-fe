import { getApiUrl } from './api'

export type RegistryKind = 'agents' | 'mcpservers' | 'skills' | 'prompts'
export type RegistrySpec = Record<string, unknown>
export type RegistryIdentity = { name: string; tag: string }
export type RegistryResource = {
  metadata: RegistryIdentity & { namespace?: string }
  spec: RegistrySpec
}
export type RegistryInput = RegistryIdentity & { spec: RegistrySpec }
type RegistryPage = { items: RegistryResource[]; nextCursor?: string }
type ApplyResult = { status: 'created' | 'configured' | 'unchanged' | 'staged' }

async function request(token: string, path: string, options: RequestInit = {}) {
  const response = await fetch(getApiUrl(`agent-registry/${path}`), {
    ...options,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body && { 'Content-Type': 'application/json' }),
    },
  })
  if (response.ok) return response
  if (response.status === 401 || response.status === 403) {
    throw new Error('Sign in again to access your registry.')
  }

  const problem = await response.json().catch(() => null)
  throw new Error(typeof problem?.detail === 'string' ? problem.detail : `Registry request failed (${response.status}).`)
}

function itemPath(kind: RegistryKind, { name, tag }: RegistryIdentity) {
  return `${kind}/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`
}

export async function listRegistryResources(
  token: string, kind: RegistryKind, cursor: string | undefined, signal: AbortSignal,
): Promise<RegistryPage> {
  const query = new URLSearchParams({ limit: '25' })
  if (cursor) query.set('cursor', cursor)
  return (await request(token, `${kind}?${query}`, { signal })).json()
}

export async function getRegistryResource(
  token: string, kind: RegistryKind, identity: RegistryIdentity, signal: AbortSignal,
): Promise<RegistryResource> {
  return (await request(token, itemPath(kind, identity), { signal })).json()
}

export async function applyRegistryResource(token: string, kind: RegistryKind, input: RegistryInput): Promise<ApplyResult> {
  return (await request(token, kind, { method: 'POST', body: JSON.stringify(input) })).json()
}

export async function deleteRegistryResource(token: string, kind: RegistryKind, identity: RegistryIdentity) {
  await request(token, itemPath(kind, identity), { method: 'DELETE' })
}
