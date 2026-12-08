/**
 * pnpm og: render the link preview (public/og.jpg, 1200 × 630) from the scene.
 *
 * Starts Vite, opens the default view (Shader palette, baked light, at 13:00) in
 * headless Chrome at twice the size, hides the settings panel, takes a
 * screenshot through the DevTools protocol and lets macOS `sips` scale it
 * down to 1200 × 630 and encode it as JPEG.
 *
 * Run it again when the room changes visibly. Env: CHROME, OG_WAIT (ms to
 * let the scene and the portfolio on the monitor load, default 10000).
 */
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const WAIT = Number(process.env.OG_WAIT ?? 10_000)
const PORT = 5198
const WIDTH = 1200
const HEIGHT = 630
const OUT = 'public/og.jpg'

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
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
  const page = await connect(targets.find((target) => target.type === 'page').webSocketDebuggerUrl)
  await page.send('Page.enable')
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 2,
    mobile: false,
  })
  const loaded = page.once('Page.loadEventFired')
  await page.send('Page.navigate', { url: `http://localhost:${PORT}/?palette=shader&finish=baked&time=13:00` })
  await loaded
  await sleep(WAIT)
  // The preview shows the room and its title, not the settings panel.
  await page.send('Runtime.evaluate', {
    expression: `document.head.insertAdjacentHTML('beforeend',
      '<style>.settings, .back, .title__hint { display: none !important; }</style>')`,
  })
  await sleep(300)
  const { data } = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  writeFileSync(shot, Buffer.from(data, 'base64'))
  page.close()
  execFileSync('sips', [
    '-z', String(HEIGHT), String(WIDTH),
    '-s', 'format', 'jpeg',
    '-s', 'formatOptions', '82',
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
