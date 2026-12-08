import { useMemo } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { useLight } from '../light/LightContext'
import type { Switches } from '../light/light'
import { BACK, DESK, RIGHT } from './dims'
import { Live, Part } from './Part'

/**
 * IKEA VARMBLIXT (Sabine Marcelis), table lamp or wall light: a fat
 * donut of mouth-blown orange glass, Ø 30 cm, 11 cm deep, lit from
 * inside by an integrated LED (85 lm). Its back is flat on a powder-coated
 * steel plate; its hole is a shallow dimple, not a hole through.
 * Source: ikea.com/fr/fr/p/varmblixt-lampe-de-table-applique-led-orange-verre-rond-80499199
 */
export const VARMBLIXT = {
  diameter: 0.3,
  depth: 0.11,
  /** On the right wall, between the radiator and the cat tree. */
  y: 1.5,
  z: 0.42,
}

/** The glass's profile, [radius, distance from the wall], back to dimple. */
function donutProfile(): [number, number][] {
  const tube = VARMBLIXT.depth / 2
  const ring = VARMBLIXT.diameter / 2 - tube
  const points: [number, number][] = [[0.0001, 0]]
  // Round the outside from the back, over the front lip, into the dimple.
  for (let i = 0; i <= 24; i++) {
    const a = -Math.PI / 2 + (i / 24) * (Math.PI * 1.62)
    points.push([ring + tube * Math.cos(a), tube + tube * Math.sin(a)])
  }
  // The dimple's floor, a little back from the front.
  const [lastR, lastY] = points[points.length - 1]
  for (let i = 1; i <= 8; i++) {
    const t = i / 8
    points.push([lastR * (1 - t), lastY - (lastY - VARMBLIXT.depth * 0.62) * Math.sin((t * Math.PI) / 2)])
  }
  points[points.length - 1][0] = 0.0001
  return points
}

/** Pointer handlers that make a lamp a switch: a click turns it on or off. */
// eslint-disable-next-line react-refresh/only-export-components
export function useSwitch(lamp: keyof Switches) {
  const { toggle } = useLight()
  return {
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      toggle(lamp)
    },
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      document.body.style.cursor = 'pointer'
    },
    onPointerOut: () => (document.body.style.cursor = ''),
  }
}

/**
 * The glass is drawn live, shaded by the room's lights: by day it is
 * orange glass with its highlights, lit it glows. Its light on the room
 * is baked in its own layer (scripts/bake.py). A click switches it.
 */
function Varmblixt() {
  const profile = useMemo(donutProfile, [])
  const { mix, switches } = useLight()
  const handlers = useSwitch('lamp')
  const glow = switches.lamp ? (mix.night ? 0.93 : 0.22) : 0
  return (
    // The lamp's axis (the lathe's y) points out of the wall, toward -x.
    <group position={[RIGHT, VARMBLIXT.y, VARMBLIXT.z]} rotation={[0, 0, Math.PI / 2]}>
      <Part shape={{ cylinder: [0.07, 0.07, 0.008, 32] }} position={[0, 0.004, 0]} tint="metal" />
      <Live>
        <Part
          shape={{ lathe: profile, segments: 56 }}
          position={[0, 0.006, 0]}
          tint="lampGlow"
          emissive={glow}
          {...handlers}
        />
      </Live>
    </group>
  )
}

/**
 * An LED strip stuck along the worktop's back edge: it lights the wall
 * behind the desk from below.
 */
function LedStrip() {
  return (
    <Part
      shape={{ box: [DESK.length - 0.06, 0.008, 0.003], radius: 0.001 }}
      position={[DESK.centerX, DESK.top - DESK.thickness / 2, BACK + 0.008]}
      tint="ledGlow"
      glow
    />
  )
}

export function Lamps() {
  return (
    <group>
      <Varmblixt />
      <LedStrip />
    </group>
  )
}
