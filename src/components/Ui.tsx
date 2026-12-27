import { useId, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, KeyboardEvent, ReactNode } from 'react'
import { Inbox, Search } from 'lucide-react'
import styles from './Ui.module.css'

export function Button({ className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={`${styles.button} ${className}`} {...props} />
}

export function RequiredMark() {
  return <span className={styles.requiredMark} aria-hidden="true">*</span>
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`${styles.card} ${className}`}>{children}</section>
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'green' | 'warm' | 'neutral' }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>
}

export function PageHeader({ title, description }: { title: string; description: string }) {
  return <header className={styles.pageHeader}><h1>{title}</h1><p>{description}</p></header>
}

export function EmptyState({ description }: { description: string }) {
  return (
    <div className={styles.empty} role="status">
      <Inbox size={26} aria-hidden="true" />
      <h2>No results</h2>
      <p>{description}</p>
    </div>
  )
}

export function SearchInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className={styles.search}>
      <Search size={17} aria-hidden="true" />
      <input type="search" aria-label={label} placeholder={`${label}…`} value={value} onChange={event => onChange(event.target.value)} />
    </label>
  )
}

export function SelectFilter({ label, options, value, onChange }: {
  label: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <select className={styles.select} aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(option => <option key={option}>{option}</option>)}
    </select>
  )
}

export function Table({ label, columns, children }: { label: string; columns: string[]; children: ReactNode }) {
  return (
    <div className={styles.tableScroll} role="region" aria-label={`${label} table`} tabIndex={0}>
      <table className={styles.table} aria-label={label}>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

type Tab = { label: string; content: ReactNode }

export function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState(0)

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setSelected(next)
    list.current?.querySelectorAll('button')[next]?.focus()
  }

  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label={label} ref={list}>
        {tabs.map((tab, index) => (
          <button key={tab.label} type="button" role="tab" id={`${id}-tab-${index}`}
            aria-selected={index === selected} aria-controls={`${id}-panel-${index}`}
            tabIndex={index === selected ? 0 : -1} onClick={() => setSelected(index)}
            onKeyDown={event => handleKey(event, index)}>
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div key={tab.label} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== selected} tabIndex={0}>
          {tab.content}
        </div>
      ))}
    </>
  )
}
