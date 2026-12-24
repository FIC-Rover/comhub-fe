export const fileTypes = ['Folder', 'PDF', 'Spreadsheet', 'Document'] as const

interface EntryMetadata {
  id: string
  parentId: string | null
  name: string
  owner: string
  modified: string
}

export type DataEntry = EntryMetadata & (
  | { type: 'Folder'; size?: never }
  | { type: Exclude<typeof fileTypes[number], 'Folder'>; size: string }
)

export const dataEntries: DataEntry[] = [
  { id: 'people', parentId: null, name: 'People Operations', type: 'Folder', owner: 'People', modified: 'Jun 11, 2026' },
  { id: 'engineering', parentId: null, name: 'Engineering', type: 'Folder', owner: 'Engineering', modified: 'Jun 10, 2026' },
  { id: 'operations', parentId: null, name: 'Operations', type: 'Folder', owner: 'Operations', modified: 'Jun 9, 2026' },
  { id: 'overview', parentId: null, name: 'Workspace overview.pdf', type: 'PDF', owner: 'Operations', modified: 'Jun 4, 2026', size: '1.2 MB' },
  { id: 'onboarding', parentId: 'people', name: 'Onboarding', type: 'Folder', owner: 'People', modified: 'Jun 10, 2026' },
  { id: 'policy', parentId: 'people', name: 'Leave policy.pdf', type: 'PDF', owner: 'People', modified: 'Jun 11, 2026', size: '480 KB' },
  { id: 'checklist', parentId: 'onboarding', name: 'New hire checklist.docx', type: 'Document', owner: 'People', modified: 'Jun 10, 2026', size: '85 KB' },
  { id: 'platform', parentId: 'engineering', name: 'Platform inventory.xlsx', type: 'Spreadsheet', owner: 'Engineering', modified: 'Jun 10, 2026', size: '210 KB' },
  { id: 'guidelines', parentId: 'engineering', name: 'Delivery guidelines.pdf', type: 'PDF', owner: 'Engineering', modified: 'Jun 8, 2026', size: '630 KB' },
  { id: 'vendors', parentId: 'operations', name: 'Vendor register.xlsx', type: 'Spreadsheet', owner: 'Operations', modified: 'Jun 9, 2026', size: '144 KB' },
]
