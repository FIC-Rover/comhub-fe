import { BookOpen } from 'lucide-react'
import type { ResourceModule } from '../../types/resource'

export const knowledgeResource = {
  slug: 'knowledge',
  label: 'Knowledge',
  description: 'Documentation, guides and policies',
  area: 'company',
  icon: BookOpen,
} as const satisfies ResourceModule
