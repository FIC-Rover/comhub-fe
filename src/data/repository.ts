import { canDiscover, canRead, grantStatus, sourceLink } from './model'
import type { PersonalAgent, ResourceInput, Workspace } from './model'
import { integrations, seed } from './seed'

export type WorkspaceCommand =
  | { type: 'save-resource'; id?: string; resource: ResourceInput }
  | { type: 'toggle-saved'; resourceId: string }
  | { type: 'request-access'; resourceId: string; reason: string }
  | { type: 'review-request'; id: string; decision: 'Approved' | 'Declined'; expiresAt?: string }
  | { type: 'grant-access'; principalId: string; resourceId: string; expiresAt?: string }
  | { type: 'revoke-access'; id: string }
  | { type: 'save-agent'; settings: PersonalAgent }
  | { type: 'configure-integration'; integrationId: string; model?: string }
  | { type: 'disconnect-integration'; integrationId: string }

interface WorkspaceRepository {
  load(): Promise<Workspace>
  dispatch(actorId: string, command: WorkspaceCommand): Promise<Workspace>
}

const storageKey = 'comhub.workspace.v2'
const sessionKey = 'comhub.demo-session'

export const sessionRepository = {
  async current(): Promise<string | null> {
    const id = sessionStorage.getItem(sessionKey)
    return seed.people.some((person) => person.id === id) ? id : null
  },
  async signIn(email: string): Promise<string> {
    const person = seed.people.find((item) => item.email === email.trim().toLowerCase())
    if (!person) throw new Error('Use one of the listed demo accounts or a demo work email from People.')
    sessionStorage.setItem(sessionKey, person.id)
    return person.id
  },
  async signOut(): Promise<void> {
    sessionStorage.removeItem(sessionKey)
  },
}

function readWorkspace(): Workspace {
  const saved = localStorage.getItem(storageKey)
  return saved ? JSON.parse(saved) as Workspace : structuredClone(seed)
}

function addGrant(workspace: Workspace, principalId: string, resourceId: string, expiresAt?: string) {
  const principal = workspace.people.find((item) => item.id === principalId)
  const resource = workspace.resources.find((item) => item.id === resourceId && item.status === 'Published')
  if (!principal || !resource) throw new Error('Select an identity and a published resource.')
  if (resource.visibility === 'Workspace') {
    throw new Error('This resource is already readable by workspace members.')
  }
  if (workspace.grants.some((grant) => grant.principalId === principalId && grant.resourceId === resourceId && grantStatus(grant) === 'Active')) {
    throw new Error('This identity already has an active grant.')
  }
  if (expiresAt && Date.parse(expiresAt) <= Date.now()) throw new Error('Choose an expiration date in the future.')
  workspace.grants.unshift({ id: crypto.randomUUID(), principalId, resourceId, expiresAt })
  return `granted access to ${resource.title} for ${principal.name}.`
}

function applyCommand(workspace: Workspace, actorId: string, command: WorkspaceCommand) {
  const actor = workspace.people.find((person) => person.id === actorId)
  if (!actor) throw new Error('Choose a workspace member.')
  const log = (message: string) => {
    workspace.activity.unshift({ id: crypto.randomUUID(), date: new Date().toISOString(), message: `${actor.name} ${message}` })
  }

  if (command.type === 'toggle-saved' || command.type === 'request-access') {
    const resource = workspace.resources.find((item) => item.id === command.resourceId)
    if (!resource || !canDiscover(resource, actorId, workspace.grants)) throw new Error('This resource is unavailable.')

    if (command.type === 'toggle-saved') {
      const saved = workspace.saved[actorId] ?? []
      workspace.saved[actorId] = saved.includes(resource.id) ? saved.filter((id) => id !== resource.id) : [...saved, resource.id]
      return
    }

    if (canRead(resource, actorId, workspace.grants)) throw new Error('You already have access to this resource.')
    if (workspace.requests.some((request) => request.resourceId === resource.id && request.principalId === actorId && request.status === 'Pending')) {
      throw new Error('An access request is already pending.')
    }
    const reason = command.reason.trim()
    if (!reason) throw new Error('Enter a reason for your request.')
    workspace.requests.unshift({
      id: crypto.randomUUID(), resourceId: resource.id, principalId: actorId, reason, status: 'Pending', createdAt: new Date().toISOString(),
    })
    log(`requested access to ${resource.title}.`)
    return
  }

  if (command.type === 'save-agent') {
    const available = workspace.resources.filter((item) => canRead(item, actorId, workspace.grants))
    workspace.agents[actorId] = {
      resources: available.filter((item) => command.settings.resources.includes(item.id)).map((item) => item.id),
      peopleDirectory: command.settings.peopleDirectory,
    }
    return
  }

  if (command.type === 'configure-integration' || command.type === 'disconnect-integration') {
    const provider = integrations.find((item) => item.id === command.integrationId)
    if (!provider) throw new Error('Choose an available provider.')
    const connections = (workspace.connections[actorId] ?? []).filter((item) => item.integrationId !== provider.id)
    if (command.type === 'configure-integration') {
      if (provider.models && !provider.models.some((model) => model === command.model)) throw new Error('Choose a model preference.')
      connections.push({ integrationId: provider.id, model: provider.models ? command.model : undefined })
    }
    workspace.connections[actorId] = connections
    return
  }

  if (!actor.admin) throw new Error('A workspace admin must make this change.')

  switch (command.type) {
    case 'save-resource': {
      const index = workspace.resources.findIndex((item) => item.id === command.id)
      if (command.id && index < 0) throw new Error('This resource is unavailable.')
      const title = command.resource.title.trim()
      const description = command.resource.description.trim()
      const source = command.resource.source.trim()
      if (!title || !description) throw new Error('Enter a title and summary.')
      if (source && !sourceLink(source)) throw new Error('Enter a source URL that begins with https:// or http://.')
      const resource = {
        ...command.resource, title, description, source,
        id: command.id ?? crypto.randomUUID(), updatedAt: new Date().toISOString(),
      }
      if (index < 0) workspace.resources.unshift(resource)
      else workspace.resources[index] = resource
      log(`${index < 0 ? 'added' : 'updated'} ${title}.`)
      break
    }
    case 'review-request': {
      const request = workspace.requests.find((item) => item.id === command.id)
      if (!request || request.status !== 'Pending') throw new Error('This request has already been reviewed.')
      const resource = workspace.resources.find((item) => item.id === request.resourceId)
      if (command.decision === 'Approved' && (!resource || !canRead(resource, request.principalId, workspace.grants))) {
        log(addGrant(workspace, request.principalId, request.resourceId, command.expiresAt))
      }
      request.status = command.decision
      log(`${command.decision.toLowerCase()} the access request for ${workspace.resources.find((item) => item.id === request.resourceId)?.title ?? 'a resource'}.`)
      break
    }
    case 'grant-access':
      log(addGrant(workspace, command.principalId, command.resourceId, command.expiresAt))
      break
    case 'revoke-access': {
      const grant = workspace.grants.find((item) => item.id === command.id)
      if (!grant || grantStatus(grant) !== 'Active') throw new Error('This grant is no longer active.')
      grant.revokedAt = new Date().toISOString()
      const resource = workspace.resources.find((item) => item.id === grant.resourceId)
      const principal = workspace.people.find((item) => item.id === grant.principalId)
      log(`revoked access to ${resource?.title ?? 'a resource'} for ${principal?.name ?? 'an identity'}.`)
      break
    }
  }
}

// Replace this adapter with authenticated API calls when the backend is ready.
export const repository: WorkspaceRepository = {
  async load() {
    if (!(await sessionRepository.current())) throw new Error('Sign in to open ComHub.')
    return readWorkspace()
  },
  async dispatch(actorId, command) {
    if (await sessionRepository.current() !== actorId) throw new Error('Your demo session has ended.')
    const workspace = readWorkspace()
    applyCommand(workspace, actorId, command)
    localStorage.setItem(storageKey, JSON.stringify(workspace))
    return workspace
  },
}

export type RunCommand = (command: WorkspaceCommand, success?: string) => Promise<void>
