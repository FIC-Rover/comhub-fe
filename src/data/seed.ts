import type { Integration, Resource, Workspace } from './model'

export const integrations: Integration[] = [
  { id: 'drive', name: 'Google Drive', category: 'Data sources', purpose: 'Find shared documents, spreadsheets, and team files.' },
  { id: 'sharepoint', name: 'SharePoint', category: 'Data sources', purpose: 'Find company documents and content from team sites.' },
  { id: 'jira', name: 'Jira', category: 'Data sources', purpose: 'Find work items and project information you can access.' },
  { id: 'linear', name: 'Linear', category: 'Data sources', purpose: 'Find assigned issues, team backlogs, and project updates.' },
  { id: 'openai', name: 'OpenAI', category: 'AI providers', purpose: 'Choose an OpenAI model for your personal agent.', models: ['Workspace default', 'Standard', 'Reasoning'] },
  { id: 'anthropic', name: 'Anthropic', category: 'AI providers', purpose: 'Choose a Claude model for your personal agent.', models: ['Workspace default', 'Standard', 'High capacity'] },
]

const published = {
  status: 'Published',
  visibility: 'Workspace',
  updatedAt: '2026-12-16T12:00:00Z',
  source: '',
} satisfies Partial<Resource>

export const seed: Workspace = {
  resources: [
    { ...published, id: 'operating-guide', title: 'Company Operating Guide', category: 'Documents', owner: 'Operations', description: 'How teams work, who owns what, and where to find support.', details: 'The Operations team maintains company-wide working practices. Use People to find the lead for each team and their work contact.' },
    { ...published, id: 'access-policy', title: 'Information Security Policy', category: 'Documents', owner: 'IT & Security', description: 'Company standards for handling information and securing accounts.', details: 'Review information classification guidelines, account protection requirements, and where to report a security concern.' },
    { ...published, id: 'working-policy', title: 'Workplace Policies', category: 'Documents', owner: 'People Operations', description: 'Working hours, leave guidelines, and employee support contacts.', details: 'Contact People Operations for current instructions on scheduling, leave requests, and workplace support.' },
    { ...published, id: 'quarterly-plan', title: 'Quarterly Operating Plan', category: 'Documents', owner: 'Operations', description: 'Company priorities and milestones for the current planning cycle.', details: 'Operations is tracking reporting coverage, approval turnaround, and internal service ownership this quarter.' },
    { ...published, id: 'review-task', title: 'Prepare the monthly operations review', category: 'Tasks', owner: 'Operations', visibility: 'Private', updatedAt: '2026-12-19T12:00:00Z', description: 'Assigned to Ava Nguyen · In progress', details: 'Summarize this month’s delivery and staffing metrics. Check definitions in the Business Metrics Glossary before making comparisons.' },
    { ...published, id: 'service-review', title: 'Confirm internal tool owners', category: 'Tasks', owner: 'IT & Security', updatedAt: '2026-12-18T12:00:00Z', description: 'Assigned to Jordan Lee · Open', details: 'Review the directory of internal systems and confirm the owner and support contact for each.' },
    { ...published, id: 'analytics', title: 'Business Analytics Workspace', category: 'Data & Reports', owner: 'Data & Analytics', visibility: 'Requestable', description: 'Shared reporting across business functions.', details: 'Find reporting by business area with metric definitions and refresh schedules. Contact Data & Analytics for additional reporting scopes.' },
    { ...published, id: 'service-desk', title: 'IT Service Desk', category: 'Apps & Systems', owner: 'IT & Security', description: 'Support for equipment, accounts, and internal systems.', details: 'Contact the IT & Security team for device setup, software support, and account issues.' },
    { ...published, id: 'expense-portal', title: 'Expense Portal', category: 'Apps & Systems', owner: 'Operations', description: 'Submit work expenses and track reimbursements.', details: 'Prepare a receipt and cost center before submitting an expense. Contact Operations if a reimbursement is delayed.' },
    { ...published, id: 'glossary', title: 'Business Metrics Glossary', category: 'Data & Reports', owner: 'Data & Analytics', description: 'Standard definitions for company reporting.', details: 'Use the agreed definitions for recurring revenue, retention, and active accounts when creating reports.' },
    { ...published, id: 'cloud-inventory', title: 'Cloud Infrastructure Inventory', category: 'Apps & Systems', owner: 'IT & Security', visibility: 'Private', description: 'Directory of infrastructure environments and responsible teams.', details: 'See the purpose and responsible operations team for each infrastructure environment.' },
    { ...published, id: 'architecture-notes', title: 'System Architecture Guide', category: 'Documents', owner: 'IT & Security', status: 'Draft', visibility: 'Requestable', description: 'A guide to major internal systems.', details: 'Add each system’s purpose, dependencies, and owning team before publication.' },
  ],
  people: [
    { id: 'ava', name: 'Ava Nguyen', initials: 'AN', role: 'Operations Specialist', team: 'Operations', email: 'ava.nguyen@example.com' },
    { id: 'alex', name: 'Alex Morgan', initials: 'AM', role: 'Workspace Admin', team: 'Operations', email: 'alex.morgan@example.com', admin: true },
    { id: 'maya', name: 'Maya Patel', initials: 'MP', role: 'People Operations Lead', team: 'People Operations', email: 'maya.patel@example.com' },
    { id: 'jordan', name: 'Jordan Lee', initials: 'JL', role: 'IT & Security Lead', team: 'IT & Security', email: 'jordan.lee@example.com' },
    { id: 'sam', name: 'Sam Rivera', initials: 'SR', role: 'Analytics Lead', team: 'Data & Analytics', email: 'sam.rivera@example.com' },
  ],
  requests: [
    { id: 'seed-request', resourceId: 'analytics', principalId: 'ava', reason: 'I need the reporting workspace to prepare the monthly Operations review.', status: 'Pending', createdAt: '2026-12-19T12:00:00Z' },
  ],
  grants: [
    { id: 'seed-alex-grant', resourceId: 'analytics', principalId: 'alex' },
    { id: 'seed-ava-task', resourceId: 'review-task', principalId: 'ava' },
    { id: 'seed-infra-grant', resourceId: 'cloud-inventory', principalId: 'jordan' },
  ],
  activity: [
    { id: 'seed-event', message: 'Ava Nguyen requested access to Business Analytics Workspace.', date: '2026-12-19T12:00:00Z' },
  ],
  saved: { ava: ['operating-guide', 'review-task'], alex: ['access-policy'] },
  agents: { ava: { resources: ['operating-guide', 'review-task'], peopleDirectory: false } },
  connections: {},
}
