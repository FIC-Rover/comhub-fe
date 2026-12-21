export const categories = ['Documents', 'Tasks', 'Apps & Systems', 'Data & Reports'] as const

export type Category = (typeof categories)[number]
export type Visibility = 'Workspace' | 'Requestable' | 'Private'
export type ResourceStatus = 'Draft' | 'Published' | 'Archived'

export interface Resource {
  id: string
  title: string
  description: string
  category: Category
  owner: string
  source: string
  details: string
  visibility: Visibility
  status: ResourceStatus
  updatedAt: string
}

export type ResourceInput = Omit<Resource, 'id' | 'updatedAt'>

export interface Person {
  id: string
  name: string
  initials: string
  role: string
  team: string
  email: string
  admin?: boolean
}

export interface PersonalAgent {
  resources: string[]
  peopleDirectory: boolean
}

export interface Integration {
  id: string
  name: string
  purpose: string
  category: 'Data sources' | 'AI providers'
  models?: readonly string[]
}

export interface Connection {
  integrationId: string
  model?: string
}

export interface AccessRequest {
  id: string
  principalId: string
  resourceId: string
  reason: string
  status: 'Pending' | 'Approved' | 'Declined'
  createdAt: string
}

export interface AccessGrant {
  id: string
  principalId: string
  resourceId: string
  expiresAt?: string
  revokedAt?: string
}

export interface Activity {
  id: string
  message: string
  date: string
}

export interface Workspace {
  resources: Resource[]
  people: Person[]
  requests: AccessRequest[]
  grants: AccessGrant[]
  activity: Activity[]
  saved: Record<string, string[]>
  agents: Record<string, PersonalAgent>
  connections: Record<string, Connection[]>
}

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))

export function grantStatus(grant: AccessGrant) {
  if (grant.revokedAt) return 'Revoked'
  if (grant.expiresAt && Date.parse(grant.expiresAt) <= Date.now()) return 'Expired'
  return 'Active'
}

export function canRead(resource: Resource, principalId: string, grants: AccessGrant[]) {
  return resource.status === 'Published' && (
    resource.visibility === 'Workspace' ||
    grants.some((grant) => grant.resourceId === resource.id && grant.principalId === principalId && grantStatus(grant) === 'Active')
  )
}

export function canDiscover(resource: Resource, principalId: string, grants: AccessGrant[]) {
  return resource.status === 'Published' && (resource.visibility === 'Requestable' || canRead(resource, principalId, grants))
}

export function agentResources(workspace: Workspace, personId: string) {
  const selected = workspace.agents[personId]?.resources ?? []
  return workspace.resources.filter((resource) => selected.includes(resource.id) && canRead(resource, personId, workspace.grants))
}

export function sourceLink(value: string) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}
