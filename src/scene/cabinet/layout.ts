import { CASES, GAMES, type Console } from '../../data/games'
import { CABINET } from './dims'

/**
 * Where each game box sits in the niche, worked out once: rows standing
 * by console, piles lying down, and where each box shows in the niche's
 * opening for the pointer.
 */

/** The niche's inside along the wall, from the radiator's side. */
const NICHE_START = CABINET.z - CABINET.length / 2 + CABINET.panel + 0.002
/** How far the spines sit back from the cabinet's front edge. */
const INSET = 0.012

/** Each console's stretch of the niche along the wall, the radiator's side first. */
const BAYS: [Console, number][] = [
  ['wii', 0.09],
  ['switch2', 0.08],
  ['xbox360', 0.2],
  ['xbox', 0.08],
  ['ds', 0.195],
]
const startOf = (console: Console) => {
  let z = NICHE_START
  for (const [bay, width] of BAYS) {
    if (bay === console) return z + 0.002
    z += width + 0.003
  }
  return z
}

export const byId = (id: string) => GAMES.find((game) => game.id === id)!

/** Where a box stands, its spine to the room. */
export const spineX = (width: number, nudge = 0) => CABINET.front + INSET + nudge + width / 2

/**
 * Where each box is in the niche: standing on its bottom edge from z
 * along the wall (leaning, it tips toward the radiator, its top on the
 * box before), or lying in a pile from z, y up from the niche's floor.
 */
type Placed =
  | { id: string; standing: true; z: number; lean: number; nudge: number }
  | { id: string; standing: false; z: number; y: number; yaw: number }

/** A row of boxes standing from z, the last one leaning on the others by lean. */
function row(ids: string[], z: number, lean: number): Placed[] {
  let cursor = z
  return ids.map((id, i) => {
    const [height, , thickness] = CASES[byId(id).console].size
    const leaning = i === ids.length - 1 ? lean : 0
    // A leaning box's bottom edge sits out by its height times the sine.
    const at = cursor + height * Math.sin(leaning)
    cursor = at + thickness + 0.001
    return { id, standing: true, z: at, lean: leaning, nudge: [0, 0.002, 0.001][i % 3] }
  })
}

/** A pile of boxes lying on their backs, spines to the room, each a little askew. */
function pile(ids: [string, number][], z: number): Placed[] {
  let y = 0
  return ids.map(([id, yaw]) => {
    const thickness = CASES[byId(id).console].size[2]
    const placed: Placed = { id, standing: false, z, y, yaw }
    y += thickness
    return placed
  })
}

/**
 * The niche, by console from the radiator's side: the Wii, Switch 2 and
 * Xbox boxes standing, the last of each leaning on the others; the Xbox
 * 360 boxes in a pile, Skate 3 on top; the PC boxes in a pile
 * with the DS and 3DS ones on them. The arrows' order is SHELF_ORDER's.
 */
export const NICHE: Placed[] = [
  ...row(['super-mario-galaxy', 'zelda-twilight-princess', 'need-for-speed-carbon'], startOf('wii'), 0.17),
  ...row(['zelda-ocarina-of-time', 'pokemon-pokopia', 'legendes-pokemon-z-a'], startOf('switch2'), 0.2),
  ...row(['cyberpunk-2077', 'red-dead-redemption-2', 'forza-horizon-6'], startOf('xbox'), 0.2),
  ...pile(
    [
      ['watch-dogs', -0.03],
      ['splinter-cell-blacklist', 0.02],
      ['minecraft', -0.015],
      ['skate-3', 0.035],
    ],
    startOf('xbox360'),
  ),
  ...pile(
    [
      ['dofus', 0.02],
      ['project-zomboid', -0.025],
      ['pokemon-platine', 0.04],
      ['pokemon-blanche-2', -0.03],
      ['pokemon-blanche', 0.015],
      ['pokemon-x', -0.045],
    ],
    startOf('ds'),
  ),
]

/**
 * Each box's face in the plane of the niche's opening, at rest, as seen
 * from the room: [id, middle along the wall, half its width, bottom, top]
 * (heights from the niche's floor). The pointer is matched against these,
 * not against the boxes: the box out of its row would hide its
 * neighbours from the pointer.
 */
const FACES: [string, number, number, number, number][] = NICHE.map((placed) => {
  const [height, , thickness] = CASES[byId(placed.id).console].size
  if (placed.standing) {
    const { lean } = placed
    const middle = placed.z + (thickness / 2) * Math.cos(lean) - (height / 2) * Math.sin(lean)
    return [placed.id, middle, thickness / 2, 0, height * Math.cos(lean)]
  }
  return [placed.id, placed.z + height / 2, height / 2, placed.y, placed.y + thickness]
})

/** The box nearest a point of the niche's opening, or none away from the niche. */
export function boxAt(z: number, y: number) {
  if (y < -0.02 || y > CABINET.niche + 0.02) return null
  let best: string | null = null
  let score = Infinity
  for (const [id, middle, half, bottom, top] of FACES) {
    const dz = Math.max(Math.abs(z - middle) - half, 0)
    const dy = Math.max(bottom - y, y - top, 0)
    // Outside: by the distance. Inside more than one (a leaning box), the
    // one whose middle is nearer.
    const s = Math.hypot(dz, dy) + 0.01 * Math.abs(z - middle)
    if (s < score) {
      score = s
      best = id
    }
  }
  return best
}
