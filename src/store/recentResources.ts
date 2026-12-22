import { isResourceSlug, type ResourceSlug } from '../constants/resources'
import { readSessionValue, writeSessionValue } from '../utils/sessionStorage'

const storageKey = 'comhub.recent-resources'
const recentLimit = 3

export function readRecentResources(): ResourceSlug[] {
  const stored = readSessionValue(storageKey)
  if (!stored) return []

  try {
    const value: unknown = JSON.parse(stored)
    return Array.isArray(value)
      ? [...new Set(value.filter(isResourceSlug))].slice(0, recentLimit)
      : []
  } catch {
    return []
  }
}

export function rememberResource(recent: ResourceSlug[], slug: ResourceSlug) {
  if (recent[0] === slug) return recent
  return [slug, ...recent.filter((item) => item !== slug)].slice(0, recentLimit)
}

export function saveRecentResources(recent: ResourceSlug[]) {
  writeSessionValue(storageKey, recent.length ? JSON.stringify(recent) : null)
}
