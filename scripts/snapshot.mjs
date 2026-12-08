/**
 * Photographs the portfolio as the monitor shows it, for the frames where
 * the live page is hidden: from across the room and while the camera
 * moves. Writes public/portfolio.jpg.
 *
 *   pnpm snapshot
 *
 * Run it again when the portfolio's first screen changes.
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = 'https://thibaut-lefrancois.com'
// The iframe's size on the monitor (src/scene/DeskSetup.tsx).
const WIDTH = 1280
const HEIGHT = 721

const folder = mkdtempSync(join(tmpdir(), 'desktop-snapshot-'))
const png = join(folder, 'portfolio.png')

const chrome = spawnSync(
  CHROME,
  [
    '--headless=new',
    '--hide-scrollbars',
    '--lang=fr-FR',
    `--window-size=${WIDTH},${HEIGHT}`,
    '--virtual-time-budget=8000',
    `--screenshot=${png}`,
    URL,
  ],
  { stdio: 'inherit' },
)
if (chrome.status !== 0) process.exit(chrome.status ?? 1)

const ffmpeg = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '3', 'public/portfolio.jpg'], {
  stdio: 'inherit',
})
if (ffmpeg.status !== 0) process.exit(ffmpeg.status ?? 1)
console.log('Wrote public/portfolio.jpg')
