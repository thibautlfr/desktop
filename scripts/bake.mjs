/**
 * pnpm bake: export the room from the browser, bake its light in Blender.
 *
 * 1. Starts Vite, opens the page in headless Chrome with ?bake=export:
 *    the page posts every static part to bake/scene.glb.
 * 2. Runs scripts/bake.py in Blender, which writes public/bake/room.glb
 *    and the light layers, public/bake/light-{sun,desk,lightbar,lamp}.webp.
 *
 * Bake once a change is decided, never to show a proposal: proposals are
 * looked at in the soft render (?finish=soft), which updates at once.
 * Blender is skipped when the exported room, bake.py and the quality are
 * the same as at the last bake (--force bakes anyway). Env: BLENDER,
 * CHROME, BAKE_SIZE (lightmap px, default 2048), BAKE_SAMPLES (default 512).
 *
 *   pnpm bake            # full quality, before publishing
 *   pnpm bake --draft    # 2048 px at 128 samples, to look at closely
 *   pnpm bake --quick    # 1024 px at 32 samples, to check a change
 *
 * --xmas bakes the Christmas room (src/season.ts: wider, with its tree and
 * garland) into public/bake/xmas; without it, the usual room, whatever
 * the date.
 */
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const BLENDER = process.env.BLENDER ?? '/Applications/Blender.app/Contents/MacOS/Blender'
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const SCENE = 'bake/scene.glb'
const XMAS = process.argv.includes('--xmas')
const OUT = XMAS ? 'public/bake/xmas' : 'public/bake'
const OUTPUTS = ['room.glb', ...['sun', 'desk', 'lightbar', 'lamp'].map((layer) => `light-${layer}.webp`)]
// What the last bake was made from: local only, like the exported room.
const STAMP = XMAS ? 'bake/stamp-xmas.json' : 'bake/stamp.json'
// BAKE_PORT if another dev server already holds 5199.
const PORT = Number(process.env.BAKE_PORT ?? 5199)

const QUALITIES = {
  quick: { size: '1024', samples: '32' },
  draft: { size: '2048', samples: '128' },
  full: { size: '2048', samples: '512' },
}
const quality = process.argv.includes('--quick') ? 'quick' : process.argv.includes('--draft') ? 'draft' : 'full'
process.env.BAKE_SIZE ??= QUALITIES[quality].size
process.env.BAKE_SAMPLES ??= QUALITIES[quality].samples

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
      `http://localhost:${PORT}/?bake=export&palette=brique&finish=soft&season=${XMAS ? 'xmas' : 'off'}`,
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

/** The room, the bake script and the quality: the same three, the same bake. */
function fingerprint() {
  const hash = createHash('sha256')
  hash.update(readFileSync(SCENE))
  hash.update(readFileSync('scripts/bake.py'))
  hash.update(`${process.env.BAKE_SIZE}x${process.env.BAKE_SAMPLES}`)
  return hash.digest('hex')
}

/** What the last bake wrote: restored or replaced by git, they bake again. */
function outputs() {
  const hash = createHash('sha256')
  for (const file of OUTPUTS) hash.update(readFileSync(join(OUT, file)))
  return hash.digest('hex')
}

function lastBake() {
  try {
    return JSON.parse(readFileSync(STAMP, 'utf8'))
  } catch {
    return null
  }
}

function bake() {
  return new Promise((resolve, reject) => {
    const blender = spawn(
      BLENDER,
      ['-b', '--factory-startup', '-P', 'scripts/bake.py', '--', SCENE, OUT],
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

const started = Date.now()
if (!process.argv.includes('--skip-export')) await exportScene()
const print = fingerprint()
const last = lastBake()
const done = OUTPUTS.every((file) => existsSync(join(OUT, file)))
if (!process.argv.includes('--force') && done && last?.fingerprint === print && last.outputs === outputs()) {
  console.log(`Nothing changed since the last bake (${last.quality}, ${last.date}): Blender skipped. --force to bake anyway.`)
} else {
  await bake()
  writeFileSync(STAMP, JSON.stringify({ fingerprint: print, outputs: outputs(), quality, date: new Date().toISOString() }, null, 2))
  console.log(`Baked in ${Math.round((Date.now() - started) / 1000)} s (${quality}).`)
}
if (quality !== 'full') console.log('Not full quality: run pnpm bake before publishing.')
