/**
 * Models an object in Blender, headless, from scripts/models/<name>.py,
 * and writes public/models/<name>.glb.
 *
 *   pnpm model controller
 *   pnpm model controller --preview          # also renders close-ups
 *   pnpm model controller --preview <folder> # ... into that folder
 *
 * With --preview, each close-up whose view has a reference image in
 * refs/models/<name>/<view>.png|jpg is also set beside it, for comparing:
 * <folder>/<name>-<view>-vs-ref.png.
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, basename } from 'node:path'

const BLENDER = process.env.BLENDER ?? '/Applications/Blender.app/Contents/MacOS/Blender'

const [name, flag, folder] = process.argv.slice(2)
if (!name) {
  console.error('Usage: pnpm model <name> [--preview [folder]]')
  process.exit(1)
}
const previews = flag === '--preview' ? (folder ?? join(tmpdir(), 'desktop-models')) : null

const blender = spawn(
  BLENDER,
  [
    '-b',
    '--factory-startup',
    '-P',
    `scripts/models/${name}.py`,
    '--',
    `public/models/${name}.glb`,
    ...(previews ? [previews] : []),
  ],
  // Metal crashes Blender 5.1 when it caches its compiled kernels.
  { stdio: ['ignore', 'pipe', 'inherit'], env: { CYCLES_METAL_DISABLE_BINARY_ARCHIVES: '1', ...process.env } },
)
blender.stdout.on('data', (data) => {
  for (const line of String(data).split('\n')) {
    if (line.startsWith('[model]') || /Error|Traceback|File "/.test(line)) console.log(line)
  }
})
blender.on('exit', (code) => {
  if (code === 0 && previews) compare(previews)
  process.exit(code ?? 1)
})

/** Sets each preview beside its reference image, both 700 px high. */
function compare(folder) {
  const refs = join('refs/models', name)
  if (!existsSync(refs)) return
  for (const file of readdirSync(refs)) {
    const view = basename(file, extname(file))
    const render = join(folder, `${name}-${view}.png`)
    if (!existsSync(render)) continue
    const out = join(folder, `${name}-${view}-vs-ref.png`)
    const filter = '[0]scale=-2:700[a];[1]scale=-2:700[b];[a][b]hstack'
    const ffmpeg = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', render, '-i', join(refs, file), '-filter_complex', filter, out])
    console.log(ffmpeg.status === 0 ? `[model] compare ${out}` : `[model] ffmpeg failed for ${view}`)
  }
}
