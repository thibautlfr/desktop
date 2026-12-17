import { BACK, DEPTH, RIGHT, WIDTH } from './dims'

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
  const columns = Math.ceil(WIDTH / BOARD)
  for (let c = 0; c < columns; c++) {
    const x0 = -WIDTH / 2 + c * BOARD
    const width = Math.min(BOARD, RIGHT - x0)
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
