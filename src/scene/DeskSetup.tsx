import { Html } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { BACK, DESK } from './dims'
import { Part } from './Part'

const TOP = DESK.top

/**
 * The PC tower: black, a mesh front over three fans, stickers on the
 * solid band at the bottom, the round webcam clipped on top.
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
      {/* Mesh front, the fans behind it. */}
      <Part
        shape={{ box: [w - 0.016, h - band - 0.01, 0.004], radius: 0.002 }}
        position={[0, band + (h - band) / 2, front + 0.001]}
        tint="#363240"
        plain
      />
      {[0.2, 0.33].map((y) => (
        <Part key={y} shape={{ circle: [0.062, 28] }} position={[0, y, front + 0.0035]} tint="#2c2933" plain />
      ))}
      {/* Stickers on the bottom band. */}
      <Part
        shape={{ box: [0.05, 0.034, 0.002], radius: 0.006 }}
        position={[-0.05, 0.072, front + 0.001]}
        tint="#f4f1ea"
        plain
      />
      <Part
        shape={{ box: [0.07, 0.022, 0.002], radius: 0.008 }}
        position={[-0.045, 0.032, front + 0.001]}
        tint="#f07cb4"
        plain
      />
      <Part shape={{ circle: [0.026, 20] }} position={[0.045, 0.05, front + 0.0025]} tint="#b8a6d9" plain />
      <Part
        shape={{ box: [0.012, 0.05, 0.002], radius: 0.004 }}
        position={[w / 2 - 0.01, 0.05, front + 0.001]}
        tint="#5aa8e6"
        plain
      />
      {/* Webcam: a round body facing the room, clipped on the back edge. */}
      <group position={[w / 2 - 0.05, h, -d / 2 + 0.06]}>
        <Part shape={{ box: [0.03, 0.03, 0.05], radius: 0.006 }} position={[0, 0.015, 0]} tint="black" />
        <group position={[0, 0.062, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <Part shape={{ cylinder: [0.036, 0.036, 0.03, 24] }} tint="black" />
          <Part shape={{ cylinder: [0.016, 0.016, 0.004, 20] }} position={[0, -0.016, 0]} tint="blackSoft" plain />
        </group>
      </group>
    </group>
  )
}

/** The black bottle in its holder, clamped on the front edge. */
function Bottle() {
  const x = DESK.left + 0.5
  const z = DESK.front + 0.045
  return (
    <group position={[x, 0, z]}>
      {/* Clamp over the worktop edge. */}
      <Part shape={{ box: [0.05, 0.012, 0.06], radius: 0.003 }} position={[0, TOP + 0.006, -0.03]} tint="black" />
      <Part shape={{ box: [0.05, 0.09, 0.012], radius: 0.003 }} position={[0, TOP - 0.04, -0.044]} tint="black" />
      {/* Cup. */}
      <Part shape={{ cylinder: [0.044, 0.04, 0.13, 20] }} position={[0, TOP - 0.11, 0]} tint="black" />
      {/* Bottle. */}
      <Part shape={{ cylinder: [0.034, 0.034, 0.24, 20] }} position={[0, TOP - 0.03, 0]} tint="blackSoft" />
      <Part shape={{ cylinder: [0.02, 0.034, 0.04, 20] }} position={[0, TOP + 0.11, 0]} tint="blackSoft" />
      <Part shape={{ cylinder: [0.02, 0.02, 0.03, 16] }} position={[0, TOP + 0.145, 0]} tint="metal" />
    </group>
  )
}

/** The round knob of the lightbar, behind the mat under the monitor. */
function Knob({ x }: { x: number }) {
  const z = BACK + 0.2
  return (
    <group position={[x, TOP, z]}>
      <Part shape={{ cylinder: [0.034, 0.036, 0.032, 24] }} position={[0, 0.016, 0]} tint="black" />
      <Part shape={{ cylinder: [0.03, 0.03, 0.004, 24] }} position={[0, 0.033, 0]} tint="blackSoft" plain />
    </group>
  )
}

/** The WH-1000XM5 lying flat on the right of the desk. */
function Headset() {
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

/** iPad in landscape on its folio, leaning back, the Pencil on top. */
function IPad({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, TOP, z]} rotation={[0, -0.2, 0]}>
      <group rotation={[-0.32, 0, 0]}>
        <Part shape={{ box: [0.25, 0.18, 0.008], radius: 0.006 }} position={[0, 0.09, 0]} tint="laptop" />
        <Part shape={{ plane: [0.236, 0.166] }} position={[0, 0.09, 0.0045]} tint="#121117" plain />
        <Part
          shape={{ cylinder: [0.0045, 0.0045, 0.165, 10] }}
          rotation={[0, 0, Math.PI / 2]}
          position={[0, 0.185, 0]}
          tint="#f4f2ee"
          plain
        />
      </group>
      {/* The folio's fold behind it. */}
      <Part
        shape={{ box: [0.22, 0.12, 0.004], radius: 0.002 }}
        position={[0, 0.05, -0.08]}
        rotation={[0.62, 0, 0]}
        tint="black"
        plain
      />
    </group>
  )
}

/** The lilac work notebook, spiral bound. */
function Notebook({ x, z }: { x: number; z: number }) {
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
function ThreeDS({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, TOP, z]} rotation={[0, -0.12, 0]}>
      <Part shape={{ box: [0.093, 0.011, 0.16], radius: 0.005 }} position={[0, 0.0055, 0]} tint="#22b4d4" />
      <Part shape={{ box: [0.088, 0.01, 0.154], radius: 0.005 }} position={[0, 0.015, -0.001]} tint="black" />
    </group>
  )
}

/** The Xbox controller, grips towards the chair. */
function Controller({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, TOP, z]} rotation={[0, -0.3, 0]}>
      <Part shape={{ box: [0.11, 0.03, 0.06], radius: 0.014 }} position={[0, 0.02, 0]} tint="black" />
      {[-1, 1].map((side) => (
        <Part
          key={side}
          shape={{ sphere: [0.03, 16] }}
          scale={[0.9, 0.7, 1.4]}
          position={[side * 0.042, 0.02, 0.028]}
          rotation={[0, side * 0.4, 0]}
          tint="black"
        />
      ))}
      <Part shape={{ cylinder: [0.008, 0.009, 0.012, 14] }} position={[-0.03, 0.039, -0.004]} tint="blackSoft" plain />
      <Part shape={{ cylinder: [0.008, 0.009, 0.012, 14] }} position={[0.014, 0.039, 0.016]} tint="blackSoft" plain />
      {(
        [
          ['#3fb84a', 0, 0.01],
          ['#e0392f', 0.009, 0],
          ['#3a7fe0', -0.009, 0],
          ['#f2c230', 0, -0.01],
        ] as const
      ).map(([color, dx, dz]) => (
        <Part
          key={color}
          shape={{ sphere: [0.0045, 8] }}
          position={[0.034 + dx, 0.036, -0.004 + dz]}
          tint={color}
          plain
        />
      ))}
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
        <Part shape={{ box: [w - 0.04, 0.002, 0.09], radius: 0.001 }} position={[0, 0.02, -0.035]} tint="black" plain />
        {/* Lid, open a little past upright. */}
        <group position={[0, 0.02, -d / 2]} rotation={[-0.22, 0, 0]}>
          <Part shape={{ box: [w, 0.205, 0.008], radius: 0.005 }} position={[0, 0.1025, -0.002]} tint="laptop" />
          <Part
            shape={{ plane: [w - 0.016, 0.19] }}
            position={[0, 0.104, 0.0025]}
            tint="#ffffff"
            map="laptop"
            glow
            plain
          />
        </group>
      </group>
    </group>
  )
}

/** TCL 24G645 with the Xiaomi lightbar, the live portfolio on it. */
function Monitor({ x }: { x: number }) {
  const w = 0.545
  const h = 0.322
  const bottom = TOP + 0.2
  const z = BACK + 0.13
  // The iframe is laid out at 1280 x 720 CSS px and scaled to the panel:
  // drei maps 1px to distanceFactor / 400 units.
  const panelWidth = w - 0.016
  const pagePx = 1280
  const distanceFactor = (panelWidth * 400) / pagePx
  // drei's <Html> builds its React root on the element events attach to.
  // Mounted before R3F connects them, it rebuilds the root and stays empty.
  const connected = useThree((state) => state.events.connected)

  return (
    <group position={[x, bottom + h / 2, z]}>
      {/* Panel. */}
      <Part shape={{ box: [w, h, 0.018], radius: 0.006 }} tint="black" />
      {/* Back housing. */}
      <Part shape={{ box: [w * 0.6, h * 0.6, 0.035], radius: 0.012 }} position={[0, -0.02, -0.022]} tint="black" />
      {/* The page. Blending lets the scene in front occlude it. */}
      <Part shape={{ plane: [panelWidth, h - 0.024] }} position={[0, 0.004, 0.0095]} tint="screenOff" glow plain />
      {connected && (
        <Html
          transform
          occlude="blending"
          distanceFactor={distanceFactor}
          position={[0, 0.004, 0.0101]}
          zIndexRange={[10, 0]}
          className="screen"
          // With an orthographic camera drei leaves its occlusion plane at
          // 1 x 1 unit: give it the panel's size.
          geometry={<planeGeometry args={[panelWidth, h - 0.024]} />}
        >
          <iframe
            className="screen__frame"
            src="https://thibaut-lefrancois.com"
            title="Portfolio de Thibaut Lefrançois"
            width={pagePx}
            height={Math.round((pagePx * (h - 0.024)) / panelWidth)}
            loading="eager"
          />
        </Html>
      )}
      {/* Lightbar resting on the top edge. */}
      <group position={[0, h / 2 + 0.018, 0.004]}>
        <Part shape={{ cylinder: [0.014, 0.014, 0.46, 20] }} rotation={[0, 0, Math.PI / 2]} tint="black" />
        <Part
          shape={{ box: [0.42, 0.006, 0.002], radius: 0 }}
          position={[0, -0.006, 0.0125]}
          tint="lightbarGlow"
          glow
          plain
        />
        <Part shape={{ box: [0.04, 0.04, 0.02], radius: 0.006 }} position={[0, -0.02, -0.02]} tint="black" />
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
      <Part shape={{ box: [w - 0.012, 0.004, d - 0.01], radius: 0.002 }} position={[0, 0.016, 0]} tint="black" plain />
      {keys.map((k, i) => (
        <Part
          key={i}
          shape={{ box: [k.w, 0.008, 0.0165], radius: 0.0015 }}
          position={[k.x, 0.019, k.z]}
          tint={k.accent ? 'keycapAccent' : 'keycap'}
          plain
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
        plain
      />
    </group>
  )
}

function Mat({ x, z }: { x: number; z: number }) {
  const w = 0.9
  const d = 0.4
  return (
    <group position={[x, TOP + 0.002, z]}>
      <Part shape={{ box: [w, 0.004, d], radius: 0.0015 }} tint="mat" />
      <Part
        shape={{ plane: [w - 0.006, d - 0.006] }}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.0021, 0]}
        tint="#ffffff"
        map="mat"
        plain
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
      <Monitor x={poleX + 0.31} />
      <Knob x={poleX + 0.13} />
      <Mat x={c - 0.12} z={DESK.front - 0.22} />
      <Keyboard x={c - 0.1} z={DESK.front - 0.25} />
      <Mouse x={c + 0.22} z={DESK.front - 0.22} />
      <IPad x={c + 0.5} z={BACK + 0.17} />
      <Notebook x={c + 0.77} z={BACK + 0.17} />
      <ThreeDS x={c + 0.96} z={BACK + 0.24} />
      <Controller x={c + 0.72} z={BACK + 0.42} />
      <Headset />
    </group>
  )
}
