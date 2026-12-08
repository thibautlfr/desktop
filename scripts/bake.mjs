/**
 * pnpm bake: export the room from the browser, bake its light in Blender.
 *
 * 1. Starts Vite, opens the page in headless Chrome with ?bake=export:
 *    the page posts every static part to bake/scene.glb.
 * 2. Runs scripts/bake.py in Blender, which writes public/bake/room.glb
 *    and the two light layers, public/bake/light-sun.webp and light-lamps.webp.
 *
 * Run it now and then, once several objects have changed. Env: BLENDER,
 * CHROME, BAKE_SIZE (lightmap px, default 4096), BAKE_SAMPLES (default 512).
 *
 *   pnpm bake            # full quality, before publishing
 *   pnpm bake --draft    # 2048 px at 128 samples, to check while working
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const BLENDER = process.env.BLENDER ?? '/Applications/Blender.app/Contents/MacOS/Blender'
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const SCENE = 'bake/scene.glb'
const PORT = 5199

if (process.argv.includes('--draft')) {
  process.env.BAKE_SIZE ??= '2048'
  process.env.BAKE_SAMPLES ??= '128'
}

function mtime(path) {
  try {
    return statSync(path).mtimeMs
  } catch {
    return 0
  }
}

async function exportScene() {
  const before = mtime(SCENE)
  const server = await createServer({ server: { port: PORT, strictPort: true }, logLevel: 'warn' })
  await server.listen()
  const profile = mkdtempSync(join(tmpdir(), 'desktop-bake-'))
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--use-angle=metal',
      '--enable-unsafe-swiftshader',
      '--window-size=1280,860',
      `--user-data-dir=${profile}`,
      `http://localhost:${PORT}/?bake=export&palette=shader&finish=soft`,
    ],
    { stdio: 'ignore' },
  )
  try {
    const deadline = Date.now() + 90_000
    while (mtime(SCENE) <= before) {
      if (Date.now() > deadline) throw new Error('The page did not export the room in 90 s.')
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
    // Let the write finish.
    await new Promise((resolve) => setTimeout(resolve, 500))
  } finally {
    // Chrome writes to its profile until it has quit: wait before removing it.
    const exited = chrome.exitCode === null ? new Promise((resolve) => chrome.once('exit', resolve)) : null
    chrome.kill()
    await exited
    await server.close()
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
  console.log(`Exported ${SCENE} (${Math.round(statSync(SCENE).size / 1024)} KB)`)
}

function bake() {
  return new Promise((resolve, reject) => {
    const blender = spawn(
      BLENDER,
      ['-b', '--factory-startup', '-P', 'scripts/bake.py', '--', SCENE, 'public/bake'],
      // Metal crashes Blender 5.1 when it caches its compiled kernels.
      { stdio: ['ignore', 'pipe', 'inherit'], env: { CYCLES_METAL_DISABLE_BINARY_ARCHIVES: '1', ...process.env } },
    )
    // Blender is chatty: keep our own lines and the bake progress.
    blender.stdout.on('data', (data) => {
      for (const line of String(data).split('\n')) {
        if (line.startsWith('[bake]') || /Error|Traceback/.test(line)) console.log(line)
      }
    })
    blender.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`Blender exited with ${code}`))))
  })
}

if (!process.argv.includes('--skip-export')) await exportScene()
await bake()
