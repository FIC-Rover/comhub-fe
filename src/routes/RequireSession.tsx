import { Navigate, Outlet, useLocation } from 'react-router'
import { paths } from '../constants/paths'
import { useSession } from '../store/sessionContext'

export default function RequireSession() {
  const { profile } = useSession()
  const { pathname, search, hash } = useLocation()

  if (!profile) {
    return (
      <Navigate
        replace
        to={paths.login}
        state={{ returnTo: pathname + search + hash }}
      />
    )
  }

  return <Outlet />
}
