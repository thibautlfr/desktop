/**
 * Models an object in Blender, headless, from scripts/models/<name>.py,
 * and writes public/models/<name>.glb.
 *
 *   pnpm model controller
 *   pnpm model controller --preview          # also renders close-ups
 *   pnpm model controller --preview <folder> # ... into that folder
 */
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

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
blender.on('exit', (code) => process.exit(code ?? 1))
