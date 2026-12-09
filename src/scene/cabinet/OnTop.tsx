import { useMemo } from 'react'
import { Part } from '../Part'
import { CABINET } from './dims'

/** A block of grass and dirt from Minecraft, 7 cm, its pixels kept sharp. */
function GrassBlock() {
  const s = 0.07
  return (
    <group rotation={[0, 0.4, 0]}>
      <Part shape={{ box: [s, s, s], radius: 0 }} position={[0, s / 2, 0]} tint="#ffffff" map="grassSide" />
      <Part
        shape={{ plane: [s, s] }}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, s + 0.0002, 0]}
        tint="#ffffff"
        map="grassTop"
      />
    </group>
  )
}

/**
 * The egg's outline, [radius, height]: 7 cm tall, wider low down, 0.79 as
 * wide as tall, like the Emerald Dofus's art.
 */
function eggProfile(): [number, number][] {
  const points: [number, number][] = []
  const height = 0.07
  const radius = 0.0277
  for (let i = 0; i <= 32; i++) {
    const t = i / 32
    const r = (radius / 1.06) * Math.sin(Math.PI * t) * (1 + 0.12 * Math.cos(Math.PI * t))
    points.push([Math.max(r, 0.0001), (height * (1 - Math.cos(Math.PI * t))) / 2])
  }
  return points
}

/**
 * The Emerald Dofus, the dragon's egg of Thibaut's game: glossy lime
 * glass, the yellow dragon curled on its front (turned to the room), on
 * a small black ring.
 */
function DofusEgg() {
  const profile = useMemo(() => eggProfile(), [])
  return (
    <group rotation={[0, 0.35, 0]}>
      <Part
        shape={{ torus: [0.016, 0.0045, Math.PI * 2, 10, 32] }}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.0045, 0]}
        tint="black"
      />
      <Part
        shape={{ lathe: profile, segments: 48 }}
        position={[0, 0.002, 0]}
        tint="#b4e02c"
        map="dofus"
        emissive={0.12}
      />
    </group>
  )
}

/**
 * Three golden triangles on a black plinth, for Zelda: a triangle of
 * triangles, each flat and thick, its edges rounded. Faces the room.
 */
function Triforce() {
  const side = 0.046
  const gap = 0.0025
  const h = (side * Math.sqrt(3)) / 2
  // A triangle in the floor's plane, its apex to -z: stood up, to +y.
  const s = side - gap * 2
  const t = (s * Math.sqrt(3)) / 2
  const triangle = useMemo<[number, number][]>(
    () => [
      [0, (-t * 2) / 3],
      [s / 2, t / 3],
      [-s / 2, t / 3],
    ],
    [s, t],
  )
  const plinth = 0.014
  const centroids: [number, number][] = [
    [-side / 2, h / 3],
    [side / 2, h / 3],
    [0, h + h / 3],
  ]
  return (
    <group rotation={[0, -Math.PI / 2, 0]}>
      <Part
        shape={{ box: [side * 2.3, plinth, 0.04], radius: 0.004, flatBottom: true }}
        position={[0, plinth / 2, 0]}
        tint="black"
      />
      {centroids.map(([x, y]) => (
        <Part
          key={`${x}${y}`}
          shape={{ outline: triangle, height: 0.01, radius: 0.0018 }}
          rotation={[Math.PI / 2, 0, 0]}
          position={[x, plinth + y, 0]}
          tint="#e2b13c"
        />
      ))}
    </group>
  )
}

/**
 * Thibaut's LEGO Game Boy (set 72046, 2025), life-size: 14 × 9 × 3 cm
 * (lego.com/product/game-boy-72046), grey, its big round corner bottom
 * right, a cartridge in its slot, on a dark stand that tips it back.
 * Evoked: no logo, a pixel landscape of our own on its screen. Built
 * facing +z, its bottom at y = 0.
 */
const GB = { width: 0.09, height: 0.14, depth: 0.03, corner: 0.022 }

/** The Game Boy's outline, shrunk by the rounding of its edges: (x, -y). */
function gameBoyOutline(r: number): [number, number][] {
  const w = GB.width / 2 - r
  const h = GB.height / 2 - r
  const c = GB.corner - r
  const arc: [number, number][] = [0, 1, 2, 3].map((i) => {
    const a = (-i * Math.PI) / 6
    return [w - c + c * Math.cos(a), -(-h + c + c * Math.sin(a))]
  })
  return [[-w, -h], [w, -h], ...arc, [-w, h]]
}

function GameBoy() {
  const outline = useMemo(() => gameBoyOutline(0.003), [])
  const { depth } = GB
  const front = depth / 2
  const grey = '#cfcac2'
  const dark = '#24232a'
  return (
    <group>
      {/* The stand: a dark plate, a lip at the front, a back to lean on. */}
      <Part shape={{ box: [0.1, 0.008, 0.07], radius: 0.003, flatBottom: true }} position={[0, 0.004, 0]} tint={dark} />
      <Part shape={{ box: [0.1, 0.012, 0.008], radius: 0.002 }} position={[0, 0.012, 0.03]} tint={dark} />
      <Part
        shape={{ box: [0.06, 0.09, 0.008], radius: 0.003 }}
        position={[0, 0.05, -0.02]}
        rotation={[-0.22, 0, 0]}
        tint={dark}
      />
      <group position={[0, 0.008, 0.01]} rotation={[-0.2, 0, 0]}>
        <group position={[0, GB.height / 2, 0]}>
          <Part shape={{ outline, height: depth, radius: 0.003 }} rotation={[Math.PI / 2, 0, 0]} tint={grey} />
          {/* The cartridge, out of the slot at the top. */}
          <Part
            shape={{ box: [0.057, 0.012, 0.007], radius: 0.002 }}
            position={[0, GB.height / 2 + 0.003, -0.006]}
            tint="#8f8b86"
          />
          {/* The screen in its dark glass, the red power light on its left. */}
          <Part
            shape={{ box: [0.076, 0.058, 0.002], radius: 0.004 }}
            position={[0, 0.032, front + 0.0006]}
            tint="#5b5a66"
          />
          <Part
            shape={{ plane: [0.046, 0.0414] }}
            position={[0.006, 0.032, front + 0.0018]}
            tint="#ffffff"
            map="gameboyScreen"
          />
          <Part shape={{ sphere: [0.0018, 10] }} position={[-0.029, 0.036, front + 0.0016]} tint="#e0261d" />
          {/* The cross, A and B on a slant, Select and Start. */}
          <Part
            shape={{ box: [0.022, 0.0072, 0.005], radius: 0.0015 }}
            position={[-0.022, -0.024, front]}
            tint={dark}
          />
          <Part
            shape={{ box: [0.0072, 0.022, 0.005], radius: 0.0015 }}
            position={[-0.022, -0.024, front]}
            tint={dark}
          />
          {[
            [0.028, -0.019],
            [0.014, -0.026],
          ].map(([x, y]) => (
            <Part
              key={x}
              shape={{ cylinder: [0.0055, 0.0055, 0.006, 20] }}
              rotation={[Math.PI / 2, 0, 0]}
              position={[x, y, front]}
              tint="#9d2156"
            />
          ))}
          {[-0.012, 0.002].map((x) => (
            <Part
              key={x}
              shape={{ box: [0.011, 0.0032, 0.003], radius: 0.0014 }}
              rotation={[0, 0, 0.45]}
              position={[x, -0.047, front]}
              tint="#8f8b86"
            />
          ))}
          {/* The speaker's slots, slanted, in the round corner. */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Part
              key={i}
              shape={{ box: [0.0016, 0.016, 0.001], radius: 0.0006 }}
              rotation={[0, 0, 0.5]}
              position={[0.017 + i * 0.0042, -0.055 + i * 0.0014, front + 0.0002]}
              tint="#8f8b86"
            />
          ))}
        </group>
      </group>
    </group>
  )
}

/** A Pokémon card, 63 × 88 mm, lying face up, its top toward +z. */
function Card({ index }: { index: number }) {
  return (
    <Part
      shape={{ plane: [0.063, 0.088] }}
      rotation={[-Math.PI / 2, 0, Math.PI]}
      tint="#ffffff"
      map={`pokecard${index}`}
    />
  )
}

/**
 * A zipped card binder, four pockets a page, closed and lying flat, a
 * ball on its cover; three cards fanned on it by the front, as if just
 * taken out. Its top toward the wall (+x).
 */
function Binder() {
  const [long, thick, wide] = [0.215, 0.026, 0.165]
  return (
    <group>
      <Part
        shape={{ box: [long, thick, wide], radius: 0.006, flatBottom: true }}
        position={[0, thick / 2, 0]}
        tint="#1f2c5c"
      />
      <Part
        shape={{ plane: [wide - 0.012, long - 0.012] }}
        rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
        position={[0, thick + 0.0003, 0]}
        tint="#ffffff"
        map="binder"
      />
      {/* The zip round three sides. */}
      <Part
        shape={{ box: [long + 0.001, 0.003, wide + 0.001], radius: 0.0012 }}
        position={[0, thick / 2, 0]}
        tint="#9aa0ad"
      />
      {[
        [-0.06, 0.03, 0.3],
        [-0.065, 0.0, 0.05],
        [-0.058, -0.035, -0.22],
      ].map(([x, z, yaw], i) => (
        <group key={i} position={[x, thick + 0.0008 + i * 0.0006, z]} rotation={[0, yaw + Math.PI / 2, 0]}>
          <Card index={i} />
        </group>
      ))}
    </group>
  )
}

/**
 * On top, the nods to his games, along the wall from the radiator's side:
 * the LEGO Game Boy, the card binder, the grass block, the Triforce, the
 * Dofus.
 */
export function OnTop() {
  const x = CABINET.front + CABINET.depth / 2
  const { z } = CABINET
  return (
    <group position={[0, CABINET.height, 0]}>
      <group position={[x + 0.035, 0, z - 0.285]} rotation={[0, -Math.PI / 2 + 0.25, 0]}>
        <GameBoy />
      </group>
      <group position={[x + 0.002, 0, z - 0.12]} rotation={[0, 0.05, 0]}>
        <Binder />
      </group>
      <group position={[x + 0.02, 0, z + 0.045]}>
        <GrassBlock />
      </group>
      <group position={[x + 0.03, 0, z + 0.17]}>
        <Triforce />
      </group>
      <group position={[x - 0.005, 0, z + 0.295]}>
        <DofusEgg />
      </group>
    </group>
  )
}
