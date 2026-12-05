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
        plain
      />
      <Part
        shape={{ box: [depth * 0.5, 0.03, length], radius: 0.01 }}
        position={[0, bottom + 0.04, length / 2]}
        tint="radiator"
        plain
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
        plain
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

/** Three dark photo prints above the radiator. */
function Prints() {
  const { theme } = useTheme()
  const textures = useMemo(
    () => theme.palette.prints.map((colors, i) => printTexture(colors, i)),
    [theme.palette.prints],
  )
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
        <Part shape={{ sphere: [0.024, 16] }} position={[-0.016, -0.025, -0.048]} tint="catFur" plain />
        <Part shape={{ sphere: [0.024, 16] }} position={[0.016, -0.025, -0.048]} tint="catFur" plain />
        {/* Ears, the right one twitches. */}
        <group position={[-0.04, 0.045, 0.0]} rotation={[0.05, 0, 0.32]}>
          <Part shape={{ cone: [0.026, 0.055, 14] }} position={[0, 0.026, 0]} tint="catFur" />
          <Part shape={{ cone: [0.014, 0.034, 10] }} position={[0, 0.022, -0.012]} tint="catNose" plain />
        </group>
        <group ref={ear} position={[0.04, 0.045, 0.0]} rotation={[0.05, 0, -0.32]}>
          <Part shape={{ cone: [0.026, 0.055, 14] }} position={[0, 0.026, 0]} tint="catFur" />
          <Part shape={{ cone: [0.014, 0.034, 10] }} position={[0, 0.022, -0.012]} tint="catNose" plain />
        </group>
        {/* Eyes: yellow-green almonds, slit pupils. */}
        <group ref={eyes} position={[0, 0.008, -0.052]}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.025, 0, 0]} rotation={[0, side * -0.35, side * 0.12]}>
              <Part shape={{ sphere: [0.0135, 16] }} scale={[1.25, 0.9, 0.55]} tint="catEye" glow plain />
              <Part
                shape={{ box: [0.004, 0.018, 0.004], radius: 0.0015 }}
                position={[0, 0, -0.007]}
                tint="#0b0a0d"
                glow
                plain
              />
            </group>
          ))}
        </group>
        <Part
          shape={{ sphere: [0.008, 12] }}
          scale={[1.3, 0.8, 1]}
          position={[0, -0.014, -0.069]}
          tint="catNose"
          plain
        />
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
          <Surface color="#3d3a44" />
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
        <Part
          shape={{ torus: [0.18, 0.035, Math.PI * 2, 10, 36] }}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.035, 0]}
          tint="catTree"
        />
        <group position={[0, 0.026, 0.02]} rotation={[0, 2.25, 0]}>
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
