import * as THREE from 'three'
import { BACK, DEPTH, HEIGHT, RIGHT, SLAB, WALL, WIDTH } from './dims'

/**
 * Where the visitor may look once zoomed in. The camera's target slides in
 * a plane through the room's centre, square to the room shot, so the view
 * stays nearly isometric. Seen in that shot the room is a hexagon; across
 * each of its sides (and across and up the screen), either the frame holds
 * the whole room or the room fills the frame: the view never drifts off the
 * room. The further the visitor zooms out, the less room there is to move,
 * until the full shot is back on its centre.
 */

/** The room shot's axes: across the screen and up it, both in the plane. */
export function shotAxes(direction: THREE.Vector3) {
  const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize()
  const up = direction.clone().cross(right).normalize()
  return { right, up }
}

/**
 * The room's extent along one direction of the screen (x across, y up),
 * in metres from its centre.
 */
export interface Band {
  x: number
  y: number
  low: number
  high: number
}

type Point = [number, number]

/** The convex hull of points, counter-clockwise (Andrew's monotone chain). */
function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: Point[]) => {
    const chain: Point[] = []
    for (const p of list) {
      while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], p) <= 1e-12) chain.pop()
      chain.push(p)
    }
    chain.pop()
    return chain
  }
  return [...half(sorted), ...half([...sorted].reverse())]
}

/**
 * The room's outline in the shot: its extent across the screen, up it and
 * square to each side of the hexagon it draws.
 */
export function roomOutline(center: THREE.Vector3, direction: THREE.Vector3): Band[] {
  const { right, up } = shotAxes(direction)
  const corners: Point[] = []
  const corner = new THREE.Vector3()
  for (const x of [-WIDTH / 2, RIGHT + WALL])
    for (const y of [-SLAB, HEIGHT])
      for (const z of [BACK - WALL, DEPTH / 2]) {
        corner.set(x, y, z).sub(center)
        corners.push([corner.dot(right), corner.dot(up)])
      }
  const directions: Point[] = [
    [1, 0],
    [0, 1],
  ]
  const outline = hull(corners)
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    const normal: Point = [(b[1] - a[1]) / length, -(b[0] - a[0]) / length]
    // Opposite sides give the same band: keep one.
    if (directions.some(([x, y]) => Math.abs(Math.abs(x * normal[0] + y * normal[1]) - 1) < 1e-6)) return
    directions.push(normal)
  })
  return directions.map(([x, y]) => {
    const along = corners.map(([u, v]) => u * x + v * y)
    return { x, y, low: Math.min(...along), high: Math.max(...along) }
  })
}

/**
 * How far past the room's outline a frame smaller than the room may go, as
 * a share of its reach: enough to bring what stands at the edge (the cat on
 * its tree, the skate decks) to the middle of the screen. Further past the
 * slanted sides, where only a corner of the frame goes off the room: else a
 * pinch on the skate decks drifts away from the fingers while the frame,
 * tall on a phone, is still too big to fit in the room's top corner.
 */
export const OVERSHOOT = 0.4
export const SLANTED_OVERSHOOT = 0.65

/**
 * Where the frame's centre may go along one direction, for a frame that
 * reaches that far from its centre: a frame smaller than the room stays
 * inside its outline (give or take OVERSHOOT), a larger one keeps the whole
 * room in sight. The centre itself is always allowed, and the further out,
 * the less room to move (freedom, 0 to 1).
 */
export function slack(
  low: number,
  high: number,
  reach: number,
  freedom: number,
  overshoot = OVERSHOOT,
): [number, number] {
  const inner = reach * (1 - overshoot)
  const a = low + inner
  const b = high - inner
  return [Math.min(0, a, b) * freedom, Math.max(0, a, b) * freedom]
}

/**
 * How free the visitor is to move at a distance, from 0 at the room shot
 * to 1 a little closer in: at the room shot itself the target is always
 * back on the centre, whatever the outline.
 */
export function freedomAt(distance: number, fit: number) {
  return THREE.MathUtils.clamp((1 - distance / fit) * 10, 0, 1)
}

/**
 * Slides a target along the line of sight onto the plane: what the camera
 * sees does not change, only the point it turns around. Zooming toward the
 * pointer leaves the target a little off the plane once the camera has
 * turned; moving it straight back would shift the view sideways.
 */
export function ontoPlane(
  target: THREE.Vector3,
  eye: THREE.Vector3,
  center: THREE.Vector3,
  direction: THREE.Vector3,
) {
  const sight = target.clone().sub(eye)
  const across = sight.dot(direction)
  if (Math.abs(across) < 1e-9) return
  const t = center.clone().sub(eye).dot(direction) / across
  if (t > 0) target.copy(eye).addScaledVector(sight, t)
}

/**
 * Brings a target on the plane back within what may be looked at from a
 * distance. Returns how far it moved, for the camera to follow.
 */
export function clampTarget(
  target: THREE.Vector3,
  options: {
    center: THREE.Vector3
    direction: THREE.Vector3
    outline: Band[]
    distance: number
    fit: number
    /** Half the frame's height, at a distance of 1. */
    halfHeight: number
    aspect: number
  },
): THREE.Vector3 {
  const { center, direction, outline, distance, fit, halfHeight, aspect } = options
  const { right, up } = shotAxes(direction)
  const offset = target.clone().sub(center)
  const freedom = freedomAt(distance, fit)
  const halfY = halfHeight * distance
  const halfX = halfY * aspect
  const bounds = outline.map((band) =>
    slack(
      band.low,
      band.high,
      Math.abs(band.x) * halfX + Math.abs(band.y) * halfY,
      freedom,
      band.x === 0 || band.y === 0 ? OVERSHOOT : SLANTED_OVERSHOOT,
    ),
  )
  // Every band holds the centre: going round them a few times settles on a
  // point inside all of them.
  let u = offset.dot(right)
  let v = offset.dot(up)
  for (let pass = 0; pass < 8; pass++) {
    let still = true
    outline.forEach((band, i) => {
      const along = u * band.x + v * band.y
      const [low, high] = bounds[i]
      const fix = along < low ? low - along : along > high ? high - along : 0
      if (Math.abs(fix) < 1e-12) return
      still = false
      u += fix * band.x
      v += fix * band.y
    })
    if (still) break
  }
  const clamped = center.clone().addScaledVector(right, u).addScaledVector(up, v)
  const moved = clamped.clone().sub(target)
  target.copy(clamped)
  return moved
}

/** A double tap or a double click brings the camera this many times closer. */
export const DOUBLE_TAP_ZOOM = 2.5

/**
 * Where a double tap takes the camera, as on a map: closer, toward the
 * finger, down to the closest; from the closest already, or nearly, back
 * to the room shot (null).
 */
export function doubleTapDistance(distance: number, closest: number): number | null {
  if (distance <= closest * 1.2) return null
  return Math.max(closest, distance / DOUBLE_TAP_ZOOM)
}
