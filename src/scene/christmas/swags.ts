import * as THREE from 'three'
import { BACK, DEPTH, HEIGHT, LEFT, RIGHT } from '../dims'

/**
 * The garland's path: swags along the top of both walls, just under the
 * trim, hooked to the wall at regular points and sagging between them.
 */
const HOOK_Y = HEIGHT - 0.085
/** How far the garland's middle hangs off the wall. */
const OFF_WALL = 0.035
const SAG = 0.12

interface Run {
  from: THREE.Vector3
  to: THREE.Vector3
  swags: number
  /** Out of the wall, into the room. */
  normal: THREE.Vector3
}

const RUNS: Run[] = [
  {
    from: new THREE.Vector3(LEFT + 0.1, HOOK_Y, BACK + OFF_WALL),
    to: new THREE.Vector3(RIGHT - OFF_WALL, HOOK_Y, BACK + OFF_WALL),
    swags: 6,
    normal: new THREE.Vector3(0, 0, 1),
  },
  {
    from: new THREE.Vector3(RIGHT - OFF_WALL, HOOK_Y, BACK + OFF_WALL),
    to: new THREE.Vector3(RIGHT - OFF_WALL, HOOK_Y, DEPTH / 2 - 0.1),
    swags: 5,
    normal: new THREE.Vector3(-1, 0, 0),
  },
]

export interface Sample {
  position: THREE.Vector3
  tangent: THREE.Vector3
  /** Out of the wall. */
  normal: THREE.Vector3
}

/** The point at t (0 to 1) along one swag: a parabola, close enough to a chain's curve. */
function swagPoint(run: Run, swag: number, t: number) {
  const a = (swag + t) / run.swags
  const point = run.from.clone().lerp(run.to, a)
  point.y -= SAG * 4 * t * (1 - t)
  // The middle of the swag hangs a little further from the wall.
  point.addScaledVector(run.normal, 0.012 * 4 * t * (1 - t))
  return point
}

/** Points every `step` metres along the whole garland, with their direction. */
export function garlandSamples(step: number): Sample[] {
  const samples: Sample[] = []
  for (const run of RUNS) {
    for (let swag = 0; swag < run.swags; swag++) {
      // Fine steps along the curve, then resampled by length.
      const fine: THREE.Vector3[] = []
      for (let i = 0; i <= 64; i++) fine.push(swagPoint(run, swag, i / 64))
      let carried = 0
      for (let i = 1; i < fine.length; i++) {
        const a = fine[i - 1]
        const b = fine[i]
        const length = a.distanceTo(b)
        const tangent = b.clone().sub(a).normalize()
        while (carried <= length) {
          samples.push({ position: a.clone().lerp(b, carried / length), tangent, normal: run.normal })
          carried += step
        }
        carried -= length
      }
    }
  }
  return samples
}

/** A smooth curve through the whole garland, for a wire. */
export function garlandWire(): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>()
  for (const run of RUNS)
    for (let swag = 0; swag < run.swags; swag++) {
      const points: THREE.Vector3[] = []
      for (let i = 0; i <= 24; i++) points.push(swagPoint(run, swag, i / 24))
      path.add(new THREE.CatmullRomCurve3(points))
    }
  return path
}
