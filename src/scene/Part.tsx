import { Outlines } from '@react-three/drei'
import { createContext, forwardRef, useContext, useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { useTheme } from '../theme/ThemeContext'
import type { Palette } from '../theme/themes'
import { roundedBox } from './roundedBox'
import { sceneTexture, type TextureKey } from './textures'

type Vec3 = [number, number, number]

export type Shape =
  | { box: Vec3; radius?: number }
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

/** A palette role, or a raw colour for the few one-off cases. */
export type Tint = keyof Omit<Palette, 'cans' | 'cars' | 'prints'> | `#${string}`

const geometryCache = new Map<string, THREE.BufferGeometry>()

function geometryFor(shape: Shape): THREE.BufferGeometry {
  const key = JSON.stringify(shape)
  const cached = geometryCache.get(key)
  if (cached) return cached
  let geometry: THREE.BufferGeometry
  if ('box' in shape) {
    const [w, h, d] = shape.box
    const r = Math.min(shape.radius ?? 0.012, w / 2.01, h / 2.01, d / 2.01)
    const segments = r < 0.004 ? 2 : r < 0.02 ? 3 : 4
    geometry = r > 0.0005 ? roundedBox(w, h, d, r, segments) : new THREE.BoxGeometry(w, h, d)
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
  } else if ('plane' in shape) {
    geometry = new THREE.PlaneGeometry(...shape.plane)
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

/**
 * Parts inside <Live> move: they stay drawn live when the rest of the
 * room comes from the bake, and only cast shadows into it.
 */
const LiveContext = createContext(false)

export function Live({ children }: { children: ReactNode }) {
  return <LiveContext.Provider value>{children}</LiveContext.Provider>
}

/** What the bake needs to know about a part, kept on its mesh. */
export interface BakeInfo {
  tint: Tint
  map?: TextureKey
  glow?: boolean
  live?: boolean
  /** No lightmap: the part keeps its flat colour (the floor's dark seams). */
  unlit?: boolean
  /** Faces to drop because something always covers them. */
  cull?: 'up'
  /** Brightness offset of this one piece: the floor's boards vary. */
  shade?: number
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
  if (glow)
    return <meshBasicMaterial color={map ? '#ffffff' : color} map={map ?? null} toneMapped={false} side={side} />
  if (theme.finish === 'toon')
    return (
      <meshToonMaterial color={map ? '#ffffff' : color} map={map ?? null} gradientMap={getToonRamp()} side={side} />
    )
  return (
    <meshStandardMaterial
      color={map ? '#ffffff' : color}
      map={map ?? null}
      roughness={0.78}
      metalness={0}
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
  unlit?: boolean
  cull?: 'up'
  shade?: number
  /** No cartoon outline: tiny or busy parts. */
  plain?: boolean
  children?: ReactNode
}

/** One smooth low-poly piece of the room, dressed by the current style. */
export const Part = forwardRef<THREE.Mesh, PartProps>(function Part(
  { shape, tint, map, glow, unlit, cull, shade, plain, children, ...props },
  ref,
) {
  const { theme } = useTheme()
  const live = useContext(LiveContext)
  const tinted = useTint(tint)
  const color = useMemo(
    () => (shade ? `#${new THREE.Color(tinted).multiplyScalar(1 + shade).getHexString()}` : tinted),
    [tinted, shade],
  )
  const geometry = useMemo(() => geometryFor(shape), [shape])
  const texture = map ? sceneTexture(map, theme.palette) : null
  const bake: BakeInfo = { tint, map, glow, live, unlit, cull, shade }

  const outlineThickness = useMemo(() => {
    if (!theme.outline || plain) return 0
    let size = 1
    if ('box' in shape) size = Math.min(...shape.box)
    else if ('cylinder' in shape) size = Math.min(shape.cylinder[2], shape.cylinder[0] * 2 || shape.cylinder[1] * 2)
    else if ('sphere' in shape) size = shape.sphere[0] * 2
    else if ('dome' in shape) size = shape.dome[0]
    else if ('ico' in shape) size = shape.ico[0] * 2
    else if ('cone' in shape) size = shape.cone[0] * 2
    else if ('torus' in shape) size = shape.torus[1] * 2
    else return 0
    return Math.min(theme.outline.thickness, Math.max(0.003, size * 0.35))
  }, [shape, theme.outline, plain])

  // Baked: the room is drawn from the bake file, only what moves stays.
  if (theme.finish === 'baked' && !live) return null

  return (
    <mesh ref={ref} geometry={geometry} castShadow={!glow} receiveShadow userData={{ bake }} {...props}>
      <Surface color={color} map={texture} glow={glow} />
      {theme.outline && outlineThickness > 0 && (
        <Outlines thickness={outlineThickness} color={theme.outline.color} angle={Math.PI} />
      )}
      {children}
    </mesh>
  )
})
