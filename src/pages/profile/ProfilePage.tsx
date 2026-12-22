import Avatar from '../../components/account/Avatar'
import PageHeader from '../../components/ui/PageHeader'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useSession } from '../../store/sessionContext'
import styles from './ProfilePage.module.css'

export default function ProfilePage() {
  usePageTitle('My profile')
  const { profile } = useSession()

  if (!profile) return null

  return (
    <>
      <PageHeader title="My profile" />
      <div className={styles.profile}>
        <Avatar initials={profile.initials} />
        <strong>{profile.name}</strong>
      </div>
    </>
  )
}
