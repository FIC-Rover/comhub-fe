import { useState } from 'react'
import { Button } from '@/components/Ui'
import { authCallbackPath } from '@/constants/auth'
import { supabase } from '@/services/supabase'

export function GoogleSignIn({ callbackFailed = false }: { callbackFailed?: boolean }) {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function signIn() {
    if (!supabase || pending) return

    setPending(true)
    setFailed(false)

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: new URL(authCallbackPath, window.location.origin).href },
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
        {pending ? 'Redirecting to Google…' : 'Continue with Google'}
      </Button>
      {!supabase && <p role="status">Sign-in is currently unavailable.</p>}
      {!pending && (failed || callbackFailed) && <p role="alert">Google sign-in could not be completed. Please try again.</p>}
    </>
  )
}
