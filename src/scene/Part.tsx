import { Outlines } from '@react-three/drei'
import { forwardRef, useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { ThreeElements } from '@react-three/fiber'
import { useTheme } from '../theme/ThemeContext'
import type { Palette } from '../theme/themes'

type Vec3 = [number, number, number]

export type Shape =
  | { box: Vec3; radius?: number }
  | { cylinder: [radiusTop: number, radiusBottom: number, height: number, segments?: number] }
  | { sphere: [radius: number, segments?: number] }
  | { ico: [radius: number, detail?: number] }
  | { cone: [radius: number, height: number, segments?: number] }
  | { torus: [radius: number, tube: number, arc?: number, radialSegments?: number, tubularSegments?: number] }

/** A palette role, or a raw colour for the few one-off cases. */
export type Tint = keyof Omit<Palette, 'cans' | 'cars' | 'prints'> | `#${string}`

const geometryCache = new Map<string, THREE.BufferGeometry>()
const edgesCache = new Map<string, THREE.BufferGeometry>()

function geometryFor(shape: Shape): THREE.BufferGeometry {
  const key = JSON.stringify(shape)
  const cached = geometryCache.get(key)
  if (cached) return cached
  let geometry: THREE.BufferGeometry
  if ('box' in shape) {
    const [w, h, d] = shape.box
    const r = Math.min(shape.radius ?? 0.012, w / 2.01, h / 2.01, d / 2.01)
    geometry = r > 0.0005 ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d)
  } else if ('cylinder' in shape) {
    const [rt, rb, h, s = 24] = shape.cylinder
    geometry = new THREE.CylinderGeometry(rt, rb, h, s)
  } else if ('sphere' in shape) {
    const [r, s = 24] = shape.sphere
    geometry = new THREE.SphereGeometry(r, s, Math.max(8, Math.round(s * 0.75)))
  } else if ('ico' in shape) {
    const [r, detail = 1] = shape.ico
    geometry = new THREE.IcosahedronGeometry(r, detail)
  } else if ('cone' in shape) {
    const [r, h, s = 16] = shape.cone
    geometry = new THREE.ConeGeometry(r, h, s)
  } else {
    const [r, tube, arc = Math.PI * 2, rs = 12, ts = 32] = shape.torus
    geometry = new THREE.TorusGeometry(r, tube, rs, ts, arc)
  }
  geometryCache.set(key, geometry)
  return geometry
}

/**
 * The hairlines of the identity style. A rounded box is outlined on the
 * sharp box it rounds, so a corner gets one line instead of one per facet.
 */
function edgesFor(shape: Shape): THREE.BufferGeometry {
  const key = JSON.stringify(shape)
  const cached = edgesCache.get(key)
  if (cached) return cached
  const source = 'box' in shape ? new THREE.BoxGeometry(...shape.box) : geometryFor(shape)
  const edges = new THREE.EdgesGeometry(source, 'box' in shape ? 1 : 40)
  edgesCache.set(key, edges)
  return edges
}

let toonRamp: THREE.DataTexture | null = null
function getToonRamp() {
  if (toonRamp) return toonRamp
  const steps = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255])
  toonRamp = new THREE.DataTexture(steps, 3, 1, THREE.RGBAFormat)
  toonRamp.minFilter = THREE.NearestFilter
  toonRamp.magFilter = THREE.NearestFilter
  toonRamp.needsUpdate = true
  return toonRamp
}

export function useTint(tint: Tint): string {
  const { theme } = useTheme()
  return tint.startsWith('#') ? tint : (theme.palette[tint as keyof Palette] as string)
}

interface SurfaceProps {
  color: string
  map?: THREE.Texture | null
  /** Lit from inside: screens, the lightbar. Ignores the scene's lights. */
  glow?: boolean
  side?: THREE.Side
}

export function Surface({ color, map, glow, side }: SurfaceProps) {
  const { theme } = useTheme()
  if (glow) return <meshBasicMaterial color={map ? '#ffffff' : color} map={map ?? null} toneMapped={false} side={side} />
  if (theme.material === 'toon')
    return <meshToonMaterial color={map ? '#ffffff' : color} map={map ?? null} gradientMap={getToonRamp()} side={side} />
  return <meshStandardMaterial color={map ? '#ffffff' : color} map={map ?? null} roughness={0.92} metalness={0} side={side} />
}

type MeshProps = Omit<ThreeElements['mesh'], 'geometry' | 'material' | 'children'>

export interface PartProps extends MeshProps {
  shape: Shape
  tint: Tint
  map?: THREE.Texture | null
  glow?: boolean
  /** Turn off hairlines and outlines on tiny or busy parts. */
  plain?: boolean
  children?: ReactNode
}

/** One smooth low-poly piece of the room, dressed by the current style. */
export const Part = forwardRef<THREE.Mesh, PartProps>(function Part(
  { shape, tint, map, glow, plain, children, ...props },
  ref,
) {
  const { theme } = useTheme()
  const color = useTint(tint)
  const geometry = useMemo(() => geometryFor(shape), [shape])
  const edges = useMemo(() => (theme.edges && !plain ? edgesFor(shape) : null), [shape, theme.edges, plain])

  const outlineThickness = useMemo(() => {
    if (!theme.outline || plain) return 0
    let size = 1
    if ('box' in shape) size = Math.min(...shape.box)
    else if ('cylinder' in shape) size = Math.min(shape.cylinder[2], shape.cylinder[0] * 2 || shape.cylinder[1] * 2)
    else if ('sphere' in shape) size = shape.sphere[0] * 2
    else if ('ico' in shape) size = shape.ico[0] * 2
    else if ('cone' in shape) size = shape.cone[0] * 2
    else size = shape.torus[1] * 2
    return Math.min(theme.outline.thickness, Math.max(0.003, size * 0.35))
  }, [shape, theme.outline, plain])

  return (
    <mesh ref={ref} geometry={geometry} castShadow={!glow} receiveShadow {...props}>
      <Surface color={color} map={map} glow={glow} />
      {edges && theme.edges && (
        <lineSegments geometry={edges} raycast={() => null}>
          <lineBasicMaterial color={theme.edges.color} transparent opacity={theme.edges.opacity} />
        </lineSegments>
      )}
      {theme.outline && outlineThickness > 0 && (
        <Outlines thickness={outlineThickness} color={theme.outline.color} angle={Math.PI} />
      )}
      {children}
    </mesh>
  )
})
