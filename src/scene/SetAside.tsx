import { BACK, DESK } from './dims'
import { Model } from './Model'
import { Part } from './Part'
import { CANS } from './textures/setAside'

/**
 * Objects of the real desk set aside for now, to leave room for the record
 * player and its crate. Not drawn; kept to come back.
 */

const TOP = DESK.top

/** The WH-1000XM5 lying flat on the right of the desk. */
export function Headset() {
  return (
    <group position={[DESK.right - 0.2, TOP, DESK.front - 0.16]} rotation={[0, -0.5, 0]}>
      {/* Ear cups, cushions down. */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.075, 0, 0]}>
          <Part
            shape={{ cylinder: [0.042, 0.046, 0.034, 24] }}
            scale={[0.85, 1, 1.1]}
            position={[0, 0.017, 0]}
            tint="black"
          />
          <Part
            shape={{ cylinder: [0.036, 0.036, 0.004, 24] }}
            scale={[0.85, 1, 1.1]}
            position={[0, 0.036, 0]}
            tint="blackSoft"
          />
        </group>
      ))}
      {/* Headband lying flat between them. */}
      <Part
        shape={{ torus: [0.075, 0.011, Math.PI, 8, 24] }}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, -0.045]}
        tint="black"
      />
    </group>
  )
}

/** The lilac work notebook, spiral bound. */
export function Notebook({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, TOP, z]} rotation={[0, 0.25, 0]}>
      <Part shape={{ box: [0.15, 0.012, 0.21], radius: 0.003 }} position={[0, 0.006, 0]} tint="#b9b1e6" />
      <Part
        shape={{ plane: [0.146, 0.206] }}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.0122, 0]}
        tint="#ffffff"
        map="notebook"
      />
    </group>
  )
}

/** A New 3DS, closed: the black lid on its cyan body. */
export function ThreeDS({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, TOP, z]} rotation={[0, -0.12, 0]}>
      <Part shape={{ box: [0.093, 0.011, 0.16], radius: 0.005 }} position={[0, 0.0055, 0]} tint="#22b4d4" />
      <Part shape={{ box: [0.088, 0.01, 0.154], radius: 0.005 }} position={[0, 0.015, -0.001]} tint="black" />
    </group>
  )
}

/** The Xbox controller, modelled in Blender (scripts/models/controller.py). */
export function Controller({ x, z }: { x: number; z: number }) {
  return <Model name="controller" position={[x, TOP, z]} rotation={[0, -0.3, 0]} />
}

/** iPad in landscape on its folio, leaning back, the Pencil on top. */
export function IPad({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, TOP, z]} rotation={[0, -0.2, 0]}>
      <group rotation={[-0.32, 0, 0]}>
        <Part shape={{ box: [0.25, 0.18, 0.008], radius: 0.006 }} position={[0, 0.09, 0]} tint="laptop" />
        <Part shape={{ plane: [0.236, 0.166] }} position={[0, 0.09, 0.0045]} tint="#121117" />
        <Part
          shape={{ cylinder: [0.0045, 0.0045, 0.165, 10] }}
          rotation={[0, 0, Math.PI / 2]}
          position={[0, 0.185, 0]}
          tint="#f4f2ee"
        />
      </group>
      {/* The folio's fold behind it. */}
      <Part
        shape={{ box: [0.22, 0.12, 0.004], radius: 0.002 }}
        position={[0, 0.05, -0.08]}
        rotation={[0.62, 0, 0]}
        tint="black"
      />
    </group>
  )
}

/** Where the iPad stood, right of the mat. */
export const IPAD_SPOT = { x: DESK.centerX + 0.5, z: BACK + 0.17 }

/**
 * The eight QDOL Pokémon cans, stacked two rows of four. Their shelf on
 * the desk wall gave its place to the uncle's painting, now the skate
 * decks' (SkateDecks.tsx).
 */
export function Cans() {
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
            <Part shape={{ cylinder: [r * 0.82, r, 0.006, 24] }} position={[0, h / 2 + 0.003, 0]} tint="chrome" />
          </group>
        )
      })}
    </group>
  )
}
