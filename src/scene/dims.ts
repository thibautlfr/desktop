/**
 * The room in metres. Origin at the centre of the floor.
 * The desk wall is the back wall (inner face at z = -DEPTH / 2),
 * the right wall has its inner face at x = WIDTH / 2.
 */
export const WIDTH = 2.9
export const DEPTH = 2.7
export const HEIGHT = 2.3
export const WALL = 0.12
export const SLAB = 0.16

export const BACK = -DEPTH / 2
export const RIGHT = WIDTH / 2

/** IKEA worktop on two Alex units. */
export const DESK = {
  length: 2.46,
  depth: 0.64,
  thickness: 0.038,
  top: 0.74,
  right: RIGHT - 0.16,
  get left() {
    return this.right - this.length
  },
  get centerX() {
    return this.right - this.length / 2
  },
  get front() {
    return BACK + this.depth + 0.01
  },
  get centerZ() {
    return BACK + 0.01 + this.depth / 2
  },
}
