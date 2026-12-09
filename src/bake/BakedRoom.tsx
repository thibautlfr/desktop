import { useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { glowColor, type LightMix } from '../light/light'
import { useLight } from '../light/LightContext'
import { useTheme } from '../theme/ThemeContext'
import type { Palette } from '../theme/themes'
import type { Tint } from '../scene/Part'
import { sceneTexture, type TextureKey } from '../scene/textures'

const ROOM = '/bake/room.glb'
/** The Draco decoder, served from public/draco (copied from three). */
const DRACO = '/draco/'
/**
 * The light layers of the bake (scripts/bake.py). index.html preloads
 * them, the room and the Draco decoder: keep its list in step.
 */
const MAPS = ['sun', 'desk', 'lightbar', 'lamp'].map((layer) => `/bake/light-${layer}.webp`)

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
 * Shared by every baked material, so one switch changes them all. The
 * sun layer is the material's lightMap; the other layers ride along on
 * the same UVs.
 */
const layers = {
  deskMap: { value: null as THREE.Texture | null },
  lightbarMap: { value: null as THREE.Texture | null },
  lampMap: { value: null as THREE.Texture | null },
  sunTint: { value: new THREE.Color(1, 1, 1) },
  /** desk, lightbar, lamp. */
  weights: { value: new THREE.Vector3(1, 1, 1) },
}

/** The basic material, with its lightmap turned into the sum of the layers. */
function addLayers(shader: THREE.WebGLProgramParametersWithUniforms) {
  Object.assign(shader.uniforms, layers)
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <lightmap_pars_fragment>',
      `#include <lightmap_pars_fragment>
uniform sampler2D deskMap;
uniform sampler2D lightbarMap;
uniform sampler2D lampMap;
uniform vec3 sunTint;
uniform vec3 weights;`,
    )
    .replace(
      'vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );',
      `vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		lightMapTexel.rgb = lightMapTexel.rgb * sunTint
			+ texture2D( deskMap, vLightMapUv ).rgb * weights.x
			+ texture2D( lightbarMap, vLightMapUv ).rgb * weights.y
			+ texture2D( lampMap, vLightMapUv ).rgb * weights.z;`,
    )
}

/** A switch fades in this long: a lamp turning on, the night falling. */
const FADE = 0.35

/** Eases the shared uniforms toward the mix every frame. */
function useLayerFade(mix: LightMix) {
  const target = useRef({ sun: new THREE.Color(), weights: new THREE.Vector3() })
  target.current.sun.copy(mix.sun)
  target.current.weights.set(mix.desk, mix.lightbar, mix.lamp)
  const started = useRef(false)
  useFrame((_, delta) => {
    const t = started.current ? 1 - Math.exp(-delta / (FADE / 3)) : 1
    started.current = true
    layers.sunTint.value.lerp(target.current.sun, t)
    layers.weights.value.lerp(target.current.weights, t)
  })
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
 * palettes keep working on the baked room. It comes in layers, added up
 * for day or night and the lamps switched on (src/light/light.ts).
 */
export function BakedRoom() {
  const { theme } = useTheme()
  const { mix } = useLight()
  const gltf = useGLTF(ROOM, DRACO)
  const [lightMap, deskMap, lightbarMap, lampMap] = useTexture(MAPS, (textures) => textures.forEach(prepare))
  layers.deskMap.value = deskMap
  layers.lightbarMap.value = lightbarMap
  layers.lampMap.value = lampMap
  useLayerFade(mix)
  const batches = useMemo(() => batch(gltf.scene), [gltf.scene])

  return (
    <group>
      {batches.map(({ extras, geometry }, i) => {
        const map = extras.map ? sceneTexture(extras.map, theme.palette) : null
        const base = map ? '#ffffff' : colorOf(extras.tint, theme.palette)
        const color = extras.glow ? glowColor(extras.tint, base, mix) : base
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
