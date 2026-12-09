/**
 * The noises of a record, generated: no file to download. The surface (hiss,
 * crackles, the scratch that comes back every turn), the stylus landing in
 * the groove and lifting off it. Pure functions on samples, so they can be
 * tested without Web Audio.
 */

/** One turn of a record at 33⅓ rpm, in seconds. */
export const REVOLUTION = 60 / (100 / 3)

/** A seeded random generator (mulberry32): the same seed, the same noises. */
export function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Random = () => number

/** A crackle: one sharp spike, then a few noisy samples dying out fast. */
function click(out: Float32Array, at: number, amplitude: number, tau: number, rand: Random) {
  if (at < 0 || at >= out.length) return
  const sign = rand() < 0.5 ? -1 : 1
  out[at] += amplitude * sign
  const length = Math.min(out.length - at, Math.ceil(tau * 6))
  for (let k = 1; k < length; k++) out[at + k] += amplitude * (rand() * 2 - 1) * Math.exp(-k / tau)
}

/** A low thump, the arm's weight on the plinth. */
function thump(out: Float32Array, at: number, amplitude: number, frequency: number, decay: number, sampleRate: number) {
  const length = Math.min(out.length - at, Math.ceil(decay * 6 * sampleRate))
  for (let k = 0; k < length; k++) {
    const t = k / sampleRate
    const attack = Math.min(1, t / 0.002)
    out[at + k] += amplitude * attack * Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t / decay)
  }
}

/** Soft white noise: one-pole low-pass, a little high-pass so it does not rumble. */
function hiss(out: Float32Array, level: number, sampleRate: number, rand: Random) {
  const low = Math.exp((-2 * Math.PI * 7000) / sampleRate)
  const high = Math.exp((-2 * Math.PI * 250) / sampleRate)
  let lp = 0
  let hp = 0
  for (let i = 0; i < out.length; i++) {
    lp = (1 - low) * (rand() * 2 - 1) + low * lp
    hp = (1 - high) * lp + high * hp
    out[i] += level * 3 * (lp - hp)
  }
}

/** Exponentially distributed: many small ones, a few big ones. */
const exponential = (rand: Random, mean: number) => -Math.log(1 - rand()) * mean

/**
 * The surface of a record, stereo, for a whole number of turns so it loops:
 * a soft hiss, fine crackles, a few pops, and one scratch at the same spot
 * of every turn. Levels are for the full effect, peaks well under 1.
 */
export function surface(sampleRate: number, revolutions = 4, seed = 33): [Float32Array, Float32Array] {
  const rand = random(seed)
  const length = Math.round(REVOLUTION * revolutions * sampleRate)
  const channels: [Float32Array, Float32Array] = [new Float32Array(length), new Float32Array(length)]
  for (const out of channels) hiss(out, 0.0035, sampleRate, rand)
  const tau = (seconds: number) => seconds * sampleRate
  // Both channels hear each crackle, one a little louder: the stylus reads both walls.
  const both = (at: number, amplitude: number, decay: number) => {
    const pan = 0.6 + rand() * 0.4
    const left = rand() < 0.5
    click(channels[0], at, amplitude * (left ? 1 : pan), decay, rand)
    click(channels[1], at, amplitude * (left ? pan : 1), decay, rand)
  }
  // Fine crackles, about 14 a second.
  for (let t = exponential(rand, 1 / 14); t < length / sampleRate; t += exponential(rand, 1 / 14)) {
    both(Math.floor(t * sampleRate), Math.min(0.09, 0.012 + exponential(rand, 0.018)), tau(0.00015 + rand() * 0.0002))
  }
  // A few pops, under one a second.
  for (let t = exponential(rand, 1.4); t < length / sampleRate; t += exponential(rand, 1.4)) {
    both(Math.floor(t * sampleRate), 0.1 + rand() * 0.14, tau(0.0003 + rand() * 0.0004))
  }
  // The scratch, at the same spot of each turn.
  for (let turn = 0; turn < revolutions; turn++) {
    const at = Math.floor((turn + 0.37) * REVOLUTION * sampleRate)
    both(at, 0.16, tau(0.0005))
    both(at + Math.floor(tau(0.004)), 0.06, tau(0.0003))
  }
  return channels
}

/** The stylus landing: a contact click, the arm's thump, a bounce, the lead-in groove crackling. */
export function needleDrop(sampleRate: number, seed = 7): Float32Array {
  const rand = random(seed)
  const out = new Float32Array(Math.round(0.6 * sampleRate))
  const at = (seconds: number) => Math.floor(seconds * sampleRate)
  click(out, 0, 0.28, 0.0004 * sampleRate, rand)
  thump(out, 0, 0.32, 52, 0.05, sampleRate)
  click(out, at(0.028), 0.12, 0.0003 * sampleRate, rand)
  thump(out, at(0.028), 0.12, 60, 0.03, sampleRate)
  for (let i = 0; i < 8; i++) click(out, at(0.05 + rand() * 0.35), 0.04 + rand() * 0.08, 0.0002 * sampleRate, rand)
  return out
}

/** The stylus leaving the groove: a short scrape, a click, a light thump. */
export function needleLift(sampleRate: number, seed = 11): Float32Array {
  const rand = random(seed)
  const out = new Float32Array(Math.round(0.35 * sampleRate))
  const scrape = Math.floor(0.05 * sampleRate)
  let previous = 0
  for (let k = 0; k < scrape; k++) {
    const noise = rand() * 2 - 1
    // The difference of two samples: a thin, high scrape.
    out[k] += 0.05 * (noise - previous) * (1 - k / scrape)
    previous = noise
  }
  const end = Math.floor(0.045 * sampleRate)
  click(out, end, 0.12, 0.0004 * sampleRate, rand)
  thump(out, end, 0.1, 75, 0.03, sampleRate)
  return out
}
