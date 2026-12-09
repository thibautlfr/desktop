import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { CASES, GAMES, SHELF_ORDER, type Console, type Game } from '../data/games'
import { useLight } from '../light/LightContext'
import { RIGHT } from './dims'
import { Live, Part } from './Part'
import { useShelf } from './shelf'
import { useView } from './view'

/**
 * A low cabinet of Thibaut's own design (2026-12-08), against the right
 * wall between the radiator and the cat tree, under the VARMBLIXT: an
 * open niche of game boxes over two doors, lacquered coral, on black
 * legs. Nods to his games stand on top.
 */
export const CABINET = {
  /** Along the wall, out from the wall, floor to top. */
  length: 0.72,
  depth: 0.25,
  height: 0.53,
  legs: 0.09,
  panel: 0.018,
  /** The niche's inside height, for 19 cm boxes. */
  niche: 0.22,
  /** Its middle along the wall: clear of the radiator and the cat tree. */
  z: 0.26,
  get back() {
    return RIGHT - 0.01
  },
  get front() {
    return this.back - this.depth
  },
  get shelf() {
    return this.height - this.panel - this.niche
  },
}

/** The niche's inside along the wall, from the radiator's side. */
const NICHE_START = CABINET.z - CABINET.length / 2 + CABINET.panel + 0.002
/** How far the spines sit back from the cabinet's front edge. */
const INSET = 0.012

/** Each console's stretch of the niche along the wall, the radiator's side first. */
const BAYS: [Console, number][] = [
  ['wii', 0.09],
  ['switch2', 0.08],
  ['xbox360', 0.2],
  ['xbox', 0.08],
  ['ds', 0.195],
]
const startOf = (console: Console) => {
  let z = NICHE_START
  for (const [bay, width] of BAYS) {
    if (bay === console) return z + 0.002
    z += width + 0.003
  }
  return z
}

const byId = (id: string) => GAMES.find((game) => game.id === id)!

/**
 * A game box, centred in its own frame: height along y, the front cover
 * facing +z, the spine on the -x side.
 */
function GameBox({ game }: { game: Game }) {
  const index = GAMES.indexOf(game)
  const { size, plastic } = CASES[game.console]
  const [height, width, thickness] = size
  return (
    <group>
      <Part shape={{ box: [width, height, thickness], radius: 0.0015 }} tint={plastic as `#${string}`} />
      {/* The insert under the clear sleeve, a rim of plastic round it. */}
      <Part
        shape={{ plane: [width - 0.005, height - 0.004] }}
        position={[0.0015, 0, thickness / 2 + 0.0003]}
        tint="#ffffff"
        map={`game${index}`}
      />
      <Part
        shape={{ plane: [thickness - 0.0016, height - 0.003] }}
        position={[-width / 2 - 0.0003, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        tint="#ffffff"
        map={`spine${index}`}
      />
    </group>
  )
}

/** How far the box shown comes out toward the room. */
const PULL = 0.065

/** A box of the niche: the one shown comes out of its row toward the room. */
function Pullable({ game, children }: { game: Game; children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const { shown } = useShelf()
  const { focus } = useView()
  const out = focus === 'cabinet' && shown === game.id
  useFrame((_, delta) => {
    if (!group.current) return
    const target = out ? -PULL : 0
    group.current.position.x += (target - group.current.position.x) * (1 - Math.exp(-delta * 12))
  })
  return <group ref={group}>{children}</group>
}

/** Where a box stands, its spine to the room. */
const spineX = (width: number, nudge = 0) => CABINET.front + INSET + nudge + width / 2

/**
 * Where each box is in the niche: standing on its bottom edge from z
 * along the wall (leaning, it tips toward the radiator, its top on the
 * box before), or lying in a pile from z, y up from the niche's floor.
 */
type Placed =
  | { id: string; standing: true; z: number; lean: number; nudge: number }
  | { id: string; standing: false; z: number; y: number; yaw: number }

/** A row of boxes standing from z, the last one leaning on the others by lean. */
function row(ids: string[], z: number, lean: number): Placed[] {
  let cursor = z
  return ids.map((id, i) => {
    const [height, , thickness] = CASES[byId(id).console].size
    const leaning = i === ids.length - 1 ? lean : 0
    // A leaning box's bottom edge sits out by its height times the sine.
    const at = cursor + height * Math.sin(leaning)
    cursor = at + thickness + 0.001
    return { id, standing: true, z: at, lean: leaning, nudge: [0, 0.002, 0.001][i % 3] }
  })
}

/** A pile of boxes lying on their backs, spines to the room, each a little askew. */
function pile(ids: [string, number][], z: number): Placed[] {
  let y = 0
  return ids.map(([id, yaw]) => {
    const thickness = CASES[byId(id).console].size[2]
    const placed: Placed = { id, standing: false, z, y, yaw }
    y += thickness
    return placed
  })
}

/**
 * The niche, by console from the radiator's side: the Wii, Switch 2 and
 * Xbox boxes standing, the last of each leaning on the others; the Xbox
 * 360 boxes in a pile, Skate 3 on top; the PC boxes in a pile
 * with the DS and 3DS ones on them. The arrows' order is SHELF_ORDER's.
 */
const NICHE: Placed[] = [
  ...row(['super-mario-galaxy', 'zelda-twilight-princess', 'need-for-speed-carbon'], startOf('wii'), 0.17),
  ...row(['zelda-ocarina-of-time', 'pokemon-pokopia', 'legendes-pokemon-z-a'], startOf('switch2'), 0.2),
  ...row(['cyberpunk-2077', 'red-dead-redemption-2', 'forza-horizon-6'], startOf('xbox'), 0.2),
  ...pile(
    [
      ['watch-dogs', -0.03],
      ['splinter-cell-blacklist', 0.02],
      ['minecraft', -0.015],
      ['skate-3', 0.035],
    ],
    startOf('xbox360'),
  ),
  ...pile(
    [
      ['dofus', 0.02],
      ['project-zomboid', -0.025],
      ['pokemon-platine', 0.04],
      ['pokemon-blanche-2', -0.03],
      ['pokemon-blanche', 0.015],
      ['pokemon-x', -0.045],
    ],
    startOf('ds'),
  ),
]

/**
 * Each box's face in the plane of the niche's opening, at rest, as seen
 * from the room: [id, middle along the wall, half its width, bottom, top]
 * (heights from the niche's floor). The pointer is matched against these,
 * not against the boxes: the box out of its row would hide its
 * neighbours from the pointer.
 */
const FACES: [string, number, number, number, number][] = NICHE.map((placed) => {
  const [height, , thickness] = CASES[byId(placed.id).console].size
  if (placed.standing) {
    const { lean } = placed
    const middle = placed.z + (thickness / 2) * Math.cos(lean) - (height / 2) * Math.sin(lean)
    return [placed.id, middle, thickness / 2, 0, height * Math.cos(lean)]
  }
  return [placed.id, placed.z + height / 2, height / 2, placed.y, placed.y + thickness]
})

/** The box nearest a point of the niche's opening, or none away from the niche. */
function boxAt(z: number, y: number) {
  if (y < -0.02 || y > CABINET.niche + 0.02) return null
  let best: string | null = null
  let score = Infinity
  for (const [id, middle, half, bottom, top] of FACES) {
    const dz = Math.max(Math.abs(z - middle) - half, 0)
    const dy = Math.max(bottom - y, y - top, 0)
    // Outside: by the distance. Inside more than one (a leaning box), the
    // one whose middle is nearer.
    const s = Math.hypot(dz, dy) + 0.01 * Math.abs(z - middle)
    if (s < score) {
      score = s
      best = id
    }
  }
  return best
}

function Niche() {
  return (
    <group position={[0, CABINET.shelf, 0]}>
      {NICHE.map((placed) => {
        const game = byId(placed.id)
        const [height, width, thickness] = CASES[game.console].size
        return (
          <Pullable key={placed.id} game={game}>
            {placed.standing ? (
              <group position={[spineX(width, placed.nudge), 0, placed.z]} rotation={[-placed.lean, 0, 0]}>
                <group position={[0, height / 2, thickness / 2]}>
                  <GameBox game={game} />
                </group>
              </group>
            ) : (
              <group
                position={[spineX(width, 0.003), placed.y + thickness / 2, placed.z + height / 2]}
                rotation={[0, placed.yaw, 0]}
              >
                <group rotation={[-Math.PI / 2, 0, 0]}>
                  <GameBox game={game} />
                </group>
              </group>
            )}
          </Pullable>
        )
      })}
    </group>
  )
}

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
  const profile = useMemo(eggProfile, [])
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
function OnTop() {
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

/** The LED strip under the niche's top, by its front edge; lights the spines at night. */
function NicheLight() {
  const { mix } = useLight()
  const { length, panel } = CABINET
  const y = CABINET.height - panel - 0.004
  return (
    <group>
      <Part
        shape={{ box: [0.008, 0.005, length - 2 * panel - 0.03], radius: 0.002 }}
        position={[CABINET.front + 0.025, y, CABINET.z]}
        tint="nicheGlow"
        glow
      />
      {/* What moves is drawn live: it needs the strip's light at night. */}
      <pointLight
        color="#ffd9a0"
        intensity={0.5 * mix.desk * mix.night}
        distance={0.55}
        decay={2}
        position={[CABINET.front + 0.06, y - 0.03, CABINET.z]}
      />
    </group>
  )
}

function Cabinet() {
  const { length, depth, height, legs, panel, z } = CABINET
  const x = CABINET.front + depth / 2
  const r = 0.008
  const shelfTop = CABINET.shelf
  const doorsBottom = legs + panel
  const doorsHeight = shelfTop - panel - doorsBottom
  const doorWidth = (length - 2 * panel - 0.006) / 2
  return (
    <group>
      {/* Top, bottom, ends, back, and the niche's floor. */}
      <Part shape={{ box: [depth, panel, length], radius: r }} position={[x, height - panel / 2, z]} tint="cabinet" />
      <Part shape={{ box: [depth, panel, length], radius: r }} position={[x, legs + panel / 2, z]} tint="cabinet" />
      {[-1, 1].map((side) => (
        <Part
          key={side}
          shape={{ box: [depth, height - legs, panel], radius: r }}
          position={[x, (height + legs) / 2, z + side * (length / 2 - panel / 2)]}
          tint="cabinet"
        />
      ))}
      <Part
        shape={{ box: [0.01, height - legs - 0.01, length - 0.01], radius: 0.004 }}
        position={[CABINET.back - 0.005, (height + legs) / 2, z]}
        tint="cabinet"
      />
      <Part
        shape={{ box: [depth - 0.01, panel, length - 2 * panel], radius: 0.004 }}
        position={[x + 0.005, shelfTop - panel / 2, z]}
        tint="cabinet"
      />
      {/* Two doors, a round knob on each by the middle. */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[CABINET.front + 0.009, doorsBottom + doorsHeight / 2, z + side * (doorWidth / 2 + 0.003)]}
        >
          <Part shape={{ box: [0.018, doorsHeight - 0.004, doorWidth], radius: 0.006 }} tint="cabinet" />
          <Part
            shape={{ sphere: [0.016, 20] }}
            scale={[0.75, 1, 1]}
            position={[-0.016, 0.02, -side * (doorWidth / 2 - 0.04)]}
            tint="crate"
          />
        </group>
      ))}
      {/* Tapered black legs, set in from the corners. */}
      {[-1, 1].flatMap((a) =>
        [-1, 1].map((b) => (
          <Part
            key={`${a}${b}`}
            shape={{ cylinder: [0.016, 0.011, legs, 16] }}
            position={[x + a * (depth / 2 - 0.045), legs / 2, z + b * (length / 2 - 0.05)]}
            tint="black"
          />
        )),
      )}
    </group>
  )
}

/**
 * The whole cabinet is a door to its games, through one invisible block
 * round it (baked, the cabinet itself is not drawn): from the room, a
 * click brings the camera in front of it, the box under the pointer out,
 * or the first one; there, the box nearest the pointer comes out.
 */
export function GameCabinet() {
  const { focus, browseGames } = useView()
  const { show } = useShelf()
  // The box under the pointer, from where the ray crosses the niche's opening.
  const aim = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    const { origin, direction } = event.ray
    if (Math.abs(direction.x) < 1e-6) return null
    const t = (CABINET.front - origin.x) / direction.x
    return boxAt(origin.z + direction.z * t, origin.y + direction.y * t - CABINET.shelf)
  }
  const { length, depth, height } = CABINET
  const above = 0.17
  return (
    <group>
      <Cabinet />
      <NicheLight />
      {/* Small and close up: drawn live, sharp, though their shadows are baked. */}
      <Live>
        <OnTop />
      </Live>
      {/* The boxes move: drawn live over the bake. */}
      <Live>
        <Niche />
      </Live>
      <mesh
        position={[CABINET.front + depth / 2 - PULL / 2, (height + above) / 2, CABINET.z]}
        onPointerOver={(event) => {
          event.stopPropagation()
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = ''
        }}
        onPointerMove={(event) => {
          if (focus !== 'cabinet' || event.pointerType === 'touch') return
          event.stopPropagation()
          const id = aim(event)
          if (id) show(id)
        }}
        onClick={(event) => {
          event.stopPropagation()
          const id = aim(event)
          if (focus === 'cabinet') {
            if (id) show(id)
            return
          }
          show(id ?? SHELF_ORDER[0])
          browseGames()
        }}
      >
        <boxGeometry args={[depth + PULL, height + above, length]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  )
}
