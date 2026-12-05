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
      plain
    />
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
        cull="up"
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
