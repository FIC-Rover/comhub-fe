import type { ResourceSlug } from './resources'

export const paths = {
  home: '/',
  login: '/login',
  dashboard: '/dashboard',
  profile: '/profile',
  resources: '/resources',
} as const

export function resourcePath(slug: ResourceSlug) {
  return `${paths.resources}/${slug}`
}
