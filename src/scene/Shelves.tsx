import { useMemo } from 'react'
import { useTheme } from '../theme/ThemeContext'
import { BACK, DESK } from './dims'
import { Part } from './Part'
import { canTexture } from './textures'

const DEPTH = 0.15
const THICK = 0.026

/** A dark wood floating shelf on two black strap brackets. */
function Shelf({
  x,
  y,
  length = 0.5,
  children,
}: {
  x: number
  y: number
  length?: number
  children?: React.ReactNode
}) {
  const z = BACK + DEPTH / 2
  return (
    <group position={[x, y, z]}>
      <Part shape={{ box: [length, THICK, DEPTH], radius: 0.005 }} tint="shelf" />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (length / 2 - 0.04), 0, 0]}>
          <Part
            shape={{ box: [0.022, 0.004, DEPTH + 0.004], radius: 0.0015 }}
            position={[0, -THICK / 2 - 0.002, 0]}
            tint="bracket"
            plain
          />
          <Part
            shape={{ box: [0.022, 0.07, 0.004], radius: 0.0015 }}
            position={[0, -0.02, -DEPTH / 2 + 0.002]}
            tint="bracket"
            plain
          />
          <Part
            shape={{ box: [0.022, 0.05, 0.004], radius: 0.0015 }}
            position={[0, 0.0, DEPTH / 2 + 0.002]}
            tint="bracket"
            plain
          />
        </group>
      ))}
      <group position={[0, THICK / 2, 0]}>{children}</group>
    </group>
  )
}

/** The eight Pokémon cans, two rows of four. */
function Cans() {
  const { theme } = useTheme()
  const textures = useMemo(() => theme.palette.cans.map((c) => canTexture(c, '#16141a')), [theme.palette.cans])
  const r = 0.033
  const h = 0.115
  return (
    <group>
      {textures.map((map, i) => {
        const row = Math.floor(i / 4)
        const col = i % 4
        return (
          <group
            key={i}
            position={[-0.11 + col * 0.072, h / 2 + row * (h + 0.004), 0.005 - row * 0.01]}
            rotation={[0, -0.4, 0]}
          >
            <Part shape={{ cylinder: [r, r, h, 20] }} tint="#ffffff" map={map} />
            <Part shape={{ cylinder: [r * 0.8, r, 0.008, 20] }} position={[0, h / 2 + 0.004, 0]} tint="chrome" plain />
          </group>
        )
      })}
    </group>
  )
}

/** Three small cars. */
function Cars() {
  const { theme } = useTheme()
  return (
    <group>
      {theme.palette.cars.map((color, i) => (
        <group key={i} position={[-0.14 + i * 0.13, 0, 0.0]} rotation={[0, 0.5 - i * 0.2, 0]}>
          <Part
            shape={{ box: [0.09, 0.022, 0.04], radius: 0.008 }}
            position={[0, 0.019, 0]}
            tint={color as `#${string}`}
          />
          <Part
            shape={{ box: [0.045, 0.018, 0.034], radius: 0.007 }}
            position={[-0.006, 0.036, 0]}
            tint={color as `#${string}`}
          />
          {[
            [-0.028, -1],
            [0.028, -1],
            [-0.028, 1],
            [0.028, 1],
          ].map(([wx, wz], k) => (
            <Part
              key={k}
              shape={{ cylinder: [0.01, 0.01, 0.008, 12] }}
              rotation={[Math.PI / 2, 0, 0]}
              position={[wx, 0.01, wz * 0.02]}
              tint="black"
              plain
            />
          ))}
        </group>
      ))}
    </group>
  )
}

/** LEGO roses in a glass, the pink can and the plush. */
function RosesCanPlush() {
  return (
    <group>
      {/* Pink can. */}
      <Part shape={{ cylinder: [0.03, 0.03, 0.12, 20] }} position={[-0.17, 0.06, 0.01]} tint="pinkCan" />
      {/* Glass and two roses. */}
      <Part shape={{ cylinder: [0.035, 0.03, 0.1, 16] }} position={[-0.08, 0.05, 0]} tint="chrome" />
      {[
        [-0.1, 0.24, -0.15],
        [-0.055, 0.27, 0.15],
      ].map(([rx, ry, tilt], i) => (
        <group key={i}>
          <Part
            shape={{ cylinder: [0.004, 0.004, ry, 6] }}
            position={[rx, ry / 2 + 0.02, 0]}
            rotation={[0, 0, tilt * 0.4]}
            tint="stem"
            plain
          />
          <Part shape={{ ico: [0.03, 0] }} position={[rx - tilt * 0.05, ry + 0.03, 0]} tint="rose" />
          <Part
            shape={{ cone: [0.018, 0.04, 4] }}
            position={[rx + 0.015, ry * 0.6, 0.01]}
            rotation={[0, 0, -1]}
            tint="stem"
            plain
          />
        </group>
      ))}
      {/* Plush: a round body, a head, long ears. */}
      <group position={[0.1, 0, 0]} rotation={[0, -0.5, 0]}>
        <Part shape={{ sphere: [0.06, 18] }} scale={[1, 1.05, 0.9]} position={[0, 0.062, 0]} tint="plush" />
        <Part shape={{ sphere: [0.05, 18] }} position={[0, 0.16, 0.01]} tint="plushPale" />
        <Part
          shape={{ sphere: [0.017, 10] }}
          scale={[0.8, 2.6, 0.8]}
          position={[-0.03, 0.235, 0]}
          rotation={[0, 0, 0.25]}
          tint="plush"
        />
        <Part
          shape={{ sphere: [0.017, 10] }}
          scale={[0.8, 2.6, 0.8]}
          position={[0.03, 0.235, 0]}
          rotation={[0, 0, -0.25]}
          tint="plush"
        />
        <Part shape={{ sphere: [0.006, 8] }} position={[-0.018, 0.17, 0.056]} tint="black" plain />
        <Part shape={{ sphere: [0.006, 8] }} position={[0.018, 0.17, 0.056]} tint="black" plain />
      </group>
    </group>
  )
}

export function Shelves() {
  const c = DESK.centerX
  return (
    <group>
      <Shelf x={c - 0.95} y={1.62}>
        <Cans />
      </Shelf>
      <Shelf x={c - 0.12} y={1.72} length={0.44}>
        <Cars />
      </Shelf>
      <Shelf x={c + 0.72} y={1.64}>
        <RosesCanPlush />
      </Shelf>
    </group>
  )
}
