import { aiModelsAgentsResource } from '../features/ai-models-agents/resource'
import { applicationsResource } from '../features/applications/resource'
import { dataResource } from '../features/data/resource'
import { infrastructureResource } from '../features/infrastructure/resource'
import { integrationServicesResource } from '../features/integration-services/resource'
import { knowledgeResource } from '../features/knowledge/resource'
import { peopleOrganizationResource } from '../features/people-organization/resource'
import { toolsCapabilitiesResource } from '../features/tools-capabilities/resource'
import type { ResourceArea } from '../types/resource'

export const resourceAreas: Record<ResourceArea, string> = {
  company: 'Company',
  'data-ai': 'Data & AI',
  platform: 'Platform',
}

export const resourceModules = {
  [peopleOrganizationResource.slug]: peopleOrganizationResource,
  [applicationsResource.slug]: applicationsResource,
  [knowledgeResource.slug]: knowledgeResource,
  [dataResource.slug]: dataResource,
  [aiModelsAgentsResource.slug]: aiModelsAgentsResource,
  [toolsCapabilitiesResource.slug]: toolsCapabilitiesResource,
  [infrastructureResource.slug]: infrastructureResource,
  [integrationServicesResource.slug]: integrationServicesResource,
}

export type ResourceSlug = keyof typeof resourceModules

export const resourceSlugs = Object.keys(resourceModules) as ResourceSlug[]

export function isResourceSlug(value: unknown): value is ResourceSlug {
  return typeof value === 'string' && Object.hasOwn(resourceModules, value)
}
