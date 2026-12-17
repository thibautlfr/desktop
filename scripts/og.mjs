/**
 * pnpm og: render the link preview (public/og.jpg, 1200 × 630).
 *
 * Two steps, both in headless Chrome:
 *  1. The room alone, by day and at night: the default view (brique palette,
 *     baked light) in a square window so the room fills it, the labels
 *     hidden and the page see-through, so the room comes out cut out.
 *  2. The card, scripts/og/card.html: the two rooms set on it, the room's
 *     own taped labels around them. Captured at twice the size, then macOS
 *     `sips` scales it down and encodes it as JPEG.
 *
 * Run it again when the room changes visibly. Env: CHROME, OG_WAIT (ms to
 * let the scene and the portfolio on the monitor load, default 10000).
 * The rooms are kept in bake/og/ (not committed) to work on the card:
 * `pnpm og --card` lays the card out again from them, without the scene.
 */
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const WAIT = Number(process.env.OG_WAIT ?? 10_000)
const PORT = 5198
const WIDTH = 1200
const HEIGHT = 630
/** The room's window: square, so the room fills it. */
const ROOM = 900
const SCALE = 2
const ROOMS = 'bake/og'
const OUT = 'public/og.jpg'
const CARD_ONLY = process.argv.includes('--card')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Chrome writes its DevTools port to the profile once it listens. */
async function devtoolsPort(profile) {
  const deadline = Date.now() + 20_000
  while (Date.now() < deadline) {
    try {
      return readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]
    } catch {
      await sleep(200)
    }
  }
  throw new Error('Chrome did not open its DevTools port in 20 s.')
}

/** A minimal DevTools protocol client: send(method, params) → result. */
function connect(url) {
  const socket = new WebSocket(url)
  const pending = new Map()
  const listeners = new Map()
  let id = 0
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) reject(new Error(message.error.message))
      else resolve(message.result)
    } else if (message.method) {
      listeners.get(message.method)?.(message.params)
    }
  })
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject })
      socket.send(JSON.stringify({ id, method, params }))
    })
  const once = (method) => new Promise((resolve) => listeners.set(method, resolve))
  return new Promise((resolve, reject) => {
    socket.addEventListener('open', () => resolve({ send, once, close: () => socket.close() }))
    socket.addEventListener('error', reject)
  })
}

/** Opens url in a window of width × height, waits, and returns a PNG. */
async function capture(port, { url, width, height, wait, css = '' }) {
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
  const page = await connect(webSocketDebuggerUrl)
  try {
    await page.send('Page.enable')
    await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: SCALE, mobile: false })
    // See-through where the page paints nothing.
    await page.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })
    const loaded = page.once('Page.loadEventFired')
    await page.send('Page.navigate', { url })
    await loaded
    await sleep(wait)
    if (css) {
      await page.send('Runtime.evaluate', {
        expression: `document.head.insertAdjacentHTML('beforeend', ${JSON.stringify(`<style>${css}</style>`)})`,
      })
      await sleep(300)
    }
    const { data } = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    return Buffer.from(data, 'base64')
  } finally {
    page.close()
  }
}

/** The room alone: no labels, no page colour behind it. */
const ROOM_CSS = `
  html, body, #root { background: transparent !important; }
  .title, .settings, .back, .loader { display: none !important; }
`

const server = await createServer({ server: { port: PORT, strictPort: true }, logLevel: 'warn' })
await server.listen()
const profile = mkdtempSync(join(tmpdir(), 'desktop-og-'))
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--use-angle=metal',
    '--enable-unsafe-swiftshader',
    '--hide-scrollbars',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
)
const shot = join(profile, 'og.png')
try {
  const port = await devtoolsPort(profile)
  const base = `http://localhost:${PORT}`
  mkdirSync(ROOMS, { recursive: true })

  if (!CARD_ONLY || !existsSync(join(ROOMS, 'day.png'))) {
    for (const light of ['day', 'night']) {
      const png = await capture(port, {
        // hints-hold=-3: no glint caught halfway over an object.
        url: `${base}/?palette=brique&finish=baked&light=${light}&hints-hold=-3&season=off`,
        width: ROOM,
        height: ROOM,
        wait: WAIT,
        css: ROOM_CSS,
      })
      writeFileSync(join(ROOMS, `${light}.png`), png)
      console.log(`Captured the room by ${light === 'day' ? 'day' : 'night'}`)
    }
  }

  writeFileSync(
    shot,
    await capture(port, { url: `${base}/scripts/og/card.html`, width: WIDTH, height: HEIGHT, wait: 1500 }),
  )
  execFileSync('sips', [
    '-z', String(HEIGHT), String(WIDTH),
    '-s', 'format', 'jpeg',
    '-s', 'formatOptions', '86',
    shot,
    '--out', OUT,
  ], { stdio: 'ignore' })
  console.log(`Wrote ${OUT} (${Math.round(statSync(OUT).size / 1024)} KB)`)
} finally {
  const exited = chrome.exitCode === null ? new Promise((resolve) => chrome.once('exit', resolve)) : null
  chrome.kill()
  await exited
  await server.close()
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
