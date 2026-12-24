export const agentCategories = ['Productivity', 'Research', 'Support', 'Operations'] as const

export interface RegisteredAgent {
  name: string
  description: string
  category: typeof agentCategories[number]
  capabilities: string[]
  version: string
  registryAvailability: 'Listed' | 'Restricted'
}

export const agents: RegisteredAgent[] = [
  { name: 'Workspace Assistant', description: 'Helps teams locate internal tools and navigate daily processes.', category: 'Productivity', capabilities: ['Resource discovery', 'Summarization'], version: '1.2', registryAvailability: 'Listed' },
  { name: 'Research Companion', description: 'Helps teams find relevant reference material and organize findings.', category: 'Research', capabilities: ['Knowledge search', 'Citation drafting'], version: '0.9', registryAvailability: 'Listed' },
  { name: 'Support Triage', description: 'Classifies incoming service requests and identifies likely owners.', category: 'Support', capabilities: ['Classification', 'Routing suggestions'], version: '1.0', registryAvailability: 'Listed' },
  { name: 'Operations Reviewer', description: 'Reviews operational handoffs against established checklists.', category: 'Operations', capabilities: ['Checklist review', 'Document comparison'], version: '0.8', registryAvailability: 'Restricted' },
]
