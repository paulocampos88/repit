import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Em dev, serve /api/auth/* com a mesma função que roda na Vercel (api/auth.js).
function neonAuthProxyDev() {
  return {
    name: 'neon-auth-proxy-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/auth', async (req, res) => {
        try {
          const { GET, POST } = await server.ssrLoadModule('/api/auth.js')
          const handler = req.method === 'POST' ? POST : GET
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const body = chunks.length ? Buffer.concat(chunks) : undefined
          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) {
            if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : v)
          }
          const url = new URL(`/api/auth${req.url}`, `http://${req.headers.host}`)
          const response = await handler(
            new Request(url, { method: req.method, headers, body: req.method === 'GET' ? undefined : body }),
          )
          res.statusCode = response.status
          response.headers.forEach((value, key) => {
            if (key !== 'set-cookie') res.setHeader(key, value)
          })
          const cookies = response.headers.getSetCookie()
          if (cookies.length) res.setHeader('set-cookie', cookies)
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          console.error('[neon-auth-proxy-dev]', error)
          res.statusCode = 500
          res.end('proxy error')
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Deixa VITE_NEON_URL e NEON_AUTH_COOKIE_SECRET (.env.local) visíveis para api/auth.js em dev
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return { plugins: [react(), neonAuthProxyDev()] }
})
