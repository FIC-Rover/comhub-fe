export const departments = [
  { id: 'operations', name: 'Operations', description: 'Internal services and day-to-day business operations.' },
  { id: 'engineering', name: 'Engineering', description: 'Product development, platforms and technical delivery.' },
  { id: 'people', name: 'People', description: 'Hiring, employee experience and enablement.' },
] as const

export interface Employee {
  name: string
  email: string
  title: string
  department: typeof departments[number]['id'] | 'leadership'
  initials: string
}

export const employees: Employee[] = [
  { name: 'Morgan Vale', email: 'morgan.vale@example.com', title: 'Managing Director', department: 'leadership', initials: 'MV' },
  { name: 'Alex Linden', email: 'alex.linden@example.com', title: 'Operations Lead', department: 'operations', initials: 'AL' },
  { name: 'Riley Finch', email: 'riley.finch@example.com', title: 'Operations Analyst', department: 'operations', initials: 'RF' },
  { name: 'Sam Wren', email: 'sam.wren@example.com', title: 'Engineering Lead', department: 'engineering', initials: 'SW' },
  { name: 'Casey Rowan', email: 'casey.rowan@example.com', title: 'Platform Engineer', department: 'engineering', initials: 'CR' },
  { name: 'Jordan Alder', email: 'jordan.alder@example.com', title: 'People Lead', department: 'people', initials: 'JA' },
]
