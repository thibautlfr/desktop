import { DESK } from './dims'
import { Model } from './Model'
import { Part } from './Part'

/**
 * Objects of the real desk set aside for now: the right of the desk is
 * kept free (for a record player, maybe). Not drawn; kept to come back.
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
            plain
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
        plain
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
