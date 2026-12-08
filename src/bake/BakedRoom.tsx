import { useGLTF, useTexture } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { useDaylight } from '../light/DaylightContext'
import { glowColor, type Daylight } from '../light/sun'
import { useTheme } from '../theme/ThemeContext'
import type { Palette } from '../theme/themes'
import type { Tint } from '../scene/Part'
import { sceneTexture, type TextureKey } from '../scene/textures'

const ROOM = '/bake/room.glb'
/** The Draco decoder, served from public/draco (copied from three). */
const DRACO = '/draco/'
/** The two light layers of the bake: the sun and sky, and the lamps. */
const SUN_MAP = '/bake/light-sun.webp'
const LAMP_MAP = '/bake/light-lamps.webp'

/** The bake stores light divided by this, to fit brighter than white in 8 bits. */
const LIGHT_RANGE = 2

interface Extras {
  tint: Tint
  map?: TextureKey
  glow?: number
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
    const key = [extras.tint, extras.map, extras.glow].join('|')
    const group = groups.get(key) ?? { extras, geometries: [] }
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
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
 * Shared by every baked material: the hour changes them all at once.
 * The lamp layer rides along the sun's lightMap, on the same UVs.
 */
const layers = {
  lampMap: { value: null as THREE.Texture | null },
  sunTint: { value: new THREE.Color(1, 1, 1) },
  lampWeight: { value: 1 },
}

function setLayers(daylight: Daylight) {
  layers.sunTint.value.copy(daylight.sun)
  layers.lampWeight.value = daylight.lamps
}

/** The basic material, with its lightmap turned into the sum of both layers. */
function addLayers(shader: THREE.WebGLProgramParametersWithUniforms) {
  Object.assign(shader.uniforms, layers)
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <lightmap_pars_fragment>',
      `#include <lightmap_pars_fragment>
uniform sampler2D lampMap;
uniform vec3 sunTint;
uniform float lampWeight;`,
    )
    .replace(
      'vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );',
      `vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		lightMapTexel.rgb = lightMapTexel.rgb * sunTint + texture2D( lampMap, vLightMapUv ).rgb * lampWeight;`,
    )
}

function prepare(texture: THREE.Texture) {
  texture.flipY = false
  texture.colorSpace = THREE.SRGBColorSpace
  texture.channel = 1
  // No mipmaps: the atlas packs hundreds of small islands, and a blurred
  // level would bleed one island (or the black between them) into its
  // neighbours wherever the floor is seen at a grazing angle.
  texture.generateMipmaps = false
  texture.minFilter = THREE.LinearFilter
}

/**
 * The room with its light baked in Blender (scripts/bake.py). The light
 * is separate from the colours, which still come from the palette, so the
 * palettes keep working on the baked room. It comes in two layers, added
 * up with the weights of the hour in La Rochelle (src/light/sun.ts).
 */
export function BakedRoom() {
  const { theme } = useTheme()
  const { daylight } = useDaylight()
  const gltf = useGLTF(ROOM, DRACO)
  const [lightMap, lampMap] = useTexture([SUN_MAP, LAMP_MAP], (textures) => textures.forEach(prepare))
  layers.lampMap.value = lampMap
  setLayers(daylight)
  const batches = useMemo(() => batch(gltf.scene), [gltf.scene])

  return (
    <group>
      {batches.map(({ extras, geometry }, i) => {
        const map = extras.map ? sceneTexture(extras.map, theme.palette) : null
        const base = map ? '#ffffff' : colorOf(extras.tint, theme.palette)
        const color = extras.glow ? glowColor(extras.tint, base, daylight) : base
        return (
          <mesh key={i} geometry={geometry}>
            {extras.glow ? (
              <meshBasicMaterial color={color} map={map} toneMapped={false} />
            ) : (
              <meshBasicMaterial
                color={color}
                map={map}
                lightMap={lightMap}
                lightMapIntensity={Math.PI * LIGHT_RANGE}
                onBeforeCompile={addLayers}
              />
            )}
          </mesh>
        )
      })}
    </group>
  )
}

useGLTF.preload(ROOM, DRACO)
