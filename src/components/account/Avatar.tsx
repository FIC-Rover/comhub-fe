import styles from './AvatarMenu.module.css'

export default function Avatar({ initials }: { initials: string }) {
  return <span className={styles.avatar} aria-hidden="true">{initials}</span>
}
