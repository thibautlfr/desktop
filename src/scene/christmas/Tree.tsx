import { useMemo } from 'react'
import * as THREE from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { useLight } from '../../light/LightContext'
import { useTheme } from '../../theme/ThemeContext'
import { BACK, LEFT } from '../dims'
import { Live, Part, type Point, type Tint } from '../Part'
import { Pieces, seeded } from './merge'

/**
 * A small fir in a pot, about a metre tall, on the floor at the left end
 * of the desk, in front of the Alex. Five tiers with a scalloped hem, a
 * star, baubles in the room's colours and warm lights that glow at night.
 * Modelled at 1.7 m and scaled down: the room has no corner to spare.
 */
const TREE = { x: LEFT + 0.26, z: BACK + 0.98, scale: 0.58 }

interface Tier {
  /** Height of the hem. */
  y: number
  radius: number
  height: number
}

const TIERS: Tier[] = [
  { y: 0.36, radius: 0.42, height: 0.42 },
  { y: 0.62, radius: 0.35, height: 0.38 },
  { y: 0.86, radius: 0.28, height: 0.34 },
  { y: 1.08, radius: 0.2, height: 0.3 },
  { y: 1.28, radius: 0.12, height: 0.26 },
]
const TOP = TIERS[TIERS.length - 1].y + TIERS[TIERS.length - 1].height
/** Scallops round each hem. */
const SCALLOPS = 9
/** Where the cone turns under into its hem, along the tier's parameter. */
const HEM = 0.86

/** A point on a tier: u round it, v from the tip (0) down the cone and under the hem (1). */
function tierPoint(tier: Tier, u: number, v: number, target: THREE.Vector3, twist: number) {
  const angle = u * Math.PI * 2
  const scallop = Math.cos(angle * SCALLOPS + twist)
  let r: number
  let y: number
  if (v <= HEM) {
    const t = v / HEM
    r = tier.radius * t ** 0.92
    y = tier.height * (1 - t)
    // The hem's scallops, and the cone bulging a little like a branch.
    r *= 1 + 0.06 * t ** 3 * scallop + 0.05 * Math.sin(t * Math.PI)
    y -= 0.022 * t ** 3 * (1 - scallop) * 0.5
  } else {
    // Curled under and back in, so the hem has a thickness.
    const w = (v - HEM) / (1 - HEM)
    const hem = tier.radius * (1 + 0.06 * scallop)
    r = hem * (1 - 0.22 * Math.sin((w * Math.PI) / 2))
    y = -0.022 * (1 - scallop) * 0.5 - 0.028 * Math.sin((w * Math.PI) / 2)
  }
  // Round the other way from three's lathe, so the faces look out.
  target.set(r * Math.cos(angle), tier.y + y, r * Math.sin(angle))
}

/** A point on a tier's cone, t from the tip (0) to the hem (1), outside it by `out`. */
function onTier(tier: Tier, angle: number, t: number, out: number, twist: number) {
  const p = new THREE.Vector3()
  tierPoint(tier, angle / (Math.PI * 2), t * HEM, p, twist)
  const flat = new THREE.Vector3(p.x, 0, p.z).normalize()
  return p.addScaledVector(flat, out)
}

/** The star on top, flat, its points rounded: the outline in the floor's plane, stood up later. */
function starOutline(outer: number, inner: number): [number, number][] {
  const points: [number, number][] = []
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? inner : outer
    points.push([r * Math.cos(a), -r * Math.sin(a)])
  }
  return points.reverse()
}

/** Each of the tree's lights on the room, in the bake (watts of a Blender point light). */
const TREE_LIGHT_ENERGY = 0.22

const BAUBLE_COLORS: Tint[] = ['#f2b83a', '#ff5fa2', '#f5ede0', '#0f8f80', '#e0603f']

function useTreeParts() {
  return useMemo(() => {
    const tiers = TIERS.map((tier, i) => {
      const twist = i * 0.7
      const geometry = new ParametricGeometry(
        (u: number, v: number, target: THREE.Vector3) => tierPoint(tier, u, v, target, twist),
        72,
        28,
      )
      geometry.computeVertexNormals()
      return geometry
    })
    const random = seeded(5)
    const ball = new THREE.SphereGeometry(1, 16, 12)
    const cap = new THREE.CylinderGeometry(0.006, 0.006, 0.01, 8)
    const baubles = BAUBLE_COLORS.map(() => new Pieces())
    const caps = new Pieces()
    const lights = new Pieces()
    const lightPoints: Point[] = []
    const bulb = new THREE.SphereGeometry(0.0085, 10, 8)
    let colour = 0
    TIERS.forEach((tier, i) => {
      const twist = i * 0.7
      // Baubles hang in the hollows between the hem's scallops.
      const count = Math.max(3, Math.round(tier.radius * 16))
      const size = 0.018 + tier.radius * 0.035
      for (let k = 0; k < count; k++) {
        const angle = ((k + 0.5 + (i % 2) * 0.5) / count) * Math.PI * 2
        const p = onTier(tier, angle, 0.9, size * 0.4, twist)
        p.y -= size * 0.7
        baubles[colour++ % baubles.length].add(ball, p, undefined, size)
        caps.add(cap, p.clone().add(new THREE.Vector3(0, size + 0.003, 0)))
      }
      // A ring of lights round the tier, half way down.
      const lightsHere = Math.round(tier.radius * 34)
      for (let k = 0; k < lightsHere; k++) {
        const angle = (k / lightsHere) * Math.PI * 2 + random() * 0.2
        const p = onTier(tier, angle, 0.45 + random() * 0.35, 0.006, twist)
        lights.add(bulb, p)
        lightPoints.push(p.toArray())
      }
    })
    return {
      tiers,
      baubles: baubles.map((b) => b.merge()),
      caps: caps.merge(),
      lights: lights.merge(),
      lightPoints,
    }
  }, [])
}

/** The pot: a fat ivory pot, a little rim. [radius, height]. */
const POT: [number, number][] = [
  [0.0001, 0],
  [0.13, 0],
  [0.145, 0.01],
  [0.165, 0.18],
  [0.178, 0.19],
  [0.178, 0.225],
  [0.16, 0.228],
  [0.15, 0.2],
  [0.0001, 0.2],
]

function Fir() {
  const { tiers, baubles, caps, lights, lightPoints } = useTreeParts()
  const { mix } = useLight()
  const glow = mix.night ? 1.8 : 0.1
  return (
    <group>
      <Part shape={{ lathe: POT, segments: 40 }} tint="#f5ede0" />
      <Part shape={{ cylinder: [0.035, 0.045, 0.2, 12] }} position={[0, 0.28, 0]} tint="#6b4226" />
      {tiers.map((geometry, i) => (
        <Part key={i} shape={{ geometry }} tint={i % 2 ? '#2f6b47' : '#285d3e'} />
      ))}
      {baubles.map((geometry, i) => (
        <Part key={i} shape={{ geometry }} tint={BAUBLE_COLORS[i]} />
      ))}
      <Part shape={{ geometry: caps }} tint="metal" />
      <Live>
        <Part
          shape={{ geometry: lights }}
          tint="#ffd27a"
          emissive={glow}
          lights={{ color: '#ffc879', energy: TREE_LIGHT_ENERGY, points: lightPoints }}
        />
        {/* The star faces the room shot. */}
        <group position={[0, TOP + 0.06, 0]} rotation={[0, -Math.PI / 4, 0]}>
          <Part
            shape={{ outline: starOutline(0.085, 0.036), height: 0.026, radius: 0.009, fillet: 0.006 }}
            rotation={[Math.PI / 2, 0, 0]}
            tint="#f2b83a"
            emissive={mix.night ? 0.9 : 0.05}
          />
        </group>
      </Live>
    </group>
  )
}

interface Present {
  size: [number, number, number]
  position: [number, number, number]
  rotation: number
  paper: Tint
  ribbon: Tint
}

/** Under the desk, between the left Alex and the leg, the front ones peeking out. Stacked ones give their y. */
const PRESENTS: Present[] = [
  { size: [0.26, 0.17, 0.22], position: [-0.5, 0, BACK + 0.32], rotation: 0.35, paper: '#0f8f80', ribbon: '#f2b83a' },
  { size: [0.13, 0.12, 0.13], position: [-0.5, 0.17, BACK + 0.32], rotation: 0.9, paper: '#e0603f', ribbon: '#f5ede0' },
  { size: [0.2, 0.14, 0.18], position: [-0.24, 0, BACK + 0.56], rotation: -0.25, paper: '#f5ede0', ribbon: '#e0603f' },
  { size: [0.13, 0.25, 0.13], position: [-0.67, 0, BACK + 0.55], rotation: 0.5, paper: '#ff5fa2', ribbon: '#f5ede0' },
  { size: [0.3, 0.09, 0.2], position: [-0.44, 0, BACK + 0.74], rotation: 0.1, paper: '#f2b83a', ribbon: '#0f8f80' },
]

function Gift({ size: [w, h, d], position, rotation, paper, ribbon }: Present) {
  const band = 0.024
  return (
    <group position={[position[0], position[1] + h / 2, position[2]]} rotation={[0, rotation, 0]}>
      <Part shape={{ box: [w, h, d], radius: 0.01 }} tint={paper} />
      <Part shape={{ box: [band, h + 0.003, d + 0.003], radius: 0.002 }} tint={ribbon} />
      <Part shape={{ box: [w + 0.003, h + 0.003, band], radius: 0.002 }} tint={ribbon} />
      {/* The bow: two loops and a knot. */}
      {[-1, 1].map((side) => (
        <Part
          key={side}
          shape={{ torus: [0.026, 0.008, Math.PI * 2, 8, 20] }}
          position={[side * 0.024, h / 2 + 0.018, 0]}
          rotation={[0, side * 0.5, side * 0.6]}
          tint={ribbon}
        />
      ))}
      <Part shape={{ sphere: [0.012, 12] }} position={[0, h / 2 + 0.008, 0]} tint={ribbon} />
    </group>
  )
}

/** The tree's own light, for the soft render at night (the bake gives the baked one). */
function TreeGlow() {
  const { theme } = useTheme()
  const { mix } = useLight()
  if (theme.finish !== 'soft' || !mix.night) return null
  return <pointLight color="#ffc879" intensity={0.9} distance={1.8} decay={2} position={[0.1, 0.9, 0.3]} />
}

export function Tree() {
  return (
    <group>
      <group position={[TREE.x, 0, TREE.z]} scale={TREE.scale}>
        <Fir />
        <TreeGlow />
      </group>
      {PRESENTS.map((present, i) => (
        <Gift key={i} {...present} />
      ))}
    </group>
  )
}
