import { navigation } from '@/constants/navigation'

export function wikiHref(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString()
  return `?${query}`
}

export function wikiTitle(slug: string) {
  return (slug.split('/').at(-1) ?? slug).replaceAll('-', ' ')
}

export function workspaceHref(workspaceId?: string) {
  return workspaceId ? `${navigation.knowledge.path}/${encodeURIComponent(workspaceId)}` : navigation.knowledge.path
}
