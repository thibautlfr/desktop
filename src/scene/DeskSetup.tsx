import { Html, useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { BACK, DESK, MONITOR } from './dims'
import { Model } from './Model'
import { Part } from './Part'
import { PORTFOLIO_ORIGIN, useView } from './view'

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
      />
      {[0.2, 0.33].map((y) => (
        <Part key={y} shape={{ circle: [0.062, 28] }} position={[0, y, front + 0.0035]} tint="#2c2933" />
      ))}
      {/* Stickers on the bottom band, from the Three.js conference. */}
      <Part
        shape={{ plane: [w - 0.02, band - 0.012] }}
        position={[0, band / 2 + 0.002, front + 0.0006]}
        tint="#ffffff"
        map="stickers"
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

/** The round knob of the lightbar, behind the mat under the monitor. */
function Knob({ x }: { x: number }) {
  const z = BACK + 0.2
  return (
    <group position={[x, TOP, z]}>
      <Part shape={{ cylinder: [0.034, 0.036, 0.032, 24] }} position={[0, 0.016, 0]} tint="black" />
      <Part shape={{ cylinder: [0.03, 0.03, 0.004, 24] }} position={[0, 0.033, 0]} tint="blackSoft" />
    </group>
  )
}

/** iPad in landscape on its folio, leaning back, the Pencil on top. */
function IPad({ x, z }: { x: number; z: number }) {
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

/**
 * What the monitor shows. The live page lies behind the canvas, seen
 * through this plane wherever the plane leaves the canvas transparent.
 * Until the visitor is seated, the plane shows a snapshot of the page
 * instead (pnpm snapshot): the browser redraws a page in 3D poorly while
 * it moves, and from across the room nobody reads it. Seated, the plane
 * fades out and lets the live page through.
 */
function usePortfolioScreen(seated: boolean) {
  const { progress } = useView()
  const map = useTexture('/portfolio.jpg')
  const anisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy())
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { map: { value: null }, reveal: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        // Premultiplied: the canvas fades to the page behind it.
        fragmentShader: /* glsl */ `
          uniform sampler2D map;
          uniform float reveal;
          varying vec2 vUv;
          void main() {
            float cover = 1.0 - reveal;
            gl_FragColor = vec4(texture2D(map, vUv).rgb * cover, cover);
            #include <colorspace_fragment>
          }
        `,
        blending: THREE.NoBlending,
      }),
    [],
  )

  useEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = anisotropy
    map.needsUpdate = true
    material.uniforms.map.value = map
  }, [map, material, anisotropy])
  useEffect(() => () => material.dispose(), [material])

  useFrame((_, delta) => {
    const reveal = material.uniforms.reveal
    // In once the camera has arrived, out as soon as the visitor stands.
    const arrived = seated && progress.current > 0.999
    reveal.value = arrived ? Math.min(1, reveal.value + delta / 0.35) : Math.max(0, reveal.value - delta / 0.15)
  })

  return material
}

/**
 * TCL 24G645 with the Xiaomi lightbar, the live portfolio on it. A click
 * on the panel seats the visitor; seated, the page takes the mouse.
 */
function Monitor() {
  const { width: w, height: h, x, y, z } = MONITOR
  const { seated, sit } = useView()
  // The iframe is laid out at 1280 x 720 CSS px and scaled to the panel:
  // drei maps 1px to distanceFactor / 400 units.
  const panelWidth = w - 0.016
  const pagePx = 1280
  const distanceFactor = (panelWidth * 400) / pagePx
  // drei's <Html> builds its React root on the element events attach to.
  // Mounted before R3F connects them, it rebuilds the root and stays empty.
  const connected = useThree((state) => state.events.connected)
  const screen = usePortfolioScreen(seated)

  return (
    <group position={[x, y, z]}>
      {/* Panel. */}
      <Part shape={{ box: [w, h, 0.018], radius: 0.006 }} tint="black" />
      {/* Back housing. */}
      <Part shape={{ box: [w * 0.6, h * 0.6, 0.035], radius: 0.012 }} position={[0, -0.02, -0.022]} tint="black" />
      {/* The page. Blending lets the scene in front occlude it. */}
      <Part shape={{ plane: [panelWidth, h - 0.024] }} position={[0, 0.004, 0.0095]} tint="screenOff" glow />
      {connected && (
        <Html
          transform
          occlude="blending"
          distanceFactor={distanceFactor}
          position={[0, 0.004, 0.0101]}
          zIndexRange={[10, 0]}
          className={seated ? 'screen screen--live' : 'screen'}
          // drei's wrapper sits over the canvas: let clicks through to the
          // panel until the visitor is seated.
          pointerEvents={seated ? 'auto' : 'none'}
          // With an orthographic camera drei leaves its occlusion plane at
          // 1 x 1 unit: give it the panel's size.
          geometry={<planeGeometry args={[panelWidth, h - 0.024]} />}
          material={<primitive object={screen} attach="material" />}
        >
          <iframe
            className="screen__frame"
            src={PORTFOLIO_ORIGIN}
            title="Portfolio de Thibaut Lefrançois"
            // A click in the page gives it the keyboard; leaving the panel
            // takes it back, for Escape.
            onMouseLeave={(event) => {
              event.currentTarget.blur()
              window.focus()
            }}
            width={pagePx}
            height={Math.round((pagePx * (h - 0.024)) / panelWidth)}
            loading="eager"
          />
        </Html>
      )}
      {!connected && (
        <mesh position={[0, 0.004, 0.0101]} material={screen}>
          <planeGeometry args={[panelWidth, h - 0.024]} />
        </mesh>
      )}
      {/* Click target over the panel, drawn or baked, to sit down. */}
      {!seated && (
        <mesh
          position={[0, 0, 0.012]}
          onClick={(event) => {
            event.stopPropagation()
            document.body.style.cursor = ''
            sit()
          }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}
      {/* Lightbar resting on the top edge. */}
      <group position={[0, h / 2 + 0.018, 0.004]}>
        <Part shape={{ cylinder: [0.014, 0.014, 0.46, 20] }} rotation={[0, 0, Math.PI / 2]} tint="black" />
        <Part
          shape={{ box: [0.42, 0.006, 0.002], radius: 0 }}
          position={[0, -0.006, 0.0125]}
          tint="lightbarGlow"
          glow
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
      <IPad x={c + 0.5} z={BACK + 0.17} />
    </group>
  )
}
