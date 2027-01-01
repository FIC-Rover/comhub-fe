import { Boxes, Building2, Database, LayoutDashboard, LibraryBig, MessagesSquare, Network, Plug, Server, Sparkles } from 'lucide-react'

export const navigation = {
  dashboard: { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  organization: { label: 'Organization', path: '/organization', icon: Building2 },
  applications: { label: 'Applications', path: '/applications', icon: Boxes },
  data: { label: 'Data', path: '/data', icon: Database },
  knowledge: { label: 'Knowledge', path: '/knowledge', icon: LibraryBig },
  agentWorkspace: { label: 'AI Agent Workspace', path: '/agent-workspace', icon: MessagesSquare },
  aiResources: { label: 'AI Resources', path: '/ai-resources', icon: Sparkles },
  agentEcosystem: { label: 'Agent Ecosystem', path: '/agent-ecosystem', icon: Network },
  infrastructure: { label: 'Infrastructure', path: '/infrastructure', icon: Server },
  integrationServices: { label: 'Integration Services', path: '/integration-services', icon: Plug },
} as const
