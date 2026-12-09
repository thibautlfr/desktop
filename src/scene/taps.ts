/**
 * Tells taps, double taps, drags and pinches apart on the scene, from its
 * pointer events. A press that never hears its release (lifted over a label,
 * or swallowed by a gesture of the browser) must not outlive its gesture:
 * left behind, it made every later tap look like a pinch, so no object
 * answered a tap any more and the double tap never came.
 */

/** Two taps this close in time and place make a double tap. */
export const DOUBLE_TAP_MS = 320
export const DOUBLE_TAP_PX = 40
/** A press longer or further than this is no tap. */
const TAP_MS = 300
const TAP_PX = 10

export interface Press {
  id: number
  x: number
  y: number
  time: number
  /** The first finger of a gesture, or the mouse: no other press is still down. */
  primary: boolean
}

export type Release = 'tap' | 'double' | 'drag'

export class Taps {
  private presses = new Map<number, Press>()
  private pinched = false
  private last: { x: number; y: number; time: number } | null = null
  /** The click that follows the release is no click: it ended a drag, a pinch or a double tap. */
  swallow = false

  /** Whether presses were left behind by a gesture that never ended: they are dropped. */
  down(press: Press): boolean {
    const stale = press.primary && this.presses.size > 0
    if (press.primary) this.presses.clear()
    if (this.presses.size === 0) this.pinched = false
    this.presses.set(press.id, press)
    // A pinch is no tap.
    if (this.presses.size > 1) {
      this.pinched = true
      this.last = null
    }
    return stale
  }

  /** What the release ended, if it was one of ours. */
  up(release: Omit<Press, 'primary'>): Release | null {
    const start = this.presses.get(release.id)
    if (!start) return null
    this.presses.delete(release.id)
    const still = Math.hypot(release.x - start.x, release.y - start.y) < TAP_PX
    if (!still || this.pinched || release.time - start.time > TAP_MS) {
      this.swallow = true
      this.last = null
      return 'drag'
    }
    const twice =
      this.last !== null &&
      release.time - this.last.time < DOUBLE_TAP_MS &&
      Math.hypot(release.x - this.last.x, release.y - this.last.y) < DOUBLE_TAP_PX
    this.last = twice ? null : { x: release.x, y: release.y, time: release.time }
    this.swallow = twice
    return twice ? 'double' : 'tap'
  }

  cancel(id: number) {
    this.presses.delete(id)
    this.last = null
  }
}
