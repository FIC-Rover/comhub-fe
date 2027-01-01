export interface McpTool {
  name: string
  description: string
  exampleInput: Record<string, unknown>
  exampleOutput: Record<string, unknown>
}

export interface McpServer {
  id: string
  name: string
  owner: string
  description: string
  initiallyConnected?: boolean
  tools: McpTool[]
}

export const mcpServers: McpServer[] = [
  {
    id: 'sales-crm',
    name: 'Sales CRM',
    owner: 'Revenue Operations',
    description: 'Look up customer accounts, open deals, and sales activity in the company CRM.',
    tools: [
      {
        name: 'search_accounts',
        description: 'Find customer accounts by company name or domain.',
        exampleInput: { query: 'Northstar' },
        exampleOutput: { accounts: [{ id: 'ACC-1042', name: 'Northstar Retail', owner: 'Enterprise Sales' }] },
      },
      {
        name: 'list_open_deals',
        description: 'See open opportunities and their current stage for an account.',
        exampleInput: { account_id: 'ACC-1042' },
        exampleOutput: { deals: [{ id: 'DEAL-218', name: 'Retail rollout', stage: 'Proposal' }] },
      },
      {
        name: 'get_account_activity',
        description: 'Review recent meetings, notes, and follow-ups for an account.',
        exampleInput: { account_id: 'ACC-1042', limit: 5 },
        exampleOutput: { activities: [{ type: 'Meeting', summary: 'Reviewed pilot milestones.', next_step: 'Send rollout plan' }] },
      },
    ],
  },
  {
    id: 'project-tracker',
    name: 'Project Tracker',
    owner: 'Project Management Office',
    description: 'Find tasks, assignees, blockers, and milestones across internal projects.',
    initiallyConnected: true,
    tools: [
      {
        name: 'search_tasks',
        description: 'Find project tasks by keyword, assignee, or status.',
        exampleInput: { project_key: 'PORTAL', status: 'blocked' },
        exampleOutput: { tasks: [{ key: 'PORTAL-42', title: 'Verify reports import', blocker: 'Waiting for sample export' }] },
      },
      {
        name: 'list_project_milestones',
        description: 'Check milestone dates and progress for a project.',
        exampleInput: { project_key: 'PORTAL' },
        exampleOutput: { milestones: [{ name: 'Internal pilot', due_date: '2027-02-12', status: 'On track' }] },
      },
    ],
  },
  {
    id: 'operations-hub',
    name: 'Operations Hub',
    owner: 'Business Operations',
    description: 'Look up internal approval requests and the procedures teams follow.',
    tools: [
      {
        name: 'get_approval_status',
        description: 'Check the current decision and next reviewer for an approval request.',
        exampleInput: { request_id: 'APR-317' },
        exampleOutput: { status: 'In review', current_reviewer: 'Procurement', next_step: 'Vendor review' },
      },
      {
        name: 'search_procedures',
        description: 'Find standard operating procedures by keyword or owning team.',
        exampleInput: { query: 'vendor onboarding' },
        exampleOutput: { procedures: [{ id: 'SOP-018', title: 'Vendor onboarding', owner: 'Procurement' }] },
      },
    ],
  },
  {
    id: 'people-directory',
    name: 'People Directory',
    owner: 'People Operations',
    description: 'Find colleagues, team contacts, and owners of internal functions.',
    tools: [
      {
        name: 'search_people',
        description: 'Find colleagues by name, team, or role using directory information.',
        exampleInput: { team: 'Platform Engineering' },
        exampleOutput: { people: [{ display_name: 'Linh Nguyen', role: 'Platform Engineer' }] },
      },
      {
        name: 'get_team_contacts',
        description: 'Find the listed owner and contact channel for a team.',
        exampleInput: { team: 'People Operations' },
        exampleOutput: { owner: 'People Operations Lead', channel: '#ask-people' },
      },
    ],
  },
  {
    id: 'finance-desk',
    name: 'Finance Desk',
    owner: 'Finance Operations',
    description: 'Check expense claims and find the right cost center for a purchase.',
    tools: [
      {
        name: 'get_expense_status',
        description: 'Check the reimbursement status of an expense claim.',
        exampleInput: { claim_id: 'EXP-208' },
        exampleOutput: { status: 'Approved', payment_window: 'Next payroll cycle' },
      },
      {
        name: 'search_cost_centers',
        description: 'Look up cost center codes by department or name.',
        exampleInput: { query: 'Marketing' },
        exampleOutput: { cost_centers: [{ code: 'CC-410', name: 'Marketing Operations' }] },
      },
    ],
  },
  {
    id: 'it-service-desk',
    name: 'IT Service Desk',
    owner: 'IT Operations',
    description: 'Check support tickets and find approved IT services and request paths.',
    tools: [
      {
        name: 'get_ticket_status',
        description: 'Look up the current status and assigned team for a support ticket.',
        exampleInput: { ticket_id: 'IT-1024' },
        exampleOutput: { status: 'In progress', assigned_team: 'Workplace IT' },
      },
      {
        name: 'search_service_catalog',
        description: 'Find services and their approved request categories.',
        exampleInput: { query: 'software access' },
        exampleOutput: { services: [{ id: 'SVC-27', name: 'Software access', category: 'Access requests' }] },
      },
    ],
  },
]
