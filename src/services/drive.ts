import { getApiUrl } from './api'

export const driveFolderType = 'application/vnd.google-apps.folder'
export const driveScope = 'https://www.googleapis.com/auth/drive'
export const maxDriveUpload = 50 * 1024 * 1024

export type DriveFile = {
  id: string
  name: string
  mimeType: string
  size?: string
  modifiedTime?: string
  webViewLink?: string
  owners?: { displayName?: string }[]
  capabilities?: { canAddChildren?: boolean; canRename?: boolean; canTrash?: boolean; canModifyContent?: boolean; canDownload?: boolean }
}
export type DrivePage = { files?: DriveFile[]; nextPageToken?: string }

export class DriveConsentRequired extends Error {}

async function request(token: string, path: string, options: RequestInit = {}) {
  const response = await fetch(getApiUrl(`drive/${path}`), {
    ...options,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, ...options.headers },
  })
  if (response.ok) return response
  if (response.status === 428) throw new DriveConsentRequired('Authorize Google Drive to continue.')
  if (response.status === 401) throw new Error('Sign in again to access Google Drive.')
  const problem = await response.json().catch(() => null)
  throw new Error(typeof problem?.detail === 'string' ? problem.detail : `Google Drive request failed (${response.status}).`)
}

export async function connectDrive(token: string, refreshToken: string, signal: AbortSignal) {
  await request(token, 'connection', {
    method: 'POST', body: JSON.stringify({ refreshToken }), headers: { 'Content-Type': 'application/json' }, signal,
  })
}

export async function listDriveFiles(token: string, folderId: string, name: string, mimeType: string, cursor: string, signal: AbortSignal): Promise<DrivePage> {
  const query = new URLSearchParams({ folderId, name, mimeType, cursor })
  return (await request(token, `files?${query}`, { signal })).json()
}

export async function saveDriveFile(token: string, id: string | undefined, body: FormData) {
  await request(token, id ? `files/${encodeURIComponent(id)}` : 'files', { method: id ? 'PUT' : 'POST', body })
}

export async function trashDriveFile(token: string, id: string) {
  await request(token, `files/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export async function previewDriveFile(token: string, id: string, signal: AbortSignal) {
  return (await request(token, `files/${encodeURIComponent(id)}/preview`, { signal })).blob()
}
