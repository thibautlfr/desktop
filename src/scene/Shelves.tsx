import { BACK, DESK } from './dims'
import { Part } from './Part'
import { CANS } from './textures'

const DEPTH = 0.15
const THICK = 0.026
/** How high the strap's wall plate rises above the shelf. */
const STRAP = 0.11

/**
 * A dark wood shelf hung on two black straps: a plate screwed to the
 * wall above it, a band running down to the front edge and wrapping
 * under the board back to the wall.
 */
function Shelf({
  x,
  y,
  length = 0.5,
  children,
}: {
  x: number
  y: number
  length?: number
  children?: React.ReactNode
}) {
  const z = BACK + DEPTH / 2
  const rise = STRAP - THICK
  const run = DEPTH
  const band = Math.hypot(rise, run)
  return (
    <group position={[x, y, z]}>
      <Part shape={{ box: [length, THICK, DEPTH], radius: 0.004 }} tint="shelf" />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (length / 2 - 0.025), 0, 0]}>
          {/* Wall plate. */}
          <Part
            shape={{ box: [0.026, STRAP, 0.004], radius: 0.0015 }}
            position={[0, STRAP / 2 - THICK / 2, -DEPTH / 2 + 0.002]}
            tint="bracket"
            plain
          />
          {/* The band down to the front edge. */}
          <Part
            shape={{ box: [0.026, 0.004, band], radius: 0.0015 }}
            position={[0, STRAP / 2, 0]}
            rotation={[Math.atan2(rise, run), 0, 0]}
            tint="bracket"
            plain
          />
          {/* Round the front edge and under the board. */}
          <Part
            shape={{ box: [0.026, THICK + 0.008, 0.004], radius: 0.0015 }}
            position={[0, 0, DEPTH / 2 + 0.002]}
            tint="bracket"
            plain
          />
          <Part
            shape={{ box: [0.026, 0.004, DEPTH + 0.004], radius: 0.0015 }}
            position={[0, -THICK / 2 - 0.002, 0]}
            tint="bracket"
            plain
          />
        </group>
      ))}
      <group position={[0, THICK / 2, 0]}>{children}</group>
    </group>
  )
}

/** The eight QDOL Pokémon cans, stacked two rows of four. */
function Cans() {
  const r = 0.033
  const h = 0.115
  return (
    <group>
      {CANS.map((_, i) => {
        const row = Math.floor(i / 4)
        const col = i % 4
        return (
          // The figure is printed on the far side of the texture: turn it
          // to face the room.
          <group
            key={i}
            position={[-0.105 + col * 0.07, h / 2 + row * (h + 0.003), 0.01]}
            rotation={[0, Math.PI - 0.3, 0]}
          >
            <Part shape={{ cylinder: [r, r, h, 24] }} tint="#ffffff" map={`can${i}`} />
            <Part shape={{ cylinder: [r * 0.82, r, 0.006, 24] }} position={[0, h / 2 + 0.003, 0]} tint="chrome" plain />
          </group>
        )
      })}
    </group>
  )
}

const PORSCHE = { white: '#f2efe8', red: '#e0261d', orange: '#f26b21', black: '#1d1b22', glass: '#2f2c38' } as const

/**
 * The LEGO Speed Champions Porsche 963, the Le Mans prototype: white
 * nose, red and black flanks, a dark canopy, the tall rear wing. Nose
 * to the left, as it sits on the shelf.
 */
function Porsche() {
  const c = PORSCHE
  return (
    <group rotation={[0, 0.18, 0]}>
      {/* Floor and splitter. */}
      <Part shape={{ box: [0.19, 0.008, 0.066], radius: 0.002 }} position={[0, 0.01, 0]} tint={c.black} plain />
      <Part shape={{ box: [0.03, 0.004, 0.07], radius: 0.0015 }} position={[-0.1, 0.008, 0]} tint={c.black} plain />
      {/* Wheels. */}
      {[-0.058, 0.058].flatMap((wx) =>
        [-1, 1].map((side) => (
          <Part
            key={`${wx}${side}`}
            shape={{ cylinder: [0.018, 0.018, 0.012, 16] }}
            rotation={[Math.PI / 2, 0, 0]}
            position={[wx, 0.018, side * 0.03]}
            tint={c.black}
          />
        )),
      )}
      {/* White nose and front wheel arches. */}
      <Part shape={{ box: [0.07, 0.026, 0.066], radius: 0.009 }} position={[-0.062, 0.03, 0]} tint={c.white} />
      <Part shape={{ box: [0.022, 0.012, 0.066], radius: 0.004 }} position={[-0.088, 0.018, 0]} tint={c.red} plain />
      {/* Red flanks, orange stripes. */}
      <Part shape={{ box: [0.08, 0.02, 0.066], radius: 0.006 }} position={[0.012, 0.025, 0]} tint={c.red} />
      <Part shape={{ box: [0.05, 0.006, 0.067], radius: 0.002 }} position={[0.02, 0.02, 0]} tint={c.orange} plain />
      {/* Canopy. */}
      <Part shape={{ box: [0.06, 0.026, 0.042], radius: 0.011 }} position={[-0.016, 0.048, 0]} tint={c.glass} />
      {/* Black tail and red engine cover. */}
      <Part shape={{ box: [0.06, 0.026, 0.066], radius: 0.007 }} position={[0.064, 0.03, 0]} tint={c.black} />
      <Part shape={{ box: [0.05, 0.006, 0.05], radius: 0.002 }} position={[0.06, 0.045, 0]} tint={c.red} plain />
      {/* Fin and rear wing. */}
      <Part shape={{ box: [0.07, 0.03, 0.004], radius: 0.0015 }} position={[0.05, 0.06, 0]} tint={c.black} plain />
      {[-1, 1].map((side) => (
        <Part
          key={side}
          shape={{ box: [0.026, 0.05, 0.005], radius: 0.002 }}
          position={[0.088, 0.058, side * 0.032]}
          tint={c.black}
          plain
        />
      ))}
      <Part shape={{ box: [0.026, 0.006, 0.07], radius: 0.002 }} position={[0.088, 0.082, 0]} tint={c.black} plain />
    </group>
  )
}

/** One LEGO rose: a stem, three leaves, a red bloom of petals. */
function Rose({ lean, height }: { lean: number; height: number }) {
  return (
    <group rotation={[0, 0, lean]}>
      <Part shape={{ cylinder: [0.004, 0.004, height, 6] }} position={[0, height / 2, 0]} tint="#1f5a34" plain />
      {[0.45, 0.62, 0.8].map((at, i) => (
        <Part
          key={i}
          shape={{ box: [0.04, 0.003, 0.018], radius: 0.0012 }}
          position={[(i % 2 ? 1 : -1) * 0.02, height * at, 0]}
          rotation={[0, i * 0.9, (i % 2 ? -1 : 1) * 0.5]}
          tint="stem"
          plain
        />
      ))}
      <group position={[0, height + 0.03, 0]}>
        <Part shape={{ sphere: [0.034, 16] }} scale={[1, 0.85, 1]} tint="rose" />
        {Array.from({ length: 5 }, (_, i) => (
          <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
            <Part
              shape={{ box: [0.04, 0.04, 0.01], radius: 0.005 }}
              position={[0, 0.004, 0.032]}
              rotation={[-0.35, 0, 0]}
              tint="rose"
            />
          </group>
        ))}
      </group>
    </group>
  )
}

/**
 * The Rabbid plush in its grey hood: big round eyes, white face and
 * belly, tall ears, orange toes.
 */
function Rabbid() {
  return (
    <group>
      {/* Body and belly. */}
      <Part shape={{ sphere: [0.055, 20] }} scale={[1, 1.15, 0.85]} position={[0, 0.07, 0]} tint="plush" />
      <Part shape={{ sphere: [0.03, 16] }} scale={[1, 1.2, 0.5]} position={[0, 0.072, 0.038]} tint="plushPale" />
      {/* Feet with orange toes. */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.03, 0.012, 0.02]}>
          <Part shape={{ sphere: [0.02, 12] }} scale={[1, 0.6, 1.4]} tint="plush" />
          <Part shape={{ sphere: [0.006, 8] }} position={[0, 0.002, 0.026]} tint="#f08a24" plain />
        </group>
      ))}
      {/* Hood, face, eyes. */}
      <group position={[0, 0.17, 0.005]}>
        <Part shape={{ sphere: [0.05, 20] }} scale={[1, 1.05, 0.95]} tint="plush" />
        <Part shape={{ sphere: [0.038, 18] }} scale={[1, 1.15, 0.6]} position={[0, -0.006, 0.03]} tint="plushPale" />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.02, 0.004, 0.05]}>
            <Part shape={{ sphere: [0.014, 12] }} tint="#f2c9b8" />
            <Part shape={{ sphere: [0.007, 10] }} position={[0, 0, 0.011]} tint="#3a8fd6" plain />
          </group>
        ))}
        {/* Ears out of the hood. */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.024, 0.04, -0.005]} rotation={[0, 0, side * -0.2]}>
            <Part shape={{ sphere: [0.016, 12] }} scale={[0.9, 3.2, 0.7]} position={[0, 0.045, 0]} tint="plushPale" />
            <Part
              shape={{ sphere: [0.009, 10] }}
              scale={[0.9, 3.6, 0.5]}
              position={[0, 0.045, 0.008]}
              tint="#f2c9b8"
              plain
            />
          </group>
        ))}
      </group>
    </group>
  )
}

/** LEGO roses in a smoky Coca-Cola glass, the pink can, the Rabbid. */
function RosesCanRabbid() {
  return (
    <group>
      {/* Tall pink can. */}
      <Part shape={{ cylinder: [0.033, 0.033, 0.168, 20] }} position={[-0.17, 0.084, 0.01]} tint="pinkCan" />
      <Part shape={{ cylinder: [0.027, 0.033, 0.008, 20] }} position={[-0.17, 0.172, 0.01]} tint="chrome" plain />
      {/* The contour glass. */}
      <group position={[-0.07, 0, 0]}>
        <Part shape={{ cylinder: [0.03, 0.032, 0.02, 20] }} position={[0, 0.01, 0]} tint="#7a6f8c" />
        <Part shape={{ cylinder: [0.04, 0.022, 0.15, 20] }} position={[0, 0.095, 0]} tint="#7a6f8c" />
        <group position={[0, 0.06, 0]}>
          <Rose lean={0.3} height={0.3} />
          <Rose lean={-0.34} height={0.27} />
        </group>
      </group>
      <group position={[0.11, 0, 0.005]} rotation={[0, -0.25, 0]}>
        <Rabbid />
      </group>
    </group>
  )
}

export function Shelves() {
  const c = DESK.centerX
  return (
    <group>
      <Shelf x={c - 0.95} y={1.6}>
        <Cans />
      </Shelf>
      <Shelf x={c - 0.12} y={1.72} length={0.44}>
        <Porsche />
      </Shelf>
      <Shelf x={c + 0.72} y={1.62} length={0.44}>
        <RosesCanRabbid />
      </Shelf>
    </group>
  )
}
