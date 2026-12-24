export const knowledgeCategories = ['People', 'Engineering', 'Customer Support', 'Operations'] as const

export interface KnowledgeBase {
  name: string
  description: string
  category: typeof knowledgeCategories[number]
  documentCount: number
  processing: 'Ready' | 'Processing' | 'Needs review'
  updated: string
}

export const knowledgeBases: KnowledgeBase[] = [
  { name: 'Employee Handbook', description: 'Workplace policies, benefits and guidance for getting started.', category: 'People', documentCount: 24, processing: 'Ready', updated: 'Jun 11, 2026' },
  { name: 'Engineering Playbook', description: 'Architecture notes, delivery practices and engineering runbooks.', category: 'Engineering', documentCount: 38, processing: 'Ready', updated: 'Jun 10, 2026' },
  { name: 'Support Center', description: 'Answers to common customer questions and escalation procedures.', category: 'Customer Support', documentCount: 46, processing: 'Processing', updated: 'Jun 9, 2026' },
  { name: 'Operations Library', description: 'Procurement procedures, service guides and internal templates.', category: 'Operations', documentCount: 18, processing: 'Needs review', updated: 'Jun 8, 2026' },
]
