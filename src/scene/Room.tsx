import { BACK, DEPTH, HEIGHT, LEFT, MIDDLE, RIGHT, SLAB, WALL, WIDTH } from './dims'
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
      position={[MIDDLE, 0.001, 0]}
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

/**
 * The trim's footprint seen from above, an L over both walls with a hair
 * of overhang, shrunk by R for the rounding to grow back.
 */
function trimOutline(): [number, number][] {
  const o = 0.002
  const left = LEFT - o + R
  const outer = RIGHT + WALL + o - R
  const inner = RIGHT - o + R
  const back = BACK - WALL - o + R
  const front = BACK + o - R
  const end = DEPTH / 2 + o - R
  // Counter-clockwise from above.
  return [
    [left, back],
    [left, front],
    [inner, front],
    [inner, end],
    [outer, end],
    [outer, back],
  ]
}

export function Room() {
  return (
    <group>
      {/* The slab the room floats on. */}
      <Part
        shape={{ box: [WIDTH + WALL, SLAB, DEPTH + WALL], radius: R }}
        position={[MIDDLE + WALL / 2 - 0.0005, -SLAB / 2 - 0.006, -WALL / 2]}
        tint="slab"
        cull="up"
      />
      <Floor />

      {/*
        Desk wall, under its trim. Both walls are square at the bottom:
        they meet the slab straight, like the skirting.
      */}
      <Part
        shape={{ box: [WIDTH + WALL, HEIGHT, WALL], radius: R, flatBottom: true }}
        position={[MIDDLE + WALL / 2, HEIGHT / 2 - 0.01, BACK - WALL / 2]}
        tint="wallBack"
      />
      {/* Right wall, running on into the desk wall's corner. */}
      <Part
        shape={{ box: [WALL, HEIGHT, DEPTH + WALL], radius: R, flatBottom: true }}
        position={[RIGHT + WALL / 2, HEIGHT / 2 - 0.01, -WALL / 2]}
        tint="wallRight"
      />
      {/* The trim on top of the walls, where the cut shows: one round L. */}
      <Part
        shape={{ outline: trimOutline(), height: TRIM, radius: R }}
        position={[0, HEIGHT + 0.012 - TRIM / 2, 0]}
        tint="wallCap"
      />
      {/*
        Skirting boards, stopping where the walls' open ends start to curve,
        sunk into the wall by their radius: their back edge never shows.
      */}
      <Part
        shape={{ box: [WIDTH - R, 0.07, 0.019], radius: 0.005 }}
        position={[MIDDLE + R / 2, 0.045, BACK + 0.0045]}
        tint="wallCap"
      />
      <Part
        shape={{ box: [0.019, 0.07, DEPTH - R], radius: 0.005 }}
        position={[RIGHT - 0.0045, 0.045, -R / 2]}
        tint="wallCap"
      />
    </group>
  )
}
