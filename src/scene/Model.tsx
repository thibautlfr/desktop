import { useGLTF } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { useTheme } from '../theme/ThemeContext'
import { Surface, useLive, useTint, type BakeInfo, type Tint } from './Part'
import { sceneTexture, type TextureKey } from './textures'

/**
 * An object modelled in Blender (scripts/models/<name>.py), for shapes
 * too curved to build from boxes and spheres. Each material is named
 * after a palette role or a hex colour, and is dressed like a Part. A
 * material named in maps wears that texture instead, on the model's own
 * UVs (a skate deck's graphic).
 */
export function Model({
  name,
  maps,
  ...props
}: { name: string; maps?: Record<string, TextureKey> } & ThreeElements['group']) {
  const { scene } = useGLTF(`/models/${name}.glb`, '/draco/')
  const pieces = useMemo(() => {
    scene.updateMatrixWorld(true)
    const result: { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4; tint: Tint }[] = []
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      const material = mesh.material as THREE.Material
      result.push({ geometry: mesh.geometry, matrix: mesh.matrixWorld.clone(), tint: material.name as Tint })
    })
    return result
  }, [scene])

  return (
    <group {...props}>
      {pieces.map((piece, i) => (
        <ModelPiece key={i} {...piece} map={maps?.[piece.tint]} />
      ))}
    </group>
  )
}

function ModelPiece({
  geometry,
  matrix,
  tint: name,
  map,
}: {
  geometry: THREE.BufferGeometry
  matrix: THREE.Matrix4
  tint: Tint
  map?: TextureKey
}) {
  const { theme } = useTheme()
  const live = useLive()
  // A textured material is white under its texture, whatever its name.
  const tint: Tint = map ? '#ffffff' : name
  const color = useTint(tint)
  const texture = map ? sceneTexture(map, theme.palette) : null
  const bake: BakeInfo = { tint, map, live }
  // Baked: drawn from the bake file, like every part that does not move.
  if (theme.finish === 'baked' && !live) return null
  return (
    <mesh geometry={geometry} matrix={matrix} matrixAutoUpdate={false} castShadow receiveShadow userData={{ bake }}>
      <Surface color={color} map={texture} />
    </mesh>
  )
}
