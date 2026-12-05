import { Html } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { useTheme } from '../theme/ThemeContext'
import { BACK, DESK } from './dims'
import { Part, Surface, useTint } from './Part'
import { laptopTexture, matTexture } from './textures'

const TOP = DESK.top

/** The PC tower, a small round webcam on top. */
function Tower() {
  const w = 0.21
  const h = 0.46
  const d = 0.44
  const x = DESK.left + 0.19
  const z = BACK + 0.04 + d / 2
  return (
    <group position={[x, TOP, z]}>
      <Part shape={{ box: [w, h, d], radius: 0.012 }} position={[0, h / 2, 0]} tint="black" />
      {/* Front panel, mesh. */}
      <Part
        shape={{ box: [w - 0.03, h - 0.05, 0.006], radius: 0.003 }}
        position={[0, h / 2 + 0.01, d / 2 + 0.002]}
        tint="blackSoft"
        plain
      />
      <Part
        shape={{ cylinder: [0.008, 0.008, 0.006, 12] }}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0.06, h - 0.035, d / 2 + 0.006]}
        tint="screenGlow"
        glow
        plain
      />
      {/* Webcam. */}
      <group position={[0.04, h, -0.12]}>
        <Part shape={{ cylinder: [0.022, 0.026, 0.02, 16] }} position={[0, 0.01, 0]} tint="black" />
        <Part shape={{ sphere: [0.034, 20] }} position={[0, 0.052, 0]} tint="black" />
        <Part
          shape={{ cylinder: [0.016, 0.016, 0.01, 16] }}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0.054, 0.03]}
          tint="blackSoft"
          plain
        />
      </group>
    </group>
  )
}

/** The black bottle in its holder, clamped on the front left edge. */
function Bottle() {
  const x = DESK.left + 0.11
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

/** The round knob of the lightbar and the WH-1000XM5 lying flat. */
function KnobAndHeadset() {
  const knobX = DESK.left + 0.34
  const headsetX = DESK.left + 0.5
  const z = DESK.front - 0.2
  return (
    <group>
      <Part shape={{ cylinder: [0.034, 0.036, 0.032, 24] }} position={[knobX, TOP + 0.016, z - 0.04]} tint="black" />
      <Part
        shape={{ cylinder: [0.012, 0.012, 0.004, 16] }}
        position={[knobX, TOP + 0.033, z - 0.04]}
        tint="screenGlow"
        glow
        plain
      />
      <group position={[headsetX, TOP, z]} rotation={[0, 0.35, 0]}>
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
  const screen = useMemo(() => laptopTexture(), [])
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
          <mesh position={[0, 0.104, 0.0025]}>
            <planeGeometry args={[w - 0.016, 0.19]} />
            <Surface color="#ffffff" map={screen} glow />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/** TCL 24G645 with the Xiaomi lightbar, the live portfolio on it. */
function Monitor({ x }: { x: number }) {
  const { theme } = useTheme()
  const w = 0.545
  const h = 0.322
  const bottom = TOP + 0.2
  const z = BACK + 0.13
  // The iframe is laid out at 1280 x 720 CSS px and scaled to the panel:
  // drei maps 1px to distanceFactor / 400 units.
  const panelWidth = w - 0.016
  const pagePx = 1280
  const distanceFactor = (panelWidth * 400) / pagePx
  const glow = useTint('lightbarGlow')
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
      <mesh position={[0, 0.004, 0.0095]}>
        <planeGeometry args={[panelWidth, h - 0.024]} />
        <meshBasicMaterial color={theme.palette.screenOff} toneMapped={false} />
      </mesh>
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
        <mesh position={[0, -0.006, 0.0125]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.42, 0.006, 0.002]} />
          <meshBasicMaterial color={glow} toneMapped={false} />
        </mesh>
        <Part shape={{ box: [0.04, 0.04, 0.02], radius: 0.006 }} position={[0, -0.02, -0.02]} tint="black" />
      </group>
    </group>
  )
}

/** Keychron K3 HE: walnut sides, low-profile keys. One instanced mesh. */
function Keyboard({ x, z }: { x: number; z: number }) {
  const w = 0.318
  const d = 0.118
  const keyColor = useTint('keycap')
  const accentColor = useTint('keycapAccent')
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

  const mesh = useMemo(() => {
    const geometry = new THREE.BoxGeometry(1, 0.008, 0.0165)
    return geometry
  }, [])

  const instanced = useMemo(() => {
    const m = new THREE.InstancedMesh(mesh, undefined, keys.length)
    const matrix = new THREE.Matrix4()
    keys.forEach((k, i) => {
      matrix.compose(new THREE.Vector3(k.x, 0.019, k.z), new THREE.Quaternion(), new THREE.Vector3(k.w, 1, 1))
      m.setMatrixAt(i, matrix)
      m.setColorAt(i, new THREE.Color(k.accent ? accentColor : keyColor))
    })
    m.castShadow = true
    m.receiveShadow = true
    return m
  }, [keys, mesh, keyColor, accentColor])

  return (
    <group position={[x, TOP + 0.004, z]} rotation={[0, 0.02, 0]}>
      <Part shape={{ box: [w, 0.016, d], radius: 0.005 }} position={[0, 0.008, 0]} tint="keyboardRim" />
      <Part shape={{ box: [w - 0.012, 0.004, d - 0.01], radius: 0.002 }} position={[0, 0.016, 0]} tint="black" plain />
      <primitive object={instanced}>
        <Surface color="#ffffff" />
      </primitive>
      {/* Wrist rest. */}
      <Part shape={{ box: [w, 0.016, 0.07], radius: 0.007 }} position={[0, 0.004, d / 2 + 0.05]} tint="black" />
    </group>
  )
}

/**
 * Logitech MX Master 4: a sculpted shell that rises to the right, a thumb
 * rest on the left, the metal scroll wheel, the thumb wheel on the side.
 */
function Mouse({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, TOP + 0.004, z]} rotation={[0, -0.12, 0]}>
      {/* Sole. */}
      <Part shape={{ box: [0.07, 0.008, 0.118], radius: 0.0035 }} position={[0.004, 0.004, 0.002]} tint="black" plain />
      {/* Shell. */}
      <Part
        shape={{ dome: [1, Math.PI * 0.56, 40] }}
        scale={[0.037, 0.042, 0.063]}
        position={[0.004, 0.006, 0.008]}
        rotation={[0, 0, -0.1]}
        tint="mouse"
      />
      {/* The line between the two buttons. */}
      <Part
        shape={{ box: [0.0018, 0.004, 0.04], radius: 0.0008 }}
        position={[0.006, 0.046, -0.034]}
        rotation={[-0.42, 0, -0.1]}
        tint="black"
        plain
      />
      {/* Thumb rest. */}
      <Part shape={{ sphere: [1, 24] }} scale={[0.022, 0.009, 0.046]} position={[-0.034, 0.012, 0.014]} tint="black" />
      {/* Scroll wheel and thumb wheel. */}
      <Part
        shape={{ cylinder: [0.0095, 0.0095, 0.007, 20] }}
        rotation={[0, 0, Math.PI / 2]}
        position={[0.006, 0.045, -0.03]}
        tint="metal"
        plain
      />
      <Part
        shape={{ cylinder: [0.007, 0.007, 0.012, 16] }}
        rotation={[Math.PI / 2, 0, 0]}
        position={[-0.03, 0.026, -0.004]}
        tint="metal"
        plain
      />
    </group>
  )
}

function Mat({ x, z }: { x: number; z: number }) {
  const { theme } = useTheme()
  const texture = useMemo(
    () => matTexture(theme.palette.mat, theme.palette.matLogo),
    [theme.palette.mat, theme.palette.matLogo],
  )
  const w = 0.9
  const d = 0.4
  return (
    <group position={[x, TOP + 0.002, z]}>
      <Part shape={{ box: [w, 0.004, d], radius: 0.0015 }} tint="mat" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0021, 0]} receiveShadow>
        <planeGeometry args={[w - 0.006, d - 0.006]} />
        <Surface color="#ffffff" map={texture} />
      </mesh>
    </group>
  )
}

export function DeskSetup() {
  const poleX = DESK.centerX - 0.33
  return (
    <group>
      <Tower />
      <Bottle />
      <KnobAndHeadset />
      <MonitorArm poleX={poleX} />
      <MacBook x={poleX - 0.26} />
      <Monitor x={poleX + 0.31} />
      <Mat x={DESK.centerX - 0.12} z={DESK.front - 0.22} />
      <Keyboard x={DESK.centerX - 0.1} z={DESK.front - 0.25} />
      <Mouse x={DESK.centerX + 0.22} z={DESK.front - 0.22} />
    </group>
  )
}
