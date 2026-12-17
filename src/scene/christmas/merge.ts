import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/**
 * Many small pieces in one geometry, so a garland is one draw call (and
 * one island set for the bake) instead of hundreds of meshes.
 */
export class Pieces {
  private list: THREE.BufferGeometry[] = []

  add(geometry: THREE.BufferGeometry, position: THREE.Vector3, quaternion = new THREE.Quaternion(), scale = 1) {
    const piece = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(
      new THREE.Matrix4().compose(position, quaternion, new THREE.Vector3(scale, scale, scale)),
    )
    for (const name of Object.keys(piece.attributes)) {
      if (!['position', 'normal', 'uv'].includes(name)) piece.deleteAttribute(name)
    }
    this.list.push(piece)
  }

  merge() {
    return this.list.length ? mergeGeometries(this.list) : new THREE.BufferGeometry()
  }
}

/** A small seeded random, so the pieces fall the same at every load. */
export function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** A quaternion turning +y toward a direction. */
export function pointing(direction: THREE.Vector3) {
  return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize())
}
