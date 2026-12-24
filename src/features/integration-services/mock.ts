interface ExternalService {
  id: 'gmail' | 'slack' | 'notion'
  name: string
  category: string
  description: string
}

interface ServiceConnection {
  id: string
  serviceId: ExternalService['id']
  account: string
  connectedBy: string
  status: 'Connected' | 'Needs attention'
  updated: string
}

export const externalServices: ExternalService[] = [
  { id: 'gmail', name: 'Gmail', category: 'Email', description: 'Workspace email accounts used for internal communications.' },
  { id: 'slack', name: 'Slack', category: 'Collaboration', description: 'Team workspaces for channels and shared conversations.' },
  { id: 'notion', name: 'Notion', category: 'Documentation', description: 'Shared pages and team documentation spaces.' },
]

export const connections: ServiceConnection[] = [
  { id: 'gmail-ops', serviceId: 'gmail', account: 'Operations inbox', connectedBy: 'Alex Linden', status: 'Connected', updated: 'Jun 11, 2026' },
  { id: 'gmail-people', serviceId: 'gmail', account: 'People inbox', connectedBy: 'Jordan Alder', status: 'Needs attention', updated: 'Jun 10, 2026' },
  { id: 'slack-company', serviceId: 'slack', account: 'Company workspace', connectedBy: 'Sam Wren', status: 'Connected', updated: 'Jun 9, 2026' },
]
