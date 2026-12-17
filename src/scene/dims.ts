import { XMAS } from '../season'

/**
 * The room in metres. Origin at the centre of the floor of the room as it
 * is most of the year. The desk wall is the back wall (inner face at
 * z = -DEPTH / 2), the right wall has its inner face at x = RIGHT.
 */
/** At Christmas the room grows to the left, for the tree: everything else stays put. */
export const CHRISTMAS_EXTRA = XMAS ? 0.8 : 0
export const WIDTH = 2.9 + CHRISTMAS_EXTRA
export const DEPTH = 2.7
export const HEIGHT = 2.3
export const WALL = 0.12
export const SLAB = 0.16

export const BACK = -DEPTH / 2
export const RIGHT = 1.45
/** The room's open left end. */
export const LEFT = RIGHT - WIDTH
/** The middle of the room across, 0 most of the year. */
export const MIDDLE = (LEFT + RIGHT) / 2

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

/** The TCL 24G645 on its arm: the panel's centre and size. */
export const MONITOR = {
  x: DESK.centerX - 0.02,
  y: DESK.top + 0.2 + 0.161,
  z: BACK + 0.13,
  width: 0.545,
  height: 0.322,
}

/**
 * The desk chair, pulled back and turned toward the right: the camera
 * glides over its spot on the way to the monitor, and the headrest stands
 * clear of that path (34 to 49 cm, whatever angle the visitor left from).
 */
export const CHAIR = {
  x: DESK.centerX + 0.21,
  z: DESK.front + 0.56,
  rotation: 0.5,
}

/** The turntable on the right end of the desk (Vinyls.tsx): its centre, and its platter's from it. */
export const TURNTABLE = {
  x: DESK.right - 0.55,
  z: BACK + 0.235,
  platterX: -0.05,
}

/** The record crate at the right end of the desk: its centre and size. */
export const CRATE = {
  x: DESK.right - 0.015 - 0.132,
  z: BACK + 0.235,
  width: 0.264,
  depth: 0.35,
  height: 0.17,
  wall: 0.012,
}

/**
 * IKEA VARMBLIXT (Sabine Marcelis), table lamp or wall light: a fat
 * donut of mouth-blown orange glass, Ø 30 cm, 11 cm deep, lit from
 * inside by an integrated LED (85 lm). Its back is flat on a powder-coated
 * steel plate; its hole is a shallow dimple, not a hole through.
 * Source: ikea.com/fr/fr/p/varmblixt-lampe-de-table-applique-led-orange-verre-rond-80499199
 */
export const VARMBLIXT = {
  diameter: 0.3,
  depth: 0.11,
  /**
   * On the desk wall, over the turntable's platter: right above the sleeve
   * of the record playing, which leans on the wall there (its top at
   * 1.05 m), and under the shelf of roses (1.71 m), halfway between.
   */
  x: TURNTABLE.x + TURNTABLE.platterX,
  y: 1.39,
}
