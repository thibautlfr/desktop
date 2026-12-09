import { Html, useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { MONITOR } from './dims'
import { useFlatScreen } from './flatScreen'
import { Hint, useHintTarget } from './hints'
import { Part } from './Part'
import { usePortfolioFrame } from './portfolioFrame'
import { PORTFOLIO_ORIGIN, useView } from './view'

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
export function Monitor() {
  const { width: w, height: h, x, y, z } = MONITOR
  const { focus, seated, sit } = useView()
  // The iframe is laid out at 1280 x 720 CSS px and scaled to the panel:
  // drei maps 1px to distanceFactor / 400 units.
  const panelWidth = w - 0.016
  const pagePx = 1280
  const distanceFactor = (panelWidth * 400) / pagePx
  // drei's <Html> builds its React root on the element events attach to.
  // Mounted before R3F connects them, it rebuilds the root and stays empty.
  const connected = useThree((state) => state.events.connected)
  // Phones get the page flat over the scene (FlatScreen): the monitor
  // keeps its snapshot.
  const flat = useFlatScreen()
  const screen = usePortfolioScreen(seated && !flat)
  const frame = usePortfolioFrame(seated)
  const hint = useHintTarget('monitor')

  return (
    <group position={[x, y, z]}>
      <Hint id="monitor">
        {/* Panel. */}
        <Part shape={{ box: [w, h, 0.018], radius: 0.006 }} tint="black" />
        {/* Back housing. */}
        <Part
          shape={{ box: [w * 0.6, h * 0.6, 0.035], radius: 0.012 }}
          position={[0, -0.02, -0.022]}
          tint="black"
        />
        {/* The page. Blending lets the scene in front occlude it. */}
        <Part shape={{ plane: [panelWidth, h - 0.024] }} position={[0, 0.004, 0.0095]} tint="screenOff" glow />
      </Hint>
      {connected && !flat && (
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
            {...frame}
            className="screen__frame"
            src={PORTFOLIO_ORIGIN}
            title="Thibaut Lefrançois’s portfolio"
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
      {(!connected || flat) && (
        <mesh position={[0, 0.004, 0.0101]} material={screen}>
          <planeGeometry args={[panelWidth, h - 0.024]} />
        </mesh>
      )}
      {/* Click target over the panel, drawn or baked, to sit down. */}
      {focus === 'room' && (
        <mesh
          position={[0, 0, 0.012]}
          onClick={(event) => {
            event.stopPropagation()
            document.body.style.cursor = ''
            hint.used()
            sit()
          }}
          onPointerOver={(event) => {
            hint.over(event)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            hint.out()
            document.body.style.cursor = ''
          }}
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
