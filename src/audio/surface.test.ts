import { describe, expect, it } from 'vitest'
import { REVOLUTION, needleDrop, needleLift, surface } from './surface'

const RATE = 48000
const peak = (samples: Float32Array) => samples.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
const rms = (samples: Float32Array) => Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length)

describe('the noises of a record', () => {
  it('turn a whole number of times, so the surface loops on the scratch', () => {
    const [left, right] = surface(RATE, 4)
    expect(left.length).toBe(Math.round(REVOLUTION * 4 * RATE))
    expect(right.length).toBe(left.length)
  })

  it('crackle under the music, never clipping', () => {
    for (const channel of surface(RATE)) {
      expect(peak(channel)).toBeGreaterThan(0.1)
      expect(peak(channel)).toBeLessThan(0.6)
      // A soft bed between the crackles.
      expect(rms(channel)).toBeGreaterThan(0.003)
      expect(rms(channel)).toBeLessThan(0.03)
    }
  })

  it('are the same every time', () => {
    expect(surface(RATE, 1)[0]).toEqual(surface(RATE, 1)[0])
  })

  it('land and lift the stylus audibly, briefly', () => {
    for (const sound of [needleDrop(RATE), needleLift(RATE)]) {
      expect(peak(sound)).toBeGreaterThan(0.1)
      expect(peak(sound)).toBeLessThan(0.8)
      expect(sound.length / RATE).toBeLessThan(1)
    }
  })
})
