import { createContext, forwardRef, useContext, useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { glowColor } from '../light/light'
import { useLight } from '../light/LightContext'
import { EXPORTING } from '../params'
import { useTheme } from '../theme/ThemeContext'
import { tintColor, type Tint } from '../theme/themes'
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { noRaycast, useHintOverlay } from './hints'
import { roundedBox } from './roundedBox'
import { sceneTexture, type TextureKey } from './textures'

type Vec3 = [number, number, number]

export type Shape =
  /** flatBottom: square along the bottom face, for what stands on something. */
  | { box: Vec3; radius?: number; flatBottom?: boolean }
  | {
      cylinder: [radiusTop: number, radiusBottom: number, height: number, segments?: number]
    }
  | { sphere: [radius: number, segments?: number] }
  /** The top of a sphere, down to thetaLength from the pole: shells. */
  | { dome: [radius: number, thetaLength: number, segments?: number] }
  | { ico: [radius: number, detail?: number] }
  | { cone: [radius: number, height: number, segments?: number] }
  | {
      torus: [radius: number, tube: number, arc?: number, radialSegments?: number, tubularSegments?: number]
    }
  /** Flat faces facing +z: screens, prints, the mat's cloth. */
  | { plane: [width: number, height: number] }
  | { circle: [radius: number, segments?: number] }
  /** A profile [radius, height] turned round the y axis: glass, lamps. */
  | { lathe: [r: number, y: number][]; segments?: number }
  /**
   * A flat outline in the floor's plane (x, z), stood up to a height with
   * every edge rounded: pieces no box can make in one, like the L of the
   * trim on top of the walls. The outline is the footprint shrunk by the
   * radius on every side; the rounding grows it back.
   */
  | { outline: [x: number, z: number][]; height: number; radius: number; fillet?: number }
  /** A flat rounded rectangle facing +z, its UVs spread 0 to 1: the mat's print. */
  | { card: [width: number, height: number, radius: number] }
  /** A geometry built elsewhere, many small pieces merged in one: garlands, needles. Memoize it. */
  | { geometry: THREE.BufferGeometry }

export type { Tint }

const geometryCache = new Map<string, THREE.BufferGeometry>()

/**
 * The outline as a shape, drawn in (x, -z) since the extrusion is stood
 * up along +y. The bevel offsets the outline without rounding its corners,
 * so each outward corner gets a small fillet here, which the bevel grows
 * into a round corner; inward corners stay sharp, or the offset would
 * fold over itself.
 */
function roundedFootprint(outline: [number, number][], fillet = 0.004) {
  const points = outline.map(([x, z]) => new THREE.Vector2(x, -z))
  const clockwise = THREE.ShapeUtils.isClockWise(points)
  const footprint = new THREE.Shape()
  points.forEach((point, i) => {
    const previous = points[(i + points.length - 1) % points.length]
    const next = points[(i + 1) % points.length]
    const toPrevious = previous.clone().sub(point).normalize()
    const toNext = next.clone().sub(point).normalize()
    const turn = toPrevious.x * toNext.y - toPrevious.y * toNext.x
    const outward = fillet > 0 && (clockwise ? turn > 0 : turn < 0)
    const start = outward ? point.clone().addScaledVector(toPrevious, fillet) : point
    if (i === 0) footprint.moveTo(start.x, start.y)
    else footprint.lineTo(start.x, start.y)
    if (outward) {
      const end = point.clone().addScaledVector(toNext, fillet)
      footprint.quadraticCurveTo(point.x, point.y, end.x, end.y)
    }
  })
  footprint.closePath()
  return footprint
}

function geometryFor(shape: Shape): THREE.BufferGeometry {
  if ('geometry' in shape) return shape.geometry
  const key = JSON.stringify(shape)
  const cached = geometryCache.get(key)
  if (cached) return cached
  let geometry: THREE.BufferGeometry
  if ('box' in shape) {
    const [w, h, d] = shape.box
    const r = Math.min(shape.radius ?? 0.012, w / 2.01, h / 2.01, d / 2.01)
    const segments = r < 0.004 ? 2 : r < 0.02 ? 3 : 4
    geometry = r > 0.0005 ? roundedBox(w, h, d, r, segments, shape.flatBottom) : new THREE.BoxGeometry(w, h, d)
  } else if ('cylinder' in shape) {
    const [rt, rb, h, s = 24] = shape.cylinder
    geometry = new THREE.CylinderGeometry(rt, rb, h, s)
  } else if ('sphere' in shape) {
    const [r, s = 24] = shape.sphere
    geometry = new THREE.SphereGeometry(r, s, Math.max(8, Math.round(s * 0.75)))
  } else if ('dome' in shape) {
    const [r, theta, s = 32] = shape.dome
    geometry = new THREE.SphereGeometry(r, s, Math.round(s * 0.6), 0, Math.PI * 2, 0, theta)
  } else if ('ico' in shape) {
    const [r, detail = 1] = shape.ico
    geometry = new THREE.IcosahedronGeometry(r, detail)
  } else if ('cone' in shape) {
    const [r, h, s = 16] = shape.cone
    geometry = new THREE.ConeGeometry(r, h, s)
  } else if ('outline' in shape) {
    const { outline, height, radius, fillet } = shape
    geometry = new THREE.ExtrudeGeometry(roundedFootprint(outline, fillet), {
      depth: Math.max(height - 2 * radius, 0.0005),
      bevelEnabled: radius > 0,
      bevelThickness: radius,
      bevelSize: radius,
      bevelSegments: 12,
      curveSegments: 6,
    })
    geometry.rotateX(-Math.PI / 2)
    geometry.translate(0, -height / 2 + radius, 0)
    // The extrusion comes as loose, flat-shaded triangles. Smooth it except
    // at real creases, then weld it: the bake unwraps connected faces as one
    // island, and loose slivers each got an island thinner than a texel.
    geometry.deleteAttribute('uv')
    geometry = mergeVertices(toCreasedNormals(geometry, Math.PI / 5))
  } else if ('card' in shape) {
    const [w, h, r] = shape.card
    const card = new THREE.Shape()
    card.moveTo(-w / 2 + r, -h / 2)
    card.lineTo(w / 2 - r, -h / 2)
    card.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
    card.lineTo(w / 2, h / 2 - r)
    card.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
    card.lineTo(-w / 2 + r, h / 2)
    card.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
    card.lineTo(-w / 2, -h / 2 + r)
    card.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
    geometry = new THREE.ShapeGeometry(card, 8)
    // ShapeGeometry's UVs are its positions: spread them over the image.
    const position = geometry.getAttribute('position')
    const uv = geometry.getAttribute('uv')
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5)
  } else if ('plane' in shape) {
    geometry = new THREE.PlaneGeometry(...shape.plane)
  } else if ('lathe' in shape) {
    const points = shape.lathe.map(([r, y]) => new THREE.Vector2(r, y))
    geometry = new THREE.LatheGeometry(points, shape.segments ?? 48)
  } else if ('circle' in shape) {
    const [r, s = 24] = shape.circle
    geometry = new THREE.CircleGeometry(r, s)
  } else {
    const [r, tube, arc = Math.PI * 2, rs = 12, ts = 32] = shape.torus
    geometry = new THREE.TorusGeometry(r, tube, rs, ts, arc)
  }
  geometryCache.set(key, geometry)
  return geometry
}

/**
 * Parts inside <Live> move: they stay drawn live when the rest of the
 * room comes from the bake, and only cast shadows into it.
 */
const LiveContext = createContext(false)


export function Live({ children }: { children: ReactNode }) {
  return <LiveContext.Provider value>{children}</LiveContext.Provider>
}

/** Whether the parts here move, so stay drawn live over the bake. */
export function useLive() {
  return useContext(LiveContext)
}

export type Point = [number, number, number]

/**
 * Small lights a part carries, which light the room in the bake: the
 * garland's bulbs, the tree's. Points in the part's own space, one colour.
 */
export interface Bulbs {
  color: string
  /** Watts of each Blender point light. */
  energy: number
  points: Point[]
}

/** What the bake needs to know about a part, kept on its mesh. */
export interface BakeInfo {
  lights?: Bulbs
  tint: Tint
  map?: TextureKey
  glow?: boolean
  live?: boolean
  /** Faces to drop because something always covers them. */
  cull?: 'up'
}

export function useTint(tint: Tint): string {
  const { theme } = useTheme()
  return tintColor(tint, theme.palette)
}

interface SurfaceProps {
  color: string
  map?: THREE.Texture | null
  /** Lit from inside: screens, the lightbar. Ignores the scene's lights. */
  glow?: boolean
  /** Lit glass: shaded by the scene's lights, and glowing this much on top. */
  emissive?: number
  side?: THREE.Side
}

export function Surface({ color, map, glow, emissive, side }: SurfaceProps) {
  if (glow)
    return <meshBasicMaterial color={map ? '#ffffff' : color} map={map ?? null} toneMapped={false} side={side} />
  return (
    <meshStandardMaterial
      color={map ? '#ffffff' : color}
      map={map ?? null}
      roughness={emissive === undefined ? 0.78 : 0.25}
      metalness={0}
      emissive={emissive ? color : '#000000'}
      emissiveIntensity={emissive ?? 0}
      side={side}
    />
  )
}

type MeshProps = Omit<ThreeElements['mesh'], 'geometry' | 'material' | 'children'>

export interface PartProps extends MeshProps {
  shape: Shape
  tint: Tint
  map?: TextureKey
  glow?: boolean
  /** See Surface: glass lit from inside, drawn live. */
  emissive?: number
  cull?: 'up'
  /** Its bulbs' light, baked into the desk layer (scripts/bake.py). */
  lights?: Bulbs
  children?: ReactNode
}

/** One smooth low-poly piece of the room, dressed by the current style. */
export const Part = forwardRef<THREE.Mesh, PartProps>(function Part(
  { shape, tint, map, glow, emissive, cull, lights, children, ...props },
  ref,
) {
  const { theme } = useTheme()
  const live = useContext(LiveContext)
  const { mix } = useLight()
  const tinted = useTint(tint)
  // The export hands Blender the lamps at full: it bakes them lit.
  const color = glow && !EXPORTING ? glowColor(tint, tinted, mix) : tinted
  // Baked: the room is drawn from the bake file, only what moves stays.
  const hidden = theme.finish === 'baked' && !live
  // An object that answers the pointer is drawn over with its hint, baked or not.
  const overlay = useHintOverlay()
  const geometry = useMemo(() => (hidden && !overlay ? null : geometryFor(shape)), [hidden, overlay, shape])
  // Asked for even when hidden: the bake draws the same textures, and the
  // loader counts their images from here.
  const texture = map ? sceneTexture(map, theme.palette) : null
  const bake: BakeInfo = { tint, map, glow, live, cull, lights }

  if (!geometry) return null
  // Baked, the part itself is in the bake: only its hint is drawn here.
  const hint = overlay && <mesh geometry={geometry} material={overlay} raycast={noRaycast} renderOrder={2} />
  if (hidden) return <group {...(props as ThreeElements['group'])}>{hint}</group>

  return (
    <mesh ref={ref} geometry={geometry} castShadow={!glow} receiveShadow userData={{ bake }} {...props}>
      <Surface color={color} map={texture} glow={glow} emissive={emissive} />
      {hint}
      {children}
    </mesh>
  )
})
