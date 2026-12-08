import * as THREE from 'three'

/**
 * A box with rounded edges and corners, light enough to bake: the flat
 * part of each face is a single quad, only the edges are subdivided.
 * (three's RoundedBoxGeometry grids every face evenly: about eight times
 * the vertices for the same silhouette.)
 *
 * flatBottom keeps the bottom square: the sides come straight down to a
 * flat bottom face, rounded only in plan.
 */
export function roundedBox(
  width: number,
  height: number,
  depth: number,
  radius: number,
  segments: number,
  flatBottom = false,
) {
  const size = [width, height, depth]
  // Along each axis: the points of the near edge then the far edge, as
  // (position of the flat part's end, direction of the rounding).
  const axis = size.map((s) => {
    const inner = s / 2 - radius
    const points: [number, number][] = []
    for (let k = 0; k <= segments; k++) points.push([-inner, -(1 - k / segments)])
    for (let k = 0; k <= segments; k++) points.push([inner, k / segments])
    return points
  })

  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const p = new THREE.Vector3()
  const n = new THREE.Vector3()

  // Each face: its normal axis and side, and the two axes it spans.
  const faces: [number, 1 | -1, number, number][] = [
    [0, 1, 2, 1],
    [0, -1, 2, 1],
    [1, 1, 0, 2],
    [1, -1, 0, 2],
    [2, 1, 0, 1],
    [2, -1, 0, 1],
  ]
  for (const [normalAxis, side, uAxis, vAxis] of faces) {
    const start = positions.length / 3
    const fixed = side > 0 ? axis[normalAxis][axis[normalAxis].length - 1] : axis[normalAxis][0]
    const count = axis[uAxis].length
    for (let j = 0; j < count; j++) {
      for (let i = 0; i < count; i++) {
        const coords: [number, number][] = []
        coords[normalAxis] = fixed
        coords[uAxis] = axis[uAxis][i]
        coords[vAxis] = axis[vAxis][j]
        n.set(coords[0][1], coords[1][1], coords[2][1]).normalize()
        p.set(coords[0][0], coords[1][0], coords[2][0]).addScaledVector(n, radius)
        if (flatBottom && coords[1][1] < 0) {
          // Below the bottom's rounding: round in plan only, straight down.
          n.set(coords[0][1], 0, coords[2][1])
          if (n.lengthSq() > 0) n.normalize()
          p.set(coords[0][0] + n.x * radius, coords[1][0] + coords[1][1] * radius, coords[2][0] + n.z * radius)
          if (normalAxis === 1) n.set(0, -1, 0)
        }
        positions.push(p.x, p.y, p.z)
        normals.push(n.x, n.y, n.z)
        uvs.push(
          (p.getComponent(uAxis) + size[uAxis] / 2) / size[uAxis],
          (p.getComponent(vAxis) + size[vAxis] / 2) / size[vAxis],
        )
      }
    }
    // Wind every face outwards: (u, v, normal) is right-handed or not.
    const flip = ((uAxis - normalAxis + 3) % 3 === 1 ? 1 : -1) * side < 0
    for (let j = 0; j < count - 1; j++) {
      for (let i = 0; i < count - 1; i++) {
        const a = start + j * count + i
        const b = a + 1
        const c = a + count
        const d = c + 1
        if (flip) indices.push(a, c, b, b, c, d)
        else indices.push(a, b, c, b, d, c)
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geometry
}
