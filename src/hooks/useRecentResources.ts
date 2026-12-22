import { useEffect, useState } from 'react'
import type { ResourceSlug } from '../constants/resources'
import { readRecentResources, rememberResource, saveRecentResources } from '../store/recentResources'

export function useRecentResources(openResource: ResourceSlug | undefined) {
  const [recent, setRecent] = useState(readRecentResources)

  useEffect(() => {
    saveRecentResources(recent)
  }, [recent])

  if (openResource) {
    const updated = rememberResource(recent, openResource)
    if (updated !== recent) setRecent(updated)
  }

  return recent
}
