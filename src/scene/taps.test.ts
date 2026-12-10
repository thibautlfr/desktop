import { describe, expect, it } from 'vitest'
import { DOUBLE_TAP_MS, Taps } from './taps'

const tap = (taps: Taps, time: number, id = 1, x = 100, y = 100) => {
  taps.down({ id, x, y, time, primary: true })
  return taps.up({ id, x, y, time: time + 40 })
}

describe('Taps', () => {
  it('tells a double tap from two taps far apart in time', () => {
    const taps = new Taps()
    expect(tap(taps, 0)).toBe('tap')
    expect(tap(taps, 150)).toBe('double')
    expect(taps.swallow).toBe(true)
    expect(tap(taps, 1000)).toBe('tap')
    expect(tap(taps, 1000 + DOUBLE_TAP_MS + 100)).toBe('tap')
  })

  it('takes a pinch for no tap, and its click for no click', () => {
    const taps = new Taps()
    taps.down({ id: 1, x: 100, y: 100, time: 0, primary: true })
    taps.down({ id: 2, x: 200, y: 100, time: 10, primary: false })
    expect(taps.up({ id: 1, x: 100, y: 100, time: 60 })).toBe('drag')
    expect(taps.up({ id: 2, x: 200, y: 100, time: 70 })).toBe('drag')
    expect(taps.swallow).toBe(true)
    expect(tap(taps, 200, 3)).toBe('tap')
    expect(taps.swallow).toBe(false)
  })

  it('takes a drag for no tap', () => {
    const taps = new Taps()
    taps.down({ id: 1, x: 100, y: 100, time: 0, primary: true })
    expect(taps.up({ id: 1, x: 160, y: 100, time: 40 })).toBe('drag')
  })

  // A press whose release was never heard used to stay counted for good:
  // every tap after it looked like a pinch, so nothing answered a tap.
  it('drops a press that never heard its release', () => {
    const taps = new Taps()
    taps.down({ id: 1, x: 100, y: 100, time: 0, primary: true })
    expect(taps.down({ id: 2, x: 100, y: 100, time: 2000, primary: true })).toBe(true)
    expect(taps.up({ id: 2, x: 100, y: 100, time: 2040 })).toBe('tap')
    expect(taps.swallow).toBe(false)
    expect(tap(taps, 2200, 3)).toBe('double')
  })

  it('ignores a release it did not see pressed', () => {
    const taps = new Taps()
    expect(taps.up({ id: 9, x: 0, y: 0, time: 0 })).toBeNull()
  })
})
