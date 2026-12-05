import { useGLTF, useTexture } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { useTheme } from '../theme/ThemeContext'
import type { Palette } from '../theme/themes'
import type { Tint } from '../scene/Part'
import { sceneTexture, type TextureKey } from '../scene/textures'

const ROOM = '/bake/room.glb'
/** The Draco decoder, served from public/draco (copied from three). */
const DRACO = '/draco/'
const LIGHTMAP = '/bake/lightmap.webp'

/** The bake stores light divided by this, to fit brighter than white in 8 bits. */
const LIGHT_RANGE = 2

interface Extras {
  tint: Tint
  map?: TextureKey
  glow?: number
  unlit?: number
  shade?: number
}

interface Batch {
  extras: Extras
  geometry: THREE.BufferGeometry
}

function colorOf(tint: Tint, palette: Palette) {
  return tint.startsWith('#') ? tint : (palette[tint as keyof Palette] as string)
}

/**
 * Parts that share a look are merged into one mesh: the room is a few
 * dozen draw calls whatever its number of parts.
 */
function batch(scene: THREE.Object3D): Batch[] {
  scene.updateMatrixWorld(true)
  const groups = new Map<string, { extras: Extras; geometries: THREE.BufferGeometry[] }>()
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    const extras = mesh.userData as Extras
    const key = [extras.tint, extras.map, extras.glow, extras.unlit].join('|')
    const group = groups.get(key) ?? { extras, geometries: [] }
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
    // The shade of each piece rides along as a vertex colour.
    const shade = 1 + (extras.shade ?? 0)
    const count = geometry.attributes.position.count
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(shade), 3))
    group.geometries.push(geometry)
    groups.set(key, group)
  })
  const batches: Batch[] = []
  for (const { extras, geometries } of groups.values()) {
    const merged = geometries.length > 1 ? mergeGeometries(geometries) : geometries[0]
    if (merged) batches.push({ extras, geometry: merged })
    else geometries.forEach((geometry) => batches.push({ extras, geometry }))
  }
  return batches
}

/**
 * The room with its light baked in Blender (scripts/bake.py). The light
 * is a separate map: colours still come from the palette, so the palettes
 * keep working on the baked room.
 */
export function BakedRoom() {
  const { theme } = useTheme()
  const gltf = useGLTF(ROOM, DRACO)
  const lightMap = useTexture(LIGHTMAP, (texture) => {
    texture.flipY = false
    texture.colorSpace = THREE.SRGBColorSpace
    texture.channel = 1
    // No mipmaps: the atlas packs hundreds of small islands, and a blurred
    // level would bleed one island (or the black between them) into its
    // neighbours wherever the floor is seen at a grazing angle.
    texture.generateMipmaps = false
    texture.minFilter = THREE.LinearFilter
  })
  const batches = useMemo(() => batch(gltf.scene), [gltf.scene])

  return (
    <group>
      {batches.map(({ extras, geometry }, i) => {
        const map = extras.map ? sceneTexture(extras.map, theme.palette) : null
        const color = map ? '#ffffff' : colorOf(extras.tint, theme.palette)
        return (
          <mesh key={i} geometry={geometry}>
            {extras.glow || extras.unlit ? (
              <meshBasicMaterial color={color} map={map} vertexColors toneMapped={false} />
            ) : (
              <meshBasicMaterial
                color={color}
                map={map}
                vertexColors
                lightMap={lightMap}
                lightMapIntensity={Math.PI * LIGHT_RANGE}
              />
            )}
          </mesh>
        )
      })}
    </group>
  )
}

useGLTF.preload(ROOM, DRACO)
