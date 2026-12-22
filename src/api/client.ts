const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL || '/api'

export async function requestJson<T>(path: `/${string}`, options?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl.replace(/\/+$/, '')}${path}`, options)

  if (!response.ok) {
    throw new Error(`API request failed (HTTP ${response.status})`)
  }

  return response.json() as Promise<T>
}
