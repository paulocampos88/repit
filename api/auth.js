import { handleAuthProxyRequest } from '@neon/auth/server'

/**
 * Proxy do Neon Auth no mesmo domínio do app (/api/auth/*).
 *
 * Sem ele, o cookie de sessão fica no domínio do Neon, e o Safari (e todo
 * navegador no iPhone) bloqueia cookies de outro site — o login com Google
 * volta para o app mas a sessão não é mantida. Passando por aqui, o cookie
 * fica no domínio do Repit.
 *
 * vercel.json reescreve /api/auth/<caminho> para /api/auth?__path=<caminho>.
 */

const SAFE_PATH = /^[a-z0-9][a-z0-9/_-]*$/i

function authBaseUrl() {
  const neonUrl = process.env.VITE_NEON_URL
  if (!neonUrl) return null
  const url = new URL(neonUrl)
  const [first, ...rest] = url.hostname.split('.')
  return `${url.protocol}//${[first, 'neonauth', ...rest].join('.')}${url.pathname.replace(/\/+$/, '')}/auth`
}

async function handle(request) {
  const baseUrl = authBaseUrl()
  const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET
  if (!baseUrl || !cookieSecret) {
    return Response.json({ error: 'Auth não configurado no servidor' }, { status: 500 })
  }

  const url = new URL(request.url)
  const path = url.searchParams.get('__path') ?? url.pathname.replace(/^\/api\/auth\/?/, '')
  url.searchParams.delete('__path')
  // O cache de sessão do proxy responde sem o header set-auth-jwt, e sem ele
  // o SDK não tem o JWT que a Data API exige. Sempre consulta o Neon.
  if (path === 'get-session') url.searchParams.set('disableCookieCache', 'true')
  if (!SAFE_PATH.test(path) || path.split('/').includes('..')) {
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'
  const cleanRequest = new Request(url, {
    method: request.method,
    headers: request.headers,
    body: hasBody ? await request.text() : undefined,
  })

  return handleAuthProxyRequest({ request: cleanRequest, path, baseUrl, cookieSecret })
}

export const GET = handle
export const POST = handle
