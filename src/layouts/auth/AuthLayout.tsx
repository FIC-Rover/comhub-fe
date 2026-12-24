import { Outlet } from 'react-router-dom'
import { Brand } from '@/components/Brand'
import styles from './AuthLayout.module.css'

export function AuthLayout() {
  return <main className={styles.layout}><div className={styles.content}><Brand /><Outlet /></div></main>
}
