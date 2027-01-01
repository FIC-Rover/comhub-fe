import { navigation } from '@/constants/navigation'
import { mcpServers } from '@/features/applications/mock'

interface ResourceSummary {
  label: string
  count: number
  path: string
  icon: typeof navigation[keyof typeof navigation]['icon']
  color: string
  detail: string
}

export const resourceSummary: ResourceSummary[] = [
  { label: 'Applications', count: mcpServers.length, path: navigation.applications.path, icon: navigation.applications.icon, color: '#58705b', detail: 'Internal MCP servers' },
  { label: 'Knowledge bases', count: 4, path: navigation.knowledge.path, icon: navigation.knowledge.icon, color: '#829b78', detail: 'Across four categories' },
  { label: 'AI models', count: 5, path: navigation.aiResources.path, icon: navigation.aiResources.icon, color: '#b8795a', detail: 'Across three providers' },
  { label: 'Registered agents', count: 4, path: navigation.agentEcosystem.path, icon: navigation.agentEcosystem.icon, color: '#c4a66a', detail: 'Listed in the sample catalog' },
]

interface DailyActivity {
  day: string
  events: number
}

export const resourceActivity: DailyActivity[] = [
  { day: 'Jun 5', events: 8 },
  { day: 'Jun 6', events: 12 },
  { day: 'Jun 7', events: 9 },
  { day: 'Jun 8', events: 19 },
  { day: 'Jun 9', events: 16 },
  { day: 'Jun 10', events: 26 },
  { day: 'Jun 11', events: 23 },
]

interface WorkspaceUpdate {
  title: string
  detail: string
  path: string
}

export const recentActivity: WorkspaceUpdate[] = [
  { title: 'Employee Handbook updated', detail: 'Knowledge · Jun 11', path: navigation.knowledge.path },
  { title: 'Platform inventory modified', detail: 'Data · Jun 10', path: navigation.data.path },
  { title: 'Slack workspace reviewed', detail: 'Integration Services · Jun 9', path: navigation.integrationServices.path },
]

export const notifications: WorkspaceUpdate[] = [
  { title: 'Support Center is processing documents', detail: 'Knowledge', path: navigation.knowledge.path },
  { title: 'People inbox needs attention', detail: 'Integration Services', path: navigation.integrationServices.path },
]
