import type { ThreeEvent } from '@react-three/fiber'
import { SHELF_ORDER } from '../../data/games'
import { useLight } from '../../light/LightContext'
import { Hint, useHintTarget } from '../hints'
import { Live, Part } from '../Part'
import { useShelf } from '../shelf'
import { useView } from '../view'
import { CABINET } from './dims'
import { boxAt } from './layout'
import { Niche, PULL } from './Niche'
import { OnTop } from './OnTop'

/**
 * A low cabinet of Thibaut's own design (2026-12-08), against the right
 * wall between the radiator and the cat tree, under the Gentle Mates flag: an
 * open niche of game boxes over two doors, lacquered coral, on black
 * legs. Nods to his games stand on top.
 */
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
  const hint = useHintTarget('cabinet')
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
      <Hint id="cabinet">
        <Cabinet />
        {/* Small and close up: drawn live, sharp, though their shadows are baked. */}
        <Live>
          <OnTop />
        </Live>
        {/* The boxes move: drawn live over the bake. */}
        <Live>
          <Niche />
        </Live>
      </Hint>
      <NicheLight />
      <mesh
        position={[CABINET.front + depth / 2 - PULL / 2, (height + above) / 2, CABINET.z]}
        onPointerOver={(event) => {
          event.stopPropagation()
          hint.over(event)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          hint.out()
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
          hint.used()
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
