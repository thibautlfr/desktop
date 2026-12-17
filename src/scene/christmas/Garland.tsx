import { useMemo } from 'react'
import * as THREE from 'three'
import { useLight } from '../../light/LightContext'
import { Live, Part, type Point } from '../Part'
import { Pieces, pointing } from './merge'
import { garlandSamples, garlandWire } from './swags'

/** A retro bulb's glass, a little teardrop hanging from its socket: [radius, height down]. */
const BULB_PROFILE: [number, number][] = [
  [0.0001, -0.042],
  [0.006, -0.04],
  [0.011, -0.033],
  [0.0135, -0.022],
  [0.012, -0.012],
  [0.0075, -0.004],
  [0.0065, 0],
]
const BULB_COLORS = ['#ff5fa2', '#f2b83a', '#0f8f80', '#f5ede0', '#e0603f']
/** Each bulb's light on the walls, in the bake (watts of a Blender point light). */
const BULB_ENERGY = 0.35

function BulbGarland() {
  const { wire, sockets, bulbs } = useMemo(() => {
    const wire = new THREE.TubeGeometry(garlandWire(), 600, 0.0028, 6, false)
    const socket = new THREE.CylinderGeometry(0.0072, 0.0068, 0.016, 12)
    const glass = new THREE.LatheGeometry(
      BULB_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)),
      16,
    )
    const sockets = new Pieces()
    const bulbs = BULB_COLORS.map((color) => ({ color, pieces: new Pieces(), points: [] as Point[] }))
    garlandSamples(0.13).forEach(({ position, normal, tangent }, i) => {
      // Hanging down, swung a little out of the wall and along the wire.
      const hang = new THREE.Vector3(0, -1, 0)
        .addScaledVector(normal, 0.35)
        .addScaledVector(tangent, (i % 3) * 0.12 - 0.12)
        .normalize()
      // The glass's profile runs down its -y: turn that along the hang.
      const q = pointing(hang.clone().negate())
      const bulb = bulbs[i % bulbs.length]
      sockets.add(socket, position.clone().addScaledVector(hang, 0.008), q)
      bulb.pieces.add(glass, position.clone().addScaledVector(hang, 0.016), q)
      bulb.points.push(position.clone().addScaledVector(hang, 0.04).toArray())
    })
    return {
      wire,
      sockets: sockets.merge(),
      bulbs: bulbs.map(({ color, pieces, points }) => ({ color, geometry: pieces.merge(), points })),
    }
  }, [])
  const { mix } = useLight()
  const glow = mix.night ? 1.6 : 0.12
  return (
    <group>
      <Part shape={{ geometry: wire }} tint="black" />
      <Part shape={{ geometry: sockets }} tint="#24563b" />
      <Live>
        {bulbs.map(({ color, geometry, points }) => (
          <Part
            key={color}
            shape={{ geometry }}
            tint={color as `#${string}`}
            emissive={glow}
            lights={{ color, energy: BULB_ENERGY, points }}
          />
        ))}
      </Live>
    </group>
  )
}

/**
 * Big retro bulbs of every colour on a black wire, hanging every 13 cm
 * along the swags: chosen on 2026-12-17 over a fir garland and fairy
 * lights. Lit at night; their light on the walls is in the bake.
 */
export function Garland() {
  return <BulbGarland />
}
