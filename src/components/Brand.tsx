import { Link } from 'react-router-dom'
import { Waypoints } from 'lucide-react'
import { navigation } from '@/constants/navigation'
import styles from './Brand.module.css'

export function BrandMark() {
  return <span className={styles.symbol}><Waypoints size={21} strokeWidth={1.8} aria-hidden="true" /></span>
}

export function Brand() {
  return (
    <Link className={styles.brand} to={navigation.dashboard.path} aria-label="ComHub dashboard">
      <BrandMark />
      <span>ComHub</span>
    </Link>
  )
}
