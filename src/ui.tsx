import { BookOpen, Boxes, ChartNoAxesColumnIncreasing, ClipboardList, FolderOpen, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import type { Category } from './data/model'

const categoryStyles = {
  Documents: { icon: BookOpen, color: 'mint' },
  Tasks: { icon: ClipboardList, color: 'lavender' },
  'Apps & Systems': { icon: Boxes, color: 'blue' },
  'Data & Reports': { icon: ChartNoAxesColumnIncreasing, color: 'sand' },
}

export function CategoryIcon({ category }: { category: Category }) {
  const { icon: Icon, color } = categoryStyles[category]
  return <span className={`icon-tile ${color}`}><Icon size={18} aria-hidden /></span>
}

export function CategoryTag({ category }: { category: Category }) {
  const { color } = categoryStyles[category]
  return <span className={`pill ${color}`}>{category}</span>
}

export function Status({ children }: { children: string }) {
  const colors: Record<string, string> = {
    Active: 'mint', Approved: 'mint', Published: 'mint', Workspace: 'mint',
    Pending: 'sand', Requestable: 'sand', Private: 'lavender', Declined: 'rose', Revoked: 'rose',
  }
  return <span className={`pill ${colors[children] ?? 'neutral'}`}>{children}</span>
}

export function Empty({ title, description }: { title: string; description?: string }) {
  return <div className="empty">
    <span className="icon-tile neutral"><FolderOpen size={21} aria-hidden /></span>
    <strong>{title}</strong>
    {description && <p>{description}</p>}
  </div>
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return <dialog ref={dialog} className="modal" aria-label={title} onClose={onClose}>
    <div className="modal-heading">
      <h2>{title}</h2>
      <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}><X size={20} /></button>
    </div>
    {children}
  </dialog>
}

export function FormError({ message }: { message: string }) {
  return message ? <p className="form-error" role="alert">{message}</p> : null
}
