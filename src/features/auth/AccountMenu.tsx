import { useEffect, useId, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { ChevronsUpDown, LogOut, Settings, UserRound } from 'lucide-react'
import styles from './AccountMenu.module.css'

function Avatar({ url, initials }: { url?: string; initials: string }) {
  return (
    <span className={styles.avatar} aria-hidden="true">
      {initials || <UserRound size={19} />}
      {url && <img key={url} src={url} alt="" referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true }} />}
    </span>
  )
}

export function AccountMenu({ user, compact, pending, failed, onSignOut }: {
  user: User
  compact: boolean
  pending: boolean
  failed: boolean
  onSignOut: () => void
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const { full_name, name, avatar_url, picture } = user.user_metadata
  const displayName = [full_name, name].find((value): value is string => typeof value === 'string' && !!value.trim())?.trim()
  const avatarUrl = [avatar_url, picture].find((value): value is string => typeof value === 'string' && value.startsWith('https://'))
  const initials = (displayName ?? user.email ?? '').split(/\s+/).slice(0, 2).map(part => Array.from(part)[0] ?? '').join('').toUpperCase()

  useEffect(() => {
    if (!open) return

    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [open])

  return (
    <div ref={root} className={`${styles.account} ${compact ? styles.compact : ''}`}
      onClick={event => event.stopPropagation()}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (!open || event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        setOpen(false)
        trigger.current?.focus()
      }}>
      <button ref={trigger} className={styles.trigger} type="button" aria-label={compact ? 'Account actions' : undefined}
        aria-controls={panelId} aria-expanded={open} title={user.email ?? displayName ?? 'Account actions'}
        onClick={() => setOpen(previous => !previous)}>
        <Avatar url={avatarUrl} initials={initials} />
        {!compact && <>
          <span className={styles.identity}>
            <strong>{displayName ?? 'ComHub account'}</strong>
            {user.email && <span>{user.email}</span>}
          </span>
          <ChevronsUpDown size={14} className={styles.chevrons} aria-hidden="true" />
        </>}
      </button>
      <section id={panelId} className={styles.panel} aria-label="Account actions" hidden={!open}>
        <div className={styles.actions}>
          {failed && <p className={styles.error} role="alert">Could not complete sign-out.</p>}
          <button type="button" className={styles.settings} aria-label="Settings" title="Settings" disabled>
            <Settings size={17} aria-hidden="true" />
          </button>
          <button type="button" className={styles.signOut} disabled={pending} onClick={onSignOut}>
            <LogOut size={17} aria-hidden="true" />
            {pending ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </section>
    </div>
  )
}
