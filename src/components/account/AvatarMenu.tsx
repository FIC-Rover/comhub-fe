import { useId, useRef, useState } from 'react'
import { LogOut, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { paths } from '../../constants/paths'
import { useSession } from '../../store/sessionContext'
import Avatar from './Avatar'
import styles from './AvatarMenu.module.css'

export default function AvatarMenu() {
  const { profile, signOut } = useSession()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  if (!profile) return null

  return (
    <div
      className={styles.account}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation()
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        className={styles.trigger}
        aria-label="Account"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        <Avatar initials={profile.initials} />
      </button>
      <div id={panelId} className={styles.panel} hidden={!open}>
        <strong>{profile.name}</strong>
        <Link to={paths.profile} onClick={() => setOpen(false)}>
          <UserRound size={17} aria-hidden="true" />
          My profile
        </Link>
        <button
          type="button"
          onClick={() => {
            signOut()
            void navigate(paths.login, { replace: true })
          }}
        >
          <LogOut size={17} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  )
}
