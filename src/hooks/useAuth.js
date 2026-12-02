import { useEffect, useState } from 'react'
import { neon, isNeonConfigured, AUTH_VERIFIER_PARAM } from '../lib/neonClient'

export function useAuth() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(isNeonConfigured)

  useEffect(() => {
    if (!isNeonConfigured) {
      setLoading(false)
      return
    }

    let active = true

    neon.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })

    const { data: listener } = neon.auth.onAuthStateChange((_event, newSession) => {
      if (!active) return
      setSession(newSession)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  async function signInWithGoogle() {
    if (!isNeonConfigured) return
    const redirectUrl = new URL(window.location.href)
    redirectUrl.hash = ''
    redirectUrl.searchParams.delete(AUTH_VERIFIER_PARAM)
    const { error } = await neon.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectUrl.href },
    })
    if (error) console.error('[repit] signInWithGoogle:', error.message)
  }

  async function signOut() {
    if (!isNeonConfigured) return
    const { error } = await neon.auth.signOut()
    if (error) {
      console.error('[repit] signOut:', error.message)
      return
    }
    setSession(null)
  }

  return {
    isEnabled: isNeonConfigured,
    loading,
    session,
    user: session?.user ?? null,
    signInWithGoogle,
    signOut,
  }
}
