import { BACK, DEPTH, HEIGHT, RIGHT, SLAB, WALL, WIDTH } from './dims'
import { Part } from './Part'

/**
 * Straight light-oak boards, painted on one slab of floor (see floor.ts):
 * the bake lights it in one piece, without dark seams bleeding into the
 * boards.
 */
function Floor() {
  return (
    <Part
      shape={{ box: [WIDTH, 0.016, DEPTH], radius: 0.003 }}
      position={[0, 0.001, 0]}
      tint="#ffffff"
      map="floor"
    />
  )
}

/**
 * One radius for the whole shell: walls, slab and the trims on top meet
 * with the same curve. The walls overlap at the corner, so the two join
 * in one rounded piece instead of butting against each other.
 */
const R = 0.048
/** The trim on top of the walls, where the cut shows: a round bar. */
const TRIM = 2 * R + 0.004

export function Room() {
  return (
    <group>
      {/* The slab the room floats on. */}
      <Part
        shape={{ box: [WIDTH + WALL, SLAB, DEPTH + WALL], radius: R }}
        position={[WALL / 2 - 0.0005, -SLAB / 2 - 0.006, -WALL / 2]}
        tint="slab"
        cull="up"
      />
      <Floor />

      {/* Desk wall, under its trim. */}
      <Part
        shape={{ box: [WIDTH + WALL, HEIGHT, WALL], radius: R }}
        position={[WALL / 2, HEIGHT / 2 - 0.01, BACK - WALL / 2]}
        tint="wallBack"
      />
      {/* Right wall, running on into the desk wall's corner. */}
      <Part
        shape={{ box: [WALL, HEIGHT, DEPTH + WALL], radius: R }}
        position={[RIGHT + WALL / 2, HEIGHT / 2 - 0.01, -WALL / 2]}
        tint="wallRight"
      />
      {/* Trims on top of the walls, as wide as the walls plus a hair. */}
      <Part
        shape={{ box: [WIDTH + WALL + 0.004, TRIM, WALL + 0.004], radius: R }}
        position={[WALL / 2, HEIGHT + 0.012 - TRIM / 2, BACK - WALL / 2]}
        tint="wallCap"
      />
      <Part
        shape={{ box: [WALL + 0.004, TRIM, DEPTH + WALL + 0.004], radius: R }}
        position={[RIGHT + WALL / 2, HEIGHT + 0.012 - TRIM / 2, -WALL / 2]}
        tint="wallCap"
      />
      {/* Skirting boards. */}
      <Part shape={{ box: [WIDTH, 0.07, 0.014], radius: 0.005 }} position={[0, 0.045, BACK + 0.007]} tint="wallCap" />
      <Part shape={{ box: [0.014, 0.07, DEPTH], radius: 0.005 }} position={[RIGHT - 0.007, 0.045, 0]} tint="wallCap" />
    </group>
  )
}
