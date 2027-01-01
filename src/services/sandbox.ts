import { getApiUrl } from './api'

export type Sandbox = { sandboxId: string; expiresAt: string }

export async function createSandbox(token: string): Promise<Sandbox> {
  const response = await fetch(getApiUrl('sandboxes'), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  })

  if (response.status === 401 || response.status === 403) {
    throw new Error('Sign in again to create a sandbox.')
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof result?.detail === 'string' ? result.detail : `Sandbox creation failed (${response.status}).`)
  }
  if (typeof result?.sandboxId !== 'string' || !result.sandboxId.trim()) {
    throw new Error('The backend did not return a sandbox ID.')
  }
  if (typeof result.expiresAt !== 'string' || !Number.isFinite(Date.parse(result.expiresAt))) {
    throw new Error('The backend did not return a valid sandbox expiry.')
  }
  return { sandboxId: result.sandboxId, expiresAt: result.expiresAt }
}
