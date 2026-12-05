import { useMemo } from 'react'
import * as THREE from 'three'
import { useTheme } from '../theme/ThemeContext'
import { BACK, DEPTH, HEIGHT, RIGHT, SLAB, WALL, WIDTH } from './dims'
import { Part } from './Part'

/** Straight light-oak boards running from the desk towards the room. */
function FloorSeams() {
  const { theme } = useTheme()
  const geometry = useMemo(() => {
    const board = 0.19
    const points: number[] = []
    const y = 0.0015
    for (let x = -WIDTH / 2 + board; x < RIGHT - 0.01; x += board) {
      points.push(x, y, BACK, x, y, DEPTH / 2)
    }
    // Board ends, staggered.
    let column = 0
    for (let x = -WIDTH / 2; x < RIGHT - 0.01; x += board, column++) {
      const offset = ((column * 0.37) % 1) * 1.1
      for (let z = BACK + offset + 0.2; z < DEPTH / 2 - 0.05; z += 1.15) {
        points.push(x, y, z, Math.min(x + board, RIGHT), y, z)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    return g
  }, [])

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={theme.palette.floorSeam} transparent opacity={theme.name === 'identity' ? 0.7 : 0.9} />
    </lineSegments>
  )
}

export function Room() {
  const r = 0.03
  return (
    <group>
      {/* The slab the room floats on. */}
      <Part
        shape={{ box: [WIDTH + WALL, SLAB, DEPTH + WALL], radius: r }}
        position={[WALL / 2 - 0.0005, -SLAB / 2 - 0.005, -WALL / 2]}
        tint="slab"
      />
      <Part
        shape={{ box: [WIDTH, 0.01, DEPTH], radius: 0.004 }}
        position={[0, -0.005, 0]}
        tint="floor"
        plain
      />
      <FloorSeams />

      {/* Desk wall. */}
      <Part
        shape={{ box: [WIDTH + WALL, HEIGHT, WALL], radius: r }}
        position={[WALL / 2, HEIGHT / 2 - 0.01, BACK - WALL / 2]}
        tint="wallBack"
      />
      {/* Right wall. */}
      <Part
        shape={{ box: [WALL, HEIGHT, DEPTH], radius: r }}
        position={[RIGHT + WALL / 2, HEIGHT / 2 - 0.01, 0]}
        tint="wallRight"
      />
      {/* Caps on top of the walls, where the cut shows. */}
      <Part
        shape={{ box: [WIDTH + WALL + 0.002, 0.02, WALL + 0.002], radius: 0.008 }}
        position={[WALL / 2, HEIGHT, BACK - WALL / 2]}
        tint="wallCap"
        plain
      />
      <Part
        shape={{ box: [WALL + 0.002, 0.02, DEPTH + 0.002], radius: 0.008 }}
        position={[RIGHT + WALL / 2, HEIGHT, 0]}
        tint="wallCap"
        plain
      />
      {/* Skirting boards. */}
      <Part shape={{ box: [WIDTH, 0.07, 0.012], radius: 0.004 }} position={[0, 0.035, BACK + 0.006]} tint="wallCap" />
      <Part shape={{ box: [0.012, 0.07, DEPTH], radius: 0.004 }} position={[RIGHT - 0.006, 0.035, 0]} tint="wallCap" />
    </group>
  )
}
