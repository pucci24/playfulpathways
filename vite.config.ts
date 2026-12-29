import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

/** Lets /kite/ open Kite's own page locally, the way a web host does. */
function serveKite(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const [path, query] = (req.url ?? '').split('?')
    if (path === '/kite' || path === '/kite/') req.url = `/kite/index.html${query ? `?${query}` : ''}`
    next()
  }
  return {
    name: 'serve-kite',
    configureServer: (server) => { server.middlewares.use(rewrite) },
    configurePreviewServer: (server) => { server.middlewares.use(rewrite) },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: './', // so the site works from any folder, like username.github.io/playfulpathways/
  plugins: [react(), serveKite()],
})
