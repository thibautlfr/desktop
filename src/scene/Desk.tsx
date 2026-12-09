import { BACK, DESK } from './dims'
import { Part } from './Part'

/** IKEA Alex: five drawers, a finger slot cut along the top of each. */
function Alex({ x }: { x: number }) {
  const width = 0.36
  const height = DESK.top - DESK.thickness
  const depth = 0.58
  const z = BACK + 0.02 + depth / 2
  const front = z + depth / 2
  const drawers = [0.13, 0.13, 0.13, 0.13, 0.13]
  let y = 0.035
  return (
    <group position={[x, 0, 0]}>
      <Part shape={{ box: [width, height, depth], radius: 0.01 }} position={[0, height / 2, z]} tint="alex" />
      {drawers.map((h, i) => {
        const centre = y + h / 2
        y += h + 0.006
        return (
          <group key={i} position={[0, centre, front]}>
            <Part
              shape={{ box: [width - 0.02, h - 0.004, 0.012], radius: 0.004 }}
              position={[0, 0, 0.004]}
              tint="alex"
            />
            <Part
              shape={{ box: [width * 0.55, 0.014, 0.004], radius: 0.002 }}
              position={[0, h / 2 - 0.026, 0.011]}
              tint="alexHandle"
            />
          </group>
        )
      })}
    </group>
  )
}

/**
 * The IKEA walnut-effect worktop wears its real print (public/worktop.webp),
 * made from a swatch by scripts/worktop.mjs, the grain along its length.
 */
export function Desk() {
  return (
    <group>
      <Part
        shape={{
          box: [DESK.length, DESK.thickness, DESK.depth],
          radius: 0.008,
        }}
        position={[DESK.centerX, DESK.top - DESK.thickness / 2, DESK.centerZ]}
        tint="worktop"
        map="worktop"
      />
      <Alex x={DESK.left + 0.2} />
      <Alex x={DESK.right - 0.2} />
      {/* The black leg holding the middle of the worktop. */}
      <Part
        shape={{ cylinder: [0.018, 0.018, DESK.top - DESK.thickness, 16] }}
        position={[DESK.centerX - 0.05, (DESK.top - DESK.thickness) / 2, DESK.centerZ + 0.12]}
        tint="black"
      />
    </group>
  )
}
