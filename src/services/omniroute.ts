import { getApiUrl } from './api'

export type OmniRouteModel = { id: string; provider: string }
export type OmniRouteKey = {
  id: string
  name: string
  active: boolean
  allowedModels: string[]
  expiresAt: string | null
}
export type OmniRouteKeyInput = { name: string; modelIds: string[]; expiresAt: string | null }
export type IssuedOmniRouteKey = { id: string; apiKey: string; baseUrl: string }

async function request(token: string, path: string, options: RequestInit = {}) {
  const response = await fetch(getApiUrl(`omniroute/${path}`), {
    ...options,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body && { 'Content-Type': 'application/json' }),
    },
  })
  if (response.ok) return response
  if (response.status === 401 || response.status === 403) {
    throw new Error('Your session could not access OmniRoute. Sign in again to continue.')
  }

  const problem = await response.json().catch(() => null)
  throw new Error(typeof problem?.detail === 'string' ? problem.detail : `Request failed (${response.status}).`)
}

export async function listOmniRouteKeys(token: string, signal: AbortSignal): Promise<OmniRouteKey[]> {
  return (await request(token, 'keys', { signal })).json()
}

export async function listOmniRouteModels(token: string, signal: AbortSignal): Promise<OmniRouteModel[]> {
  return (await request(token, 'catalog', { signal })).json()
}

export async function createOmniRouteKey(token: string, input: OmniRouteKeyInput): Promise<IssuedOmniRouteKey> {
  return (await request(token, 'keys', { method: 'POST', body: JSON.stringify(input) })).json()
}

export async function updateOmniRouteKey(token: string, id: string, input: OmniRouteKeyInput) {
  await request(token, `keys/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input) })
}

export async function revokeOmniRouteKey(token: string, id: string) {
  await request(token, `keys/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
