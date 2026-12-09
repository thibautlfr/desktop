import { RIGHT } from '../dims'

/**
 * A low cabinet of Thibaut's own design (2026-12-08), against the right
 * wall between the radiator and the cat tree, under the Gentle Mates flag: an
 * open niche of game boxes over two doors, lacquered coral, on black
 * legs. Nods to his games stand on top.
 */
export const CABINET = {
  /** Along the wall, out from the wall, floor to top. */
  length: 0.72,
  depth: 0.25,
  height: 0.53,
  legs: 0.09,
  panel: 0.018,
  /** The niche's inside height, for 19 cm boxes. */
  niche: 0.22,
  /** Its middle along the wall: clear of the radiator and the cat tree. */
  z: 0.26,
  get back() {
    return RIGHT - 0.01
  },
  get front() {
    return this.back - this.depth
  },
  get shelf() {
    return this.height - this.panel - this.niche
  },
}
