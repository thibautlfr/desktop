// Fetches the few third-party images the room shows into public/, so the
// page does not depend on other sites to dress it:
//   - the album covers of the vinyl crate, from Deezer's image CDN
//     (src/data/records.ts) → public/covers/<deezer album id>.jpg
//   - the skate deck graphics, from each maker's flat render, cropped to
//     the deck (src/data/decks.ts) → public/decks/<model>.jpg
//   - the game box covers, from scans of the real boxes, cropped to the
//     insert (src/data/games.ts) → public/games/<id>.jpg
// Run it again after adding an album, a deck or a game: pnpm images
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { RECORDS } from '../src/data/records.ts'
import { DECKS } from '../src/data/decks.ts'
import { CASES, GAMES } from '../src/data/games.ts'

const root = new URL('..', import.meta.url).pathname
const scratch = mkdtempSync(join(tmpdir(), 'desktop-images-'))

async function download(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return Buffer.from(await response.arrayBuffer())
}

mkdirSync(join(root, 'public/covers'), { recursive: true })
for (const record of RECORDS) {
  const url = `https://cdn-images.dzcdn.net/images/cover/${record.cover}/500x500-000000-80-0-0.jpg`
  writeFileSync(join(root, 'public/covers', `${record.deezer}.jpg`), await download(url))
  console.log(`cover  ${record.artist}, ${record.title}`)
}

// The deck, a hair inside its outline so no background shows on the
// rails, stretched over the 1:4 texture its model's UVs expect.
mkdirSync(join(root, 'public/decks'), { recursive: true })
for (const deck of DECKS) {
  const source = join(scratch, `${deck.model}-source`)
  writeFileSync(source, await download(deck.image))
  const [x, y, w, h] = deck.crop
  const insetX = w * 0.012
  const insetY = h * 0.003
  const crop = [w - 2 * insetX, h - 2 * insetY, x + insetX, y + insetY]
    .map((fraction, i) => `${i % 2 ? 'ih' : 'iw'}*${fraction.toFixed(6)}`)
    .join(':')
  execFileSync('ffmpeg', [
    '-loglevel', 'error', '-y', '-i', source,
    '-vf', `crop=${crop},scale=512:2048:flags=lanczos`,
    '-q:v', '3',
    join(root, 'public/decks', `${deck.model}.jpg`),
  ])
  console.log(`deck   ${deck.maker}, ${deck.name}`)
}

// The insert, stretched to its case's proportions: 400 px across, but
// 320 for the narrow Switch boxes. Small files, so the shelf can grow.
mkdirSync(join(root, 'public/games'), { recursive: true })
for (const game of GAMES) {
  const source = join(scratch, `${game.id}-source`)
  writeFileSync(source, await download(game.cover))
  const [height, width] = CASES[game.console].size
  const w = game.console === 'switch2' ? 320 : 400
  const h = Math.round((w * height) / width / 2) * 2
  const filters = []
  if (game.crop) {
    const [x, y, cw, ch] = game.crop
    filters.push(
      `crop=${[cw, ch, x, y].map((fraction, i) => `${i % 2 ? 'ih' : 'iw'}*${fraction.toFixed(6)}`).join(':')}`,
    )
  }
  filters.push(`scale=${w}:${h}:flags=lanczos`)
  execFileSync('ffmpeg', [
    '-loglevel', 'error', '-y', '-i', source,
    '-vf', filters.join(','),
    '-q:v', '3',
    join(root, 'public/games', `${game.id}.jpg`),
  ])
  console.log(`game   ${game.title}`)
}
