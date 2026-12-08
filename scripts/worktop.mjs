// Builds the worktop's walnut texture (public/worktop.webp) from a square
// swatch of the real IKEA walnut-effect laminate, kept out of the
// repository in refs/textures/worktop-swatch.webp.
//
//   node scripts/worktop.mjs
//
// One square repeated along a 2.46 m worktop shows its seams and its
// pattern, so the swatch is laid like this:
//   - it covers the whole depth, so no band repeats from front to back;
//   - it is stretched 1.5× more along the grain, which runs along the
//     worktop as on the real one: fewer, longer patches;
//   - side by side, the patches meet along the cheapest cut through their
//     overlap: they share the same rows of the swatch, so the cut finds a
//     path where both agree and the grain runs on through it.
// Needs dwebp and cwebp (brew install webp).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const scratch = mkdtempSync(join(tmpdir(), 'desktop-worktop-'))

// The worktop (src/scene/dims.ts): 2.46 m by 0.64 m.
const W = 4096
const H = Math.round((W * 0.64) / 2.46)
const STRETCH = 1.5
const OVERLAP = 240
const FEATHER = 6

function readPpm(file) {
  const buf = readFileSync(file)
  let i = 0
  const fields = []
  while (fields.length < 4) {
    let s = ''
    while (/\s/.test(String.fromCharCode(buf[i]))) i++
    while (!/\s/.test(String.fromCharCode(buf[i]))) s += String.fromCharCode(buf[i++])
    fields.push(s)
  }
  return { width: +fields[1], height: +fields[2], data: buf.subarray(i + 1) }
}

const swatchPpm = join(scratch, 'swatch.ppm')
execFileSync('dwebp', [join(root, 'refs/textures/worktop-swatch.webp'), '-ppm', '-o', swatchPpm], { stdio: 'ignore' })
const swatch = readPpm(swatchPpm)

// The bands slant, each its own way: they meet the right edge lower or
// higher than they leave the left one, and patches set end to end would
// step. So the swatch is warped: each row of the left edge is matched to
// the row of the right edge that looks like it (dynamic time warping of
// the two edges' profiles), and the swatch is bent between the two so its
// right edge lines up with its left.
function profile(from, to) {
  const rows = new Float32Array(swatch.height)
  for (let y = 0; y < swatch.height; y++) {
    for (let x = from; x < to; x++) {
      const o = (y * swatch.width + x) * 3
      rows[y] += (swatch.data[o] + swatch.data[o + 1] + swatch.data[o + 2]) / (3 * (to - from))
    }
  }
  return rows
}
const left = profile(0, 40)
const right = profile(swatch.width - 40, swatch.width)
const N = swatch.height
const BAND = 90 // the most two matched rows may be apart
const STEP_PENALTY = 30 // keeps the match from wandering off the diagonal
const total = new Float32Array(N * N).fill(Infinity)
const move = new Uint8Array(N * N) // 0 diagonal, 1 from above, 2 from the left
for (let i = 0; i < N; i++) {
  for (let j = Math.max(0, i - BAND); j <= Math.min(N - 1, i + BAND); j++) {
    const cost = (left[i] - right[j]) ** 2
    // Free start along the first row and column: the edges may begin offset.
    if (i === 0 || j === 0) {
      total[i * N + j] = cost
      continue
    }
    const diagonal = total[(i - 1) * N + j - 1]
    const above = total[(i - 1) * N + j] + STEP_PENALTY
    const beside = total[i * N + j - 1] + STEP_PENALTY
    const best = Math.min(diagonal, above, beside)
    move[i * N + j] = best === diagonal ? 0 : best === above ? 1 : 2
    total[i * N + j] = cost + best
  }
}
// Free end too: the cheapest cell on the last row or column, per step.
let end = [N - 1, N - 1]
let endCost = Infinity
for (let k = N - 1 - BAND; k < N; k++) {
  for (const [i, j] of [
    [N - 1, k],
    [k, N - 1],
  ]) {
    const c = total[i * N + j] / (i + j)
    if (c < endCost) {
      endCost = c
      end = [i, j]
    }
  }
}
const sums = new Float32Array(N)
const counts = new Float32Array(N)
let [i, j] = end
const last = i
while (true) {
  sums[i] += j
  counts[i]++
  if (i === 0 || j === 0) break
  const m = move[i * N + j]
  if (m === 0) {
    i--
    j--
  } else if (m === 1) i--
  else j--
}
const first = i
// The right-edge row of each left-edge row, smoothed.
const raw = new Float32Array(N)
for (let r = first; r <= last; r++) raw[r] = sums[r] / counts[r]
const match = new Float32Array(N)
for (let r = first; r <= last; r++) {
  let sum = 0
  let n = 0
  for (let q = Math.max(first, r - 12); q <= Math.min(last, r + 12); q++) {
    sum += raw[q]
    n++
  }
  match[r] = sum / n
}
const span = last - first
const scale = H / span

const patchWidth = Math.round(swatch.width * scale * STRETCH)
const step = patchWidth - OVERLAP

/** The patch's colour at (u, y), sampled bilinear from the swatch. */
function patch(u, y, c) {
  const x = Math.min(u / (scale * STRETCH), swatch.width - 1.001)
  // The left edge's row, bent toward the matching right-edge row.
  const row = Math.min(first + y / scale, last)
  const r0 = Math.floor(row)
  const target = match[r0] + (match[Math.min(r0 + 1, last)] - match[r0]) * (row - r0)
  const sy = Math.min(Math.max(row + (target - row) * (x / (swatch.width - 1)), 0), swatch.height - 1.001)
  const x0 = Math.floor(x)
  const y0 = Math.floor(sy)
  const fx = x - x0
  const fy = sy - y0
  const at = (xx, yy) => swatch.data[(yy * swatch.width + xx) * 3 + c]
  const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx
  const bottom = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx
  return top * (1 - fy) + bottom * fy
}

// Patch n starts at n * step. In the overlap after it, a cut column by
// column (one per row, moving at most a pixel from one row to the next)
// hands over to patch n + 1 where the two differ least.
const out = Buffer.alloc(W * H * 3)
const patches = Math.ceil((W - OVERLAP) / step)
const cuts = []
for (let n = 0; n < patches - 1; n++) {
  const start = (n + 1) * step // where patch n + 1 begins
  const cost = new Float32Array(H * OVERLAP)
  for (let y = 0; y < H; y++) {
    for (let k = 0; k < OVERLAP; k++) {
      let e = 0
      for (let c = 0; c < 3; c++) e += (patch(step + k, y, c) - patch(k, y, c)) ** 2
      cost[y * OVERLAP + k] = e
    }
  }
  const from = new Int8Array(H * OVERLAP)
  for (let y = 1; y < H; y++) {
    for (let k = 0; k < OVERLAP; k++) {
      let best = Infinity
      for (const d of [-1, 0, 1]) {
        const j = k + d
        if (j < FEATHER || j >= OVERLAP - FEATHER) continue
        const t = cost[(y - 1) * OVERLAP + j]
        if (t < best) {
          best = t
          from[y * OVERLAP + k] = d
        }
      }
      cost[y * OVERLAP + k] += best
    }
  }
  const cut = new Int32Array(H)
  let k = FEATHER
  for (let j = FEATHER; j < OVERLAP - FEATHER; j++) {
    if (cost[(H - 1) * OVERLAP + j] < cost[(H - 1) * OVERLAP + k]) k = j
  }
  for (let y = H - 1; y >= 0; y--) {
    cut[y] = start + k
    k += from[y * OVERLAP + k]
  }
  cuts.push(cut)
}

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    // The patch whose cut is left of x, and how far past it.
    let n = 0
    while (n < cuts.length && x >= cuts[n][y] + FEATHER) n++
    const o = (y * W + x) * 3
    for (let c = 0; c < 3; c++) {
      let value = patch(x - n * step, y, c)
      if (n < cuts.length && x > cuts[n][y] - FEATHER) {
        // Feathered across the cut into the next patch.
        const t = (x - cuts[n][y] + FEATHER) / (2 * FEATHER)
        value = (1 - t) * value + t * patch(x - (n + 1) * step, y, c)
      }
      out[o + c] = Math.round(value)
    }
  }
}

const ppm = join(scratch, 'worktop.ppm')
writeFileSync(ppm, Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), out]))
execFileSync('cwebp', ['-q', '80', ppm, '-o', join(root, 'public/worktop.webp')], { stdio: 'ignore' })
console.log(`public/worktop.webp: ${W}×${H}, ${patches} patches, rows ${first} to ${last} of the swatch`)
