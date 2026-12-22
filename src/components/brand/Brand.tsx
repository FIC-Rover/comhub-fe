import logo from '../../assets/logo.png'
import styles from './Brand.module.css'

export default function Brand({ large = false }: { large?: boolean }) {
  return (
    <span className={large ? `${styles.brand} ${styles.large}` : styles.brand}>
      <img className={styles.mark} src={logo} width={44} height={44} alt="" />
      <span>ComHub</span>
    </span>
  )
}
