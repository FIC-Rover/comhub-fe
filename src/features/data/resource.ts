import { Database } from 'lucide-react'
import type { ResourceModule } from '../../types/resource'

export const dataResource = {
  slug: 'data',
  label: 'Data',
  description: 'Datasets and data sources',
  area: 'data-ai',
  icon: Database,
} as const satisfies ResourceModule
