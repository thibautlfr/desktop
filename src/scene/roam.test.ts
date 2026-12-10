import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import {
  DOUBLE_TAP_ZOOM,
  OVERSHOOT,
  SLANTED_OVERSHOOT,
  clampTarget,
  doubleTapDistance,
  ontoPlane,
  roomOutline,
  shotAxes,
  slack,
} from './roam'

const center = new THREE.Vector3(0.05, 0.98, -0.05)
const direction = new THREE.Vector3(-6, 5.4, 6).sub(center).normalize()
const outline = roomOutline(center, direction)
const across = outline.find((band) => band.x === 1 && band.y === 0)!
const upward = outline.find((band) => band.x === 0 && band.y === 1)!
const halfHeight = Math.tan(THREE.MathUtils.degToRad(6))
const fit = 22
const options = { center, direction, outline, fit, halfHeight, aspect: 1.6 }
const { right, up } = shotAxes(direction)
const onScreen = (target: THREE.Vector3) => {
  const offset = target.clone().sub(center)
  return { u: offset.dot(right), v: offset.dot(up) }
}

describe('roomOutline', () => {
  it('draws the room as a hexagon: across, up and its four slanted sides', () => {
    expect(outline).toHaveLength(4)
    expect(across.high).toBeGreaterThan(1.5)
    expect(upward.low).toBeLessThan(-1.5)
  })
})

describe('clampTarget', () => {
  it('keeps the room shot on its centre', () => {
    const target = center.clone().add(new THREE.Vector3(1, 0.5, -0.3))
    clampTarget(target, { ...options, distance: fit })
    expect(target.distanceTo(center)).toBeLessThan(1e-9)
  })

  it('lets the target move once zoomed in, a little past the room’s side', () => {
    const target = center.clone().addScaledVector(right, 10)
    clampTarget(target, { ...options, distance: 6 })
    const { u } = onScreen(target)
    const half = halfHeight * 6 * 1.6
    expect(u).toBeGreaterThan(0.5)
    expect(u + half).toBeLessThanOrEqual(across.high + OVERSHOOT * half + 1e-6)
  })

  it('keeps a zoomed frame on the room in its corners, not on the bounding box', () => {
    const target = center.clone().addScaledVector(right, -10).addScaledVector(up, 10)
    clampTarget(target, { ...options, distance: 6 })
    const { u, v } = onScreen(target)
    const halfY = halfHeight * 6
    const halfX = halfY * 1.6
    for (const band of outline) {
      const reach = Math.abs(band.x) * halfX + Math.abs(band.y) * halfY
      const slanted = band.x !== 0 && band.y !== 0
      const [low, high] = slack(band.low, band.high, reach, 1, slanted ? SLANTED_OVERSHOOT : OVERSHOOT)
      const along = u * band.x + v * band.y
      expect(along).toBeGreaterThanOrEqual(low - 1e-4)
      expect(along).toBeLessThanOrEqual(high + 1e-4)
    }
    // Short of the top left corner of the bounding box.
    expect(v).toBeLessThan(upward.high - halfY * (1 - OVERSHOOT) - 0.1)
  })

  it('keeps the whole room in a frame taller than it', () => {
    const tall = { ...options, aspect: 0.46, fit: 50 }
    const target = center.clone().addScaledVector(up, 10)
    clampTarget(target, { ...tall, distance: 45 })
    const { v } = onScreen(target)
    const half = halfHeight * 45
    expect(v).toBeGreaterThan(0)
    // The frame's bottom edge stays below the room's, with some margin.
    expect(v - half).toBeLessThanOrEqual(upward.low - OVERSHOOT * half + 1e-6)
  })

  it('keeps the target in the plane square to the shot', () => {
    const target = center.clone().addScaledVector(direction, 2)
    clampTarget(target, { ...options, distance: 6 })
    expect(target.clone().sub(center).dot(direction)).toBeCloseTo(0, 9)
  })

  it('lets less through the further out the camera is', () => {
    const reach = (distance: number) => {
      const target = center.clone().addScaledVector(up, 10)
      clampTarget(target, { ...options, distance })
      return onScreen(target).v
    }
    expect(reach(5)).toBeGreaterThan(reach(10))
    expect(reach(10)).toBeGreaterThanOrEqual(reach(20))
  })
})

describe('ontoPlane', () => {
  it('slides the target along the line of sight onto the plane', () => {
    const eye = center.clone().addScaledVector(direction, 10).add(new THREE.Vector3(0.3, 0, 0))
    const target = center.clone().add(new THREE.Vector3(0.5, 0.2, 0.4))
    const sight = target.clone().sub(eye).normalize()
    ontoPlane(target, eye, center, direction)
    expect(target.clone().sub(center).dot(direction)).toBeCloseTo(0, 9)
    expect(target.clone().sub(eye).normalize().dot(sight)).toBeCloseTo(1, 9)
  })
})

describe('doubleTapDistance', () => {
  const closest = 4

  it('zooms in from the room shot, as on a map', () => {
    expect(doubleTapDistance(fit, closest)).toBeCloseTo(fit / DOUBLE_TAP_ZOOM)
  })

  it('stops at the closest', () => {
    expect(doubleTapDistance(closest * 1.5, closest)).toBe(closest)
  })

  it('goes back to the room shot from the closest, or nearly', () => {
    expect(doubleTapDistance(closest, closest)).toBeNull()
    expect(doubleTapDistance(closest * 1.1, closest)).toBeNull()
  })

  it('reaches the closest in a few double taps, then the room shot', () => {
    let distance: number | null = fit
    const steps: (number | null)[] = []
    while (distance !== null && steps.length < 10) {
      distance = doubleTapDistance(distance, closest)
      steps.push(distance)
    }
    expect(steps.at(-1)).toBeNull()
    expect(steps.length).toBeLessThanOrEqual(4)
  })
})
