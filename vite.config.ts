import react from '@vitejs/plugin-react'
import { mkdirSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

/**
 * Dev only: receives the room exported by the page (?bake=export) and
 * writes it to bake/scene.glb for Blender. See scripts/bake.mjs.
 */
function bakeExport(): Plugin {
  return {
    name: 'bake-export',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__bake/scene', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (chunk: Buffer) => chunks.push(chunk))
        req.on('end', () => {
          mkdirSync('bake', { recursive: true })
          writeFileSync('bake/scene.glb', Buffer.concat(chunks))
          res.end('ok')
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), bakeExport()],
})
