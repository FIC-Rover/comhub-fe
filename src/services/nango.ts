import { getApiUrl } from './api'

export type NangoIntegration = { id: string; name: string | null; provider: string; missingFields?: string[] | null }
export type NangoConnection = { connectionId: string; integrationId: string; provider: string; createdAt: string | null }

async function request<T>(path: string, token: string, signal: AbortSignal, method = 'GET'): Promise<T> {
  const response = await fetch(getApiUrl(`nango/${path}`), {
    method,
    signal,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (response.status === 401 || response.status === 403) {
    throw new Error('Sign in again to access your integrations.')
  }
  if (response.status === 404 && method === 'POST') throw new Error('This integration is unavailable. Refresh the list.')
  if (response.status === 409 && method === 'POST') throw new Error('Complete the integration setup in Nango, then refresh.')
  if (response.status === 503) throw new Error('Nango integrations are unavailable. Check the Nango configuration.')
  if (!response.ok) throw new Error(`Nango request failed (${response.status}).`)
  return response.json()
}

export function listNangoIntegrations(token: string, signal: AbortSignal) {
  return request<NangoIntegration[]>('integrations', token, signal)
}

export function listNangoConnections(token: string, signal: AbortSignal) {
  return request<NangoConnection[]>('connections', token, signal)
}

export async function createNangoConnectLink(token: string, integrationId: string, signal: AbortSignal) {
  const query = new URLSearchParams({ integrationId })
  const { connectUrl } = await request<{ connectUrl: string }>(`connect-sessions?${query}`, token, signal, 'POST')
  const url = new URL(connectUrl)
  if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Nango returned an invalid connect link.')
  return url.href
}
