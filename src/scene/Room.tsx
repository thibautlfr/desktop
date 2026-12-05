import { useMemo } from 'react'
import * as THREE from 'three'
import { useTheme } from '../theme/ThemeContext'
import { BACK, DEPTH, HEIGHT, RIGHT, SLAB, WALL, WIDTH } from './dims'
import { Part } from './Part'

const BOARD = 0.19
const GAP = 0.004

/** A small seeded random, so the boards are the same at every load. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/**
 * Straight light-oak boards running from the desk towards the room, each
 * its own rounded piece with a hairline gap, a shade lighter or darker.
 */
function Floor() {
  const { theme } = useTheme()
  const boards = useMemo(() => {
    const random = seeded(7)
    const result: {
      x: number
      z: number
      length: number
      width: number
      shade: number
    }[] = []
    const columns = Math.ceil(WIDTH / BOARD)
    for (let c = 0; c < columns; c++) {
      const x0 = -WIDTH / 2 + c * BOARD
      const width = Math.min(BOARD, RIGHT - x0)
      let z = BACK - random() * 0.9
      while (z < DEPTH / 2) {
        const length = 0.9 + random() * 0.7
        const start = Math.max(z, BACK)
        const end = Math.min(z + length, DEPTH / 2)
        if (end - start > 0.05) {
          result.push({
            x: x0 + width / 2,
            z: (start + end) / 2,
            length: end - start,
            width,
            shade: random(),
          })
        }
        z += length
      }
    }
    return result
  }, [])

  const base = theme.palette.floor
  const colors = useMemo(() => {
    const c = new THREE.Color(base)
    return boards.map((b) => {
      const k = new THREE.Color(c).offsetHSL(0, 0, (b.shade - 0.5) * 0.06)
      return `#${k.getHexString()}` as `#${string}`
    })
  }, [boards, base])

  return (
    <group>
      {/* The gaps between boards show this darker underlay. */}
      <Part shape={{ box: [WIDTH, 0.01, DEPTH], radius: 0.002 }} position={[0, -0.005, 0]} tint="floorSeam" plain />
      {boards.map((b, i) => (
        <Part
          key={i}
          shape={{ box: [b.width - GAP, 0.014, b.length - GAP], radius: 0.005 }}
          position={[b.x, 0.002, b.z]}
          tint={colors[i]}
          plain
        />
      ))}
    </group>
  )
}

export function Room() {
  const r = 0.04
  return (
    <group>
      {/* The slab the room floats on. */}
      <Part
        shape={{ box: [WIDTH + WALL, SLAB, DEPTH + WALL], radius: r }}
        position={[WALL / 2 - 0.0005, -SLAB / 2 - 0.006, -WALL / 2]}
        tint="slab"
      />
      <Floor />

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
        shape={{
          box: [WIDTH + WALL + 0.004, 0.024, WALL + 0.004],
          radius: 0.01,
        }}
        position={[WALL / 2, HEIGHT, BACK - WALL / 2]}
        tint="wallCap"
      />
      <Part
        shape={{ box: [WALL + 0.004, 0.024, DEPTH + 0.004], radius: 0.01 }}
        position={[RIGHT + WALL / 2, HEIGHT, 0]}
        tint="wallCap"
      />
      {/* Skirting boards. */}
      <Part shape={{ box: [WIDTH, 0.07, 0.014], radius: 0.005 }} position={[0, 0.045, BACK + 0.007]} tint="wallCap" />
      <Part shape={{ box: [0.014, 0.07, DEPTH], radius: 0.005 }} position={[RIGHT - 0.007, 0.045, 0]} tint="wallCap" />
    </group>
  )
}
