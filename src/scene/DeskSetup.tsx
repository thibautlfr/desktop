import { useMemo } from 'react'
import { BACK, DESK } from './dims'
import { Hint } from './hints'
import { Model } from './Model'
import { useSwitch } from './Lamps'
import { Monitor } from './Monitor'
import { Part } from './Part'

const TOP = DESK.top

/**
 * The PC tower: black, a mesh front over three fans above a plain band,
 * the round webcam clipped on top. Its Three.js conference stickers are
 * left off for now.
 */
function Tower() {
  const w = 0.21
  const h = 0.46
  const d = 0.42
  const band = 0.1
  const x = DESK.left + 0.16
  const z = BACK + 0.05 + d / 2
  const front = d / 2
  return (
    <group position={[x, TOP, z]}>
      <Part shape={{ box: [w, h, d], radius: 0.01 }} position={[0, h / 2, 0]} tint="black" />
      {/* Mesh front. */}
      <Part
        shape={{ box: [w - 0.016, h - band - 0.01, 0.004], radius: 0.002 }}
        position={[0, band + (h - band) / 2, front + 0.001]}
        tint="#363240"
      />
      {/* Webcam: a round body facing the room, clipped on the back edge. */}
      <group position={[w / 2 - 0.05, h, -d / 2 + 0.06]}>
        <Part shape={{ box: [0.03, 0.03, 0.05], radius: 0.006 }} position={[0, 0.015, 0]} tint="black" />
        <group position={[0, 0.062, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <Part shape={{ cylinder: [0.036, 0.036, 0.03, 24] }} tint="black" />
          <Part shape={{ cylinder: [0.016, 0.016, 0.004, 20] }} position={[0, -0.016, 0]} tint="blackSoft" />
        </group>
      </group>
    </group>
  )
}

/**
 * The IKEA LÅNESPELARE cup holder clamped to the front edge, the bottle
 * standing in it (scripts/models/cup-holder.py and bottle.py).
 */
function Bottle() {
  const position = [DESK.left + 0.28, TOP, DESK.front + 0.055] as const
  return (
    <>
      <Model name="cup-holder" position={position} />
      <Model name="bottle" position={position} />
    </>
  )
}

/** The round knob of the lightbar, behind the mat under the monitor. A click switches the lightbar. */
function Knob({ x }: { x: number }) {
  const z = BACK + 0.16
  const handlers = useSwitch('lightbar')
  return (
    <group position={[x, TOP, z]}>
      {/* Drawn live or baked, the knob always answers the pointer. */}
      <mesh position={[0, 0.02, 0]} {...handlers}>
        <cylinderGeometry args={[0.045, 0.045, 0.05, 16]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <Hint id="lightbar">
        <Part shape={{ cylinder: [0.034, 0.036, 0.032, 24] }} position={[0, 0.016, 0]} tint="black" />
        <Part shape={{ cylinder: [0.03, 0.03, 0.004, 24] }} position={[0, 0.033, 0]} tint="blackSoft" />
      </Hint>
    </group>
  )
}

/** One pole: an arm to the monitor, an arm to the MacBook tray. */
function MonitorArm({ poleX }: { poleX: number }) {
  const z = BACK + 0.07
  return (
    <group>
      <Part shape={{ box: [0.07, 0.02, 0.1], radius: 0.005 }} position={[poleX, TOP + 0.01, z]} tint="black" />
      <Part shape={{ cylinder: [0.018, 0.018, 0.42, 16] }} position={[poleX, TOP + 0.21, z]} tint="black" />
      <Part shape={{ cylinder: [0.02, 0.02, 0.02, 16] }} position={[poleX, TOP + 0.42, z]} tint="black" />
      {/* To the monitor. */}
      <Part
        shape={{ box: [0.2, 0.03, 0.04], radius: 0.01 }}
        position={[poleX + 0.11, TOP + 0.36, z + 0.03]}
        tint="black"
      />
      {/* To the tray. */}
      <Part
        shape={{ box: [0.22, 0.03, 0.04], radius: 0.01 }}
        position={[poleX - 0.11, TOP + 0.15, z + 0.05]}
        rotation={[0, -0.25, 0]}
        tint="black"
      />
    </group>
  )
}

/** MacBook Pro 14" open on its tray. */
function MacBook({ x }: { x: number }) {
  const trayY = TOP + 0.16
  const z = BACK + 0.26
  const w = 0.31
  const d = 0.22
  // Turned towards the chair: only the main monitor faces the seat.
  return (
    <group position={[x, trayY, z]} rotation={[0, 0.42, 0]}>
      <group rotation={[0.08, 0, 0]}>
        {/* Tray. */}
        <Part shape={{ box: [0.33, 0.01, 0.25], radius: 0.004 }} tint="black" />
        <Part shape={{ box: [0.33, 0.025, 0.008], radius: 0.003 }} position={[0, 0.012, 0.125]} tint="black" />
        {/* Base. */}
        <Part shape={{ box: [w, 0.014, d], radius: 0.006 }} position={[0, 0.012, 0]} tint="laptop" />
        <Part shape={{ box: [w - 0.04, 0.002, 0.09], radius: 0.001 }} position={[0, 0.02, -0.035]} tint="black" />
        {/* Lid, open a little past upright. */}
        <group position={[0, 0.02, -d / 2]} rotation={[-0.22, 0, 0]}>
          <Part shape={{ box: [w, 0.205, 0.008], radius: 0.005 }} position={[0, 0.1025, -0.002]} tint="laptop" />
          <Part
            shape={{ plane: [w - 0.016, 0.19] }}
            position={[0, 0.104, 0.0025]}
            tint="#ffffff"
            map="laptop"
            glow
          />
        </group>
      </group>
    </group>
  )
}

/** Keychron K3 HE: walnut sides, low-profile keys. */
function Keyboard({ x, z }: { x: number; z: number }) {
  const w = 0.318
  const d = 0.118
  const keys = useMemo(() => {
    const result: { x: number; z: number; w: number; accent: boolean }[] = []
    const u = 0.0195
    const rows = [
      // [count, widths in u]
      [16, null],
      [15, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1]],
      [15, [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1]],
      [14, [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1]],
      [14, [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1]],
      [10, [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1]],
    ] as const
    rows.forEach(([count, widths], row) => {
      let cursor = -w / 2 + 0.008
      for (let i = 0; i < count; i++) {
        const kw = (widths ? widths[i] : 0.94) * u
        result.push({
          x: cursor + kw / 2,
          z: -d / 2 + 0.012 + row * (u * (row === 0 ? 0.9 : 1)) + (row > 0 ? 0.004 : 0),
          w: kw - 0.003,
          accent: (row === 0 && i === 0) || (row === 3 && i === 12),
        })
        cursor += kw
      }
    })
    return result
  }, [])

  return (
    <group position={[x, TOP + 0.004, z]} rotation={[0, 0.02, 0]}>
      <Part shape={{ box: [w, 0.016, d], radius: 0.005 }} position={[0, 0.008, 0]} tint="keyboardRim" />
      <Part shape={{ box: [w - 0.012, 0.004, d - 0.01], radius: 0.002 }} position={[0, 0.016, 0]} tint="black" />
      {keys.map((k, i) => (
        <Part
          key={i}
          shape={{ box: [k.w, 0.008, 0.0165], radius: 0.0015 }}
          position={[k.x, 0.019, k.z]}
          tint={k.accent ? 'keycapAccent' : 'keycap'}
        />
      ))}
      {/* Wrist rest. */}
      <Part shape={{ box: [w, 0.016, 0.07], radius: 0.007 }} position={[0, 0.004, d / 2 + 0.05]} tint="black" />
    </group>
  )
}

/**
 * Logitech MX Master 4, kept to its silhouette: one smooth shell, higher
 * at the back, and the metal scroll wheel.
 */
function Mouse({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, TOP, z]} rotation={[0, -0.12, 0]}>
      <Part shape={{ dome: [1, Math.PI / 2, 32] }} scale={[0.04, 0.036, 0.062]} position={[0, 0, 0.004]} tint="mouse" />
      <Part
        shape={{ cylinder: [0.008, 0.008, 0.007, 20] }}
        rotation={[0, 0, Math.PI / 2]}
        position={[0, 0.031, -0.03]}
        tint="metal"
      />
    </group>
  )
}

/**
 * The Gentle Mates Gigantus mat, wearing its real print (public/mat.webp,
 * cropped from the maker's flat visual): its proportions, and its round
 * corners, a fillet of 2 cm, both in the cloth and in the print.
 */
function Mat({ x, z }: { x: number; z: number }) {
  const w = 0.9
  const d = 0.39
  const corner = 0.02
  const edge = 0.0015
  return (
    <group position={[x, TOP + 0.002, z]}>
      <Part
        shape={{
          outline: [
            [-w / 2 + edge, -d / 2 + edge],
            [w / 2 - edge, -d / 2 + edge],
            [w / 2 - edge, d / 2 - edge],
            [-w / 2 + edge, d / 2 - edge],
          ],
          height: 0.004,
          radius: edge,
          fillet: corner - edge,
        }}
        tint="mat"
      />
      <Part
        shape={{ card: [w - 0.004, d - 0.004, corner - 0.002] }}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.0021, 0]}
        tint="#ffffff"
        map="mat"
      />
    </group>
  )
}

export function DeskSetup() {
  const c = DESK.centerX
  const poleX = c - 0.33
  return (
    <group>
      <Tower />
      <Bottle />
      <MonitorArm poleX={poleX} />
      <MacBook x={poleX - 0.26} />
      <Monitor />
      <Knob x={poleX + 0.13} />
      <Mat x={c - 0.12} z={DESK.front - 0.22} />
      <Keyboard x={c - 0.1} z={DESK.front - 0.25} />
      <Mouse x={c + 0.22} z={DESK.front - 0.22} />
    </group>
  )
}
