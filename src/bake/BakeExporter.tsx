import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import type { BakeInfo } from '../scene/Part'

/** The average colour of a canvas texture: what the cloth bounces around. */
function averageColor(texture: THREE.Texture, tint: THREE.Color) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(texture.image as CanvasImageSource, 0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace).multiply(tint)
}

/**
 * Writes the room for Blender (`pnpm bake` opens the page with ?bake=export).
 * Every part becomes its own mesh with its transform applied, so Blender
 * unwraps it at its real size, and carries its bake info as glTF extras.
 */
export function BakeExporter() {
  const scene = useThree((state) => state.scene)

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      scene.updateMatrixWorld(true)
      const room = new THREE.Scene()
      let index = 0
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh
        const bake = mesh.userData.bake as BakeInfo | undefined
        if (!mesh.isMesh || !bake) return
        const source = mesh.material as THREE.MeshStandardMaterial
        const geometry = mesh.geometry.clone()
        for (const name of Object.keys(geometry.attributes)) {
          if (!['position', 'normal', 'uv'].includes(name)) geometry.deleteAttribute(name)
        }
        geometry.applyMatrix4(mesh.matrixWorld)
        const albedo = source.map ? averageColor(source.map, source.color) : source.color.clone()
        const part = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: albedo }))
        part.name = `${bake.tint.replace('#', 'c')}-${index++}`
        part.userData = {
          tint: bake.tint,
          albedo: `#${albedo.getHexString()}`,
          ...(bake.map && { map: bake.map }),
          ...(bake.glow && { glow: 1 }),
          ...(bake.live && { live: 1 }),
          ...(bake.cull && { cull: bake.cull }),
          // Blender reads extras as flat properties: the bulbs travel as JSON.
          ...(bake.lights && {
            lights: JSON.stringify({
              ...bake.lights,
              points: bake.lights.points.map((p) => new THREE.Vector3(...p).applyMatrix4(mesh.matrixWorld).toArray()),
            }),
          }),
        }
        room.add(part)
      })
      const glb = (await new GLTFExporter().parseAsync(room, { binary: true })) as ArrayBuffer
      const response = await fetch('/__bake/scene', { method: 'POST', body: glb })
      document.title = response.ok ? `exported ${index}` : 'export failed'
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [scene])

  return null
}
