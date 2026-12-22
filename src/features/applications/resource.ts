import { Blocks } from 'lucide-react'
import type { ResourceModule } from '../../types/resource'

export const applicationsResource = {
  slug: 'applications',
  label: 'Applications',
  description: 'Company software and internal apps',
  area: 'company',
  icon: Blocks,
} as const satisfies ResourceModule
