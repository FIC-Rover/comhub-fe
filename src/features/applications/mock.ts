export const applicationCategories = ['People', 'Operations', 'Sales', 'Finance'] as const

export interface EnterpriseApplication {
  name: string
  description: string
  category: typeof applicationCategories[number]
  capabilities: number
  availability: 'Available' | 'Planned'
}

export const applications: EnterpriseApplication[] = [
  { name: 'HR Management', description: 'Find employee records, time-off policies and workplace benefits.', category: 'People', capabilities: 8, availability: 'Available' },
  { name: 'Project Management', description: 'Track project milestones, tasks and team responsibilities.', category: 'Operations', capabilities: 12, availability: 'Available' },
  { name: 'Internal CRM', description: 'Explore account records, sales opportunities and customer history.', category: 'Sales', capabilities: 7, availability: 'Available' },
  { name: 'Expense Management', description: 'Find expense guidance, cost centers and reimbursement information.', category: 'Finance', capabilities: 5, availability: 'Available' },
  { name: 'Service Desk', description: 'Browse internal support services and request categories.', category: 'Operations', capabilities: 6, availability: 'Available' },
  { name: 'Learning Center', description: 'Explore internal training paths and onboarding materials.', category: 'People', capabilities: 3, availability: 'Planned' },
]
