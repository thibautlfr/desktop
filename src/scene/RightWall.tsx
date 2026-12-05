import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useTheme } from '../theme/ThemeContext'
import { BACK, DEPTH, RIGHT } from './dims'
import { Part, Surface } from './Part'
import { printTexture } from './textures'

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
          shape={{ box: [depth, top - bottom, pitch * 0.72], radius: pitch * 0.3 }}
          position={[0, (top + bottom) / 2, pitch * (i + 0.5)]}
          tint="radiator"
        />
      ))}
      <Part shape={{ box: [depth * 0.5, 0.03, length], radius: 0.01 }} position={[0, top - 0.04, length / 2]} tint="radiator" plain />
      <Part shape={{ box: [depth * 0.5, 0.03, length], radius: 0.01 }} position={[0, bottom + 0.04, length / 2]} tint="radiator" plain />
      {/* Feet. */}
      <Part shape={{ box: [0.05, bottom, 0.03], radius: 0.008 }} position={[0, bottom / 2, 0.08]} tint="radiator" />
      <Part shape={{ box: [0.05, bottom, 0.03], radius: 0.008 }} position={[0, bottom / 2, length - 0.08]} tint="radiator" />
      {/* Thermostatic valve on the end by the desk. */}
      <Part shape={{ cylinder: [0.012, 0.012, 0.06, 12] }} rotation={[Math.PI / 2, 0, 0]} position={[0, top - 0.06, -0.03]} tint="radiator" plain />
      <Part shape={{ cylinder: [0.026, 0.024, 0.06, 18] }} rotation={[Math.PI / 2, 0, 0]} position={[0, top - 0.06, -0.08]} tint="radiator" />
    </group>
  )
}

/** Three dark photo prints above the radiator. */
function Prints() {
  const { theme } = useTheme()
  const textures = useMemo(() => theme.palette.prints.map((colors, i) => printTexture(colors, i)), [theme.palette.prints])
  const x = RIGHT - 0.004
  const layout: { z: number; y: number; w: number; h: number }[] = [
    { z: BACK + 0.62, y: 1.68, w: 0.3, h: 0.24 },
    { z: BACK + 0.66, y: 1.34, w: 0.3, h: 0.24 },
    { z: BACK + 1.02, y: 1.55, w: 0.22, h: 0.26 },
  ]
  return (
    <group>
      {layout.map((p, i) => (
        <group key={i} position={[x, p.y, p.z]} rotation={[0, -Math.PI / 2, 0]}>
          <Part shape={{ box: [p.w, p.h, 0.006], radius: 0.002 }} tint="black" />
          <mesh position={[0, 0, 0.0035]}>
            <planeGeometry args={[p.w - 0.004, p.h - 0.004]} />
            <Surface color="#ffffff" map={textures[i]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/**
 * A stylised cat, curled up on the top of the tree, a low-poly body
 * like the dog of the reference. Breathes, flicks its tail, looks around.
 */
function Cat() {
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 1.6) * 0.025
    if (head.current) head.current.rotation.y = 0.15 + Math.sin(t * 0.35) * 0.45
    if (tail.current) tail.current.rotation.y = Math.sin(t * 1.1) * 0.25
  })

  return (
    <group>
      <group ref={body}>
        <Part shape={{ ico: [0.1, 1] }} scale={[1, 0.62, 1.3]} position={[0, 0.06, 0]} tint="catFur" />
        <Part shape={{ ico: [0.052, 1] }} scale={[1, 0.5, 1]} position={[-0.03, 0.035, -0.08]} tint="catPale" plain />
      </group>
      {/* Tail curled around the body. */}
      <group ref={tail} position={[0, 0.03, 0.02]}>
        <Part shape={{ torus: [0.11, 0.02, Math.PI * 1.1, 6, 14] }} rotation={[-Math.PI / 2, 0, 0.2]} tint="catFur" />
      </group>
      <group ref={head} position={[-0.01, 0.135, -0.1]}>
        <Part shape={{ ico: [0.062, 1] }} scale={[1.1, 0.95, 0.95]} tint="catFur" />
        <Part shape={{ ico: [0.03, 1] }} scale={[1.2, 0.8, 0.8]} position={[0, -0.022, -0.045]} tint="catPale" plain />
        <Part shape={{ cone: [0.026, 0.05, 4] }} position={[-0.04, 0.06, 0.005]} rotation={[0.1, 0.4, 0.3]} tint="catFur" />
        <Part shape={{ cone: [0.026, 0.05, 4] }} position={[0.04, 0.06, 0.005]} rotation={[0.1, -0.4, -0.3]} tint="catFur" />
        {/* Eyes half closed, nose. */}
        <Part shape={{ box: [0.022, 0.007, 0.006], radius: 0.003 }} position={[-0.024, 0.01, -0.057]} tint="catEye" plain />
        <Part shape={{ box: [0.022, 0.007, 0.006], radius: 0.003 }} position={[0.024, 0.01, -0.057]} tint="catEye" plain />
        <Part shape={{ cone: [0.008, 0.008, 3] }} rotation={[-Math.PI / 2, 0, Math.PI]} position={[0, -0.008, -0.064]} tint="catNose" plain />
      </group>
    </group>
  )
}

/** The grey cat tree in the corner, the cat on its top bed. */
function CatTree() {
  const x = RIGHT - 0.3
  const z = DEPTH / 2 - 0.34
  return (
    <group position={[x, 0, z]}>
      <Part shape={{ box: [0.46, 0.04, 0.5], radius: 0.015 }} position={[0, 0.02, 0]} tint="catTree" />
      {/* The house: a cube with a round door. */}
      <group position={[0.02, 0.04, -0.07]}>
        <Part shape={{ box: [0.32, 0.3, 0.3], radius: 0.03 }} position={[0, 0.15, 0]} tint="catTree" />
        <mesh position={[-0.161, 0.14, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <circleGeometry args={[0.075, 24]} />
          <Surface color="#202020" />
        </mesh>
      </group>
      {/* Sisal posts. */}
      <Part shape={{ cylinder: [0.04, 0.04, 0.6, 16] }} position={[0.04, 0.64, -0.07]} tint="sisal" />
      <Part shape={{ cylinder: [0.035, 0.035, 0.48, 16] }} position={[-0.1, 0.28, 0.16]} tint="sisal" />
      {/* The step. */}
      <Part shape={{ box: [0.24, 0.035, 0.22], radius: 0.015 }} position={[-0.1, 0.53, 0.16]} tint="catTree" />
      {/* Top bed. */}
      <group position={[0.02, 0.95, -0.07]}>
        <Part shape={{ cylinder: [0.2, 0.19, 0.05, 32] }} tint="catTree" />
        <Part shape={{ torus: [0.18, 0.035, Math.PI * 2, 10, 36] }} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} tint="catTree" />
        <group position={[0, 0.025, 0]} rotation={[0, 2.2, 0]}>
          <Cat />
        </group>
      </group>
      {/* A dangling toy. */}
      <Part shape={{ cylinder: [0.003, 0.003, 0.18, 6] }} position={[-0.17, 0.84, -0.07]} tint="catTree" plain />
      <Part shape={{ sphere: [0.02, 10] }} position={[-0.17, 0.74, -0.07]} tint="catNose" />
    </group>
  )
}

export function RightWall() {
  return (
    <group>
      <Radiator />
      <Prints />
      <CatTree />
    </group>
  )
}
