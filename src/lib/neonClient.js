import { createClient } from '@neon/neon-js/supabase'

const neonUrl = import.meta.env.VITE_NEON_URL

// The app works fine without Neon configured — login, history and
// favorites simply stay hidden until VITE_NEON_URL is set (see .env.example).
export const isNeonConfigured = Boolean(neonUrl)

if (!isNeonConfigured && import.meta.env.DEV) {
  console.warn(
    '[repit] Neon não configurado — login, histórico e favoritos ficam desativados. ' +
      'Defina VITE_NEON_URL (veja .env.example).',
  )
}

// Neon Auth returns to the app with this query param after Google sign-in;
// the SDK reads it from the URL and swaps it for a session.
export const AUTH_VERIFIER_PARAM = 'neon_auth_session_verifier'

// Auth goes through our own /api/auth proxy (api/auth.js) so the session
// cookie lives on the app's domain — Safari blocks the Neon-domain cookie.
export const neon = isNeonConfigured
  ? createClient(neonUrl, { auth: { url: `${window.location.origin}/api/auth` } })
  : null
