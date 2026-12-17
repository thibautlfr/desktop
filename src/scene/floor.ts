import { BACK, CHRISTMAS_EXTRA, DEPTH, LEFT, RIGHT, WIDTH } from './dims'

const USUAL_WIDTH = WIDTH - CHRISTMAS_EXTRA

export const BOARD = 0.19

export interface Board {
  x: number
  z: number
  length: number
  width: number
  /** 0 to 1: how much lighter or darker than the others. */
  shade: number
  /** Seed of the board's own grain. */
  grain: number
}

/** A small seeded random, so the boards are the same at every load. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

let cached: Board[] | null = null

/** Straight light-oak boards running from the desk towards the room. */
export function floorBoards(): Board[] {
  if (cached) return cached
  const random = seeded(7)
  const result: Board[] = []
  // The usual room's boards first, from its left end, then at Christmas
  // the extra ones further left: the boards under the desk never move.
  const usualLeft = RIGHT - USUAL_WIDTH
  const starts: number[] = []
  for (let x0 = usualLeft; x0 < RIGHT - 1e-6; x0 += BOARD) starts.push(x0)
  for (let x0 = usualLeft - BOARD; x0 > LEFT - BOARD + 1e-6; x0 -= BOARD) starts.push(x0)
  for (const start of starts) {
    const x0 = Math.max(start, LEFT)
    const width = Math.min(start + BOARD, RIGHT) - x0
    let z = BACK - random() * 0.9
    while (z < DEPTH / 2) {
      const length = 0.9 + random() * 0.7
      const start = Math.max(z, BACK)
      const end = Math.min(z + length, DEPTH / 2)
      if (end - start > 0.05) {
        const shade = random()
        result.push({
          x: x0 + width / 2,
          z: (start + end) / 2,
          length: end - start,
          width,
          shade,
          grain: (shade * 7919) % 1,
        })
      }
      z += length
    }
  }
  cached = result
  return result
}
