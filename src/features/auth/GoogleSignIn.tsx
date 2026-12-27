import { useState } from 'react'
import { Button } from '@/components/Ui'
import { authCallbackPath, driveConsentUserKey } from '@/constants/auth'
import { driveScope } from '@/services/drive'
import { supabase } from '@/services/supabase'

export function GoogleSignIn({ callbackFailed = false, driveUser }: {
  callbackFailed?: boolean
  driveUser?: { id: string; email?: string }
}) {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function signIn() {
    if (!supabase || pending) return

    setPending(true)
    setFailed(false)

    try {
      if (driveUser) sessionStorage.setItem(driveConsentUserKey, driveUser.id)
      else sessionStorage.removeItem(driveConsentUserKey)
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: new URL(authCallbackPath, window.location.origin).href,
          scopes: driveScope,
          queryParams: {
            access_type: 'offline',
            ...(driveUser && { prompt: 'consent', ...(driveUser.email && { login_hint: driveUser.email }) }),
          },
        },
      })
      if (error) throw error
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <Button disabled={!supabase || pending} onClick={signIn}>
        {pending ? 'Redirecting to Google…' : driveUser ? 'Authorize Google Drive' : 'Continue with Google'}
      </Button>
      {!supabase && <p role="status">Sign-in is currently unavailable.</p>}
      {!pending && (failed || callbackFailed) && <p role="alert">Google sign-in could not be completed. Please try again.</p>}
    </>
  )
}
