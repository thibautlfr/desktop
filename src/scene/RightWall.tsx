import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { DECKS } from '../data/decks'
import { BACK, DEPTH, RIGHT } from './dims'
import { Model } from './Model'
import { Live, Part } from './Part'

/** Cast-iron radiator: a row of columns between two rails, a valve. */
function Radiator() {
  const depth = 0.09
  const x = RIGHT - 0.04 - depth / 2
  const start = BACK + 0.24
  const length = 0.86
  const bottom = 0.14
  const top = 0.8
  const columns = 22
  const pitch = length / columns
  return (
    <group position={[x, 0, start]}>
      {Array.from({ length: columns }, (_, i) => (
        <Part
          key={i}
          shape={{
            box: [depth, top - bottom, pitch * 0.72],
            radius: pitch * 0.3,
          }}
          position={[0, (top + bottom) / 2, pitch * (i + 0.5)]}
          tint="radiator"
        />
      ))}
      <Part
        shape={{ box: [depth * 0.5, 0.03, length], radius: 0.01 }}
        position={[0, top - 0.04, length / 2]}
        tint="radiator"
      />
      <Part
        shape={{ box: [depth * 0.5, 0.03, length], radius: 0.01 }}
        position={[0, bottom + 0.04, length / 2]}
        tint="radiator"
      />
      {/* Feet. */}
      <Part shape={{ box: [0.05, bottom, 0.03], radius: 0.008 }} position={[0, bottom / 2, 0.08]} tint="radiator" />
      <Part
        shape={{ box: [0.05, bottom, 0.03], radius: 0.008 }}
        position={[0, bottom / 2, length - 0.08]}
        tint="radiator"
      />
      {/* Thermostatic valve on the end by the desk. */}
      <Part
        shape={{ cylinder: [0.012, 0.012, 0.06, 12] }}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, top - 0.06, -0.03]}
        tint="radiator"
      />
      <Part
        shape={{ cylinder: [0.026, 0.024, 0.06, 18] }}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, top - 0.06, -0.08]}
        tint="radiator"
      />
    </group>
  )
}

/**
 * Skate decks hung above the radiator, side by side, nose up, the graphic
 * to the room (src/data/decks.ts). Each rests on two black pegs at its
 * trucks, far enough off the wall for its kicks, which bend back to it.
 */
function SkateDecks() {
  /** The graphic side's middle, off the wall: the kicks need 6 cm. */
  const x = RIGHT - 0.066
  const y = 1.42
  /** Centred over the radiator, 28 cm apart. */
  const middle = BACK + 0.24 + 0.86 / 2
  const pitch = 0.28
  return (
    <group>
      {DECKS.map((deck, i) => (
        <group
          key={deck.model}
          position={[x, y, middle + (i - (DECKS.length - 1) / 2) * pitch]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <Model name={deck.model} maps={{ graphic: `deck${i}` }} />
          {[-0.19, 0.19].map((along) => (
            <Part
              key={along}
              shape={{ cylinder: [0.008, 0.008, 0.056, 12] }}
              rotation={[Math.PI / 2, 0, 0]}
              position={[0, along, -0.011 - 0.028]}
              tint="black"
            />
          ))}
        </group>
      ))}
    </group>
  )
}

/**
 * Thibaut's cat: a black alley cat, sitting up on the top bed and
 * watching the room. Smooth volumes, at the detail level of the dog in
 * the reference. Breathes, looks around, blinks, flicks an ear, sways
 * the tip of its tail.
 */
function Cat() {
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group>(null)
  const eyes = useRef<THREE.Group>(null)
  const ear = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (body.current) body.current.scale.set(1 + Math.sin(t * 1.7) * 0.012, 1 + Math.sin(t * 1.7) * 0.02, 1)
    if (head.current) {
      // Long looks, quick turns: a cat watching something.
      const look = Math.sin(t * 0.23) + 0.5 * Math.sin(t * 0.61)
      head.current.rotation.y = THREE.MathUtils.clamp(look * 0.5, -0.7, 0.7)
      head.current.rotation.z = Math.sin(t * 0.4) * 0.06
    }
    if (eyes.current) {
      const blink = t % 4.3 < 0.14 ? 0.12 : 1
      eyes.current.scale.y = blink
    }
    if (ear.current) ear.current.rotation.z = -0.32 + (t % 6.1 < 0.18 ? -0.35 : 0)
    if (tail.current) tail.current.rotation.y = Math.sin(t * 1.3) * 0.12
  })

  return (
    <group>
      <group ref={body}>
        {/* Haunches and back. */}
        <Part shape={{ sphere: [0.085, 28] }} scale={[1.05, 0.78, 1.15]} position={[0, 0.062, 0.03]} tint="catFur" />
        {/* Chest, upright. */}
        <Part
          shape={{ sphere: [0.068, 28] }}
          scale={[0.92, 1.4, 0.88]}
          position={[0, 0.145, -0.02]}
          rotation={[0.18, 0, 0]}
          tint="catFur"
        />
        {/* Front legs and paws. */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.03, 0, -0.062]}>
            <Part shape={{ cylinder: [0.017, 0.019, 0.12, 14] }} position={[0, 0.065, 0]} tint="catFur" />
            <Part shape={{ sphere: [0.022, 16] }} scale={[1, 0.7, 1.25]} position={[0, 0.013, -0.006]} tint="catFur" />
          </group>
        ))}
      </group>

      {/* Tail along the bed, curling round the front paws. */}
      <group ref={tail} position={[0, 0.016, 0.0]}>
        <Part
          shape={{ torus: [0.095, 0.017, Math.PI * 1.15, 12, 36] }}
          rotation={[-Math.PI / 2, 0, -0.35]}
          tint="catFur"
        />
      </group>

      <group ref={head} position={[0, 0.25, -0.045]}>
        <Part shape={{ sphere: [0.062, 28] }} scale={[1.14, 0.94, 1]} tint="catFur" />
        {/* Cheeks and muzzle. */}
        <Part shape={{ sphere: [0.024, 16] }} position={[-0.016, -0.025, -0.048]} tint="catFur" />
        <Part shape={{ sphere: [0.024, 16] }} position={[0.016, -0.025, -0.048]} tint="catFur" />
        {/* Ears, the right one twitches. */}
        <group position={[-0.04, 0.045, 0.0]} rotation={[0.05, 0, 0.32]}>
          <Part shape={{ cone: [0.026, 0.055, 14] }} position={[0, 0.026, 0]} tint="catFur" />
          <Part shape={{ cone: [0.014, 0.034, 10] }} position={[0, 0.022, -0.012]} tint="catNose" />
        </group>
        <group ref={ear} position={[0.04, 0.045, 0.0]} rotation={[0.05, 0, -0.32]}>
          <Part shape={{ cone: [0.026, 0.055, 14] }} position={[0, 0.026, 0]} tint="catFur" />
          <Part shape={{ cone: [0.014, 0.034, 10] }} position={[0, 0.022, -0.012]} tint="catNose" />
        </group>
        {/* Eyes: round, amber, wide black pupils. */}
        <group ref={eyes} position={[0, 0.008, -0.052]}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.025, 0, 0]} rotation={[0, side * -0.35, 0]}>
              <Part shape={{ sphere: [0.0135, 16] }} scale={[1, 1, 0.55]} tint="catEye" glow />
              <Part
                shape={{ sphere: [0.0085, 12] }}
                scale={[1, 1, 0.5]}
                position={[0, 0, -0.005]}
                tint="#0b0a0d"
                glow
              />
            </group>
          ))}
        </group>
        <Part shape={{ sphere: [0.008, 12] }} scale={[1.3, 0.8, 1]} position={[0, -0.014, -0.069]} tint="catNose" />
      </group>
    </group>
  )
}

/** A sisal-wrapped post. */
function Post({ position, height, radius = 0.04 }: { position: [number, number]; height: number; radius?: number }) {
  return (
    <Part
      shape={{ cylinder: [radius, radius, height, 16] }}
      position={[position[0], height / 2, position[1]]}
      tint="sisal"
    />
  )
}

/**
 * A carpeted panel standing on its bottom edge, facing +z, an arched
 * doorway cut up from the bottom: the walls of the cat tree's house.
 */
function ArchedPanel({
  width,
  height,
  doorWidth,
  doorHeight,
  thickness = 0.025,
}: {
  width: number
  height: number
  doorWidth: number
  doorHeight: number
  thickness?: number
}) {
  // Sharp edges: rounded, the panels' thin rims came out of the bake as
  // dark dashes.
  const half = width / 2
  const door = doorWidth / 2
  const spring = doorHeight - door
  const arch: [number, number][] = Array.from({ length: 13 }, (_, i) => {
    const angle = Math.PI - (i / 12) * Math.PI
    return [Math.cos(angle) * door, spring + Math.sin(angle) * door]
  })
  const outline: [number, number][] = [
    [-half, 0],
    [-door, 0],
    ...arch,
    [door, 0],
    [half, 0],
    [half, height],
    [-half, height],
  ]
  return (
    <Part shape={{ outline, height: thickness, radius: 0, fillet: 0 }} rotation={[-Math.PI / 2, 0, 0]} tint="catTree" />
  )
}

/**
 * The grey cat tree in the corner: a house with an arched door raised
 * on posts, a step on the room side, the round bed on top with the cat
 * in it, toys hanging. The fluffy round bed lies on the floor in front.
 */
function CatTree() {
  const x = RIGHT - 0.28
  const z = DEPTH / 2 - 0.36
  const houseY = 0.2
  const bedY = 1.0
  return (
    <group position={[x, 0, z]}>
      <Part shape={{ box: [0.42, 0.03, 0.56], radius: 0.012 }} position={[0, 0.015, 0]} tint="catTree" />
      {/* House on two legs, its arched door to the room. */}
      <Post position={[0.08, -0.2]} height={houseY} radius={0.035} />
      <Post position={[-0.1, -0.2]} height={houseY} radius={0.035} />
      {/* Open like the real one: carpeted panels, an arched doorway on the
          desk side and one on the room side, so the inside shows dark. The
          panels butt against each other: where they went through one
          another, the bake drew black seams. */}
      <group position={[0, houseY, -0.12]}>
        <Part shape={{ box: [0.34, 0.03, 0.3], radius: 0.01 }} position={[0, 0.015, 0]} tint="catTree" />
        <Part shape={{ box: [0.34, 0.03, 0.3], radius: 0.012 }} position={[0, 0.265, 0]} tint="catTree" />
        <Part shape={{ box: [0.34, 0.22, 0.025], radius: 0.008 }} position={[0, 0.14, -0.1375]} tint="catTree" />
        <Part shape={{ box: [0.025, 0.22, 0.25], radius: 0.008 }} position={[0.1575, 0.14, 0]} tint="catTree" />
        <group position={[-0.1575, 0.03, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <ArchedPanel width={0.25} height={0.22} doorWidth={0.14} doorHeight={0.17} />
        </group>
        <group position={[0, 0.03, 0.1375]}>
          <ArchedPanel width={0.34} height={0.22} doorWidth={0.19} doorHeight={0.17} />
        </group>
      </group>
      {/* The tall post from the floor to the bed, the short one on the house. */}
      <Post position={[-0.02, 0.1]} height={bedY} />
      <group position={[0, houseY + 0.28, 0]}>
        <Part
          shape={{ cylinder: [0.04, 0.04, bedY - houseY - 0.28, 16] }}
          position={[0.06, (bedY - houseY - 0.28) / 2, -0.12]}
          tint="sisal"
        />
      </group>
      {/* The step on the room side. */}
      <Part shape={{ box: [0.04, 0.34, 0.04], radius: 0.012 }} position={[-0.12, 0.17, 0.24]} tint="catTree" />
      <Part shape={{ box: [0.24, 0.03, 0.17], radius: 0.012 }} position={[-0.07, 0.35, 0.22]} tint="catTree" />
      {/* Top bed. */}
      <group position={[0.02, bedY, -0.02]}>
        <Part shape={{ cylinder: [0.2, 0.19, 0.04, 32] }} tint="catTree" />
        <Part
          shape={{ torus: [0.18, 0.04, Math.PI * 2, 10, 36] }}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.035, 0]}
          tint="catTree"
        />
        <group position={[0, 0.022, 0.02]} rotation={[0, 2.25, 0]}>
          <Live>
            <Cat />
          </Live>
        </group>
        {/* A sisal wand standing out of the bed, a pompom at its tip. */}
        <group position={[0.12, 0.02, -0.1]} rotation={[0.15, 0, 0.12]}>
          <Part shape={{ cylinder: [0.012, 0.012, 0.36, 10] }} position={[0, 0.18, 0]} tint="sisal" />
          <Part shape={{ sphere: [0.025, 12] }} position={[-0.02, 0.3, 0]} tint="sisal" />
        </group>
        {/* A grey pompom hanging on a string. */}
        <Part shape={{ cylinder: [0.002, 0.002, 0.16, 6] }} position={[-0.05, -0.08, 0.2]} tint="sisal" />
        <Part shape={{ sphere: [0.03, 12] }} position={[-0.05, -0.17, 0.2]} tint="catTree" />
      </group>
      {/* The fluffy round bed on the floor. */}
      <group position={[-0.56, 0, 0.0]}>
        <Part shape={{ cylinder: [0.27, 0.25, 0.05, 36] }} position={[0, 0.025, 0]} tint="#a8999b" />
        <Part
          shape={{ torus: [0.21, 0.065, Math.PI * 2, 12, 40] }}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.07, 0]}
          tint="#a8999b"
        />
      </group>
    </group>
  )
}

export function RightWall() {
  return (
    <group>
      <Radiator />
      <SkateDecks />
      <CatTree />
    </group>
  )
}
