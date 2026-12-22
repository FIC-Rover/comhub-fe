import { useEffect, useRef } from 'react'
import { Outlet } from 'react-router'
import styles from './AuthLayout.module.css'

export default function AuthLayout() {
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className={styles.layout} ref={main} tabIndex={-1}>
      <Outlet />
    </main>
  )
}
