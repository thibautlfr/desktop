import * as THREE from 'three'

/**
 * Small canvas textures, drawn at load: no image files to ship, and each
 * style redraws them in its own palette.
 */
export function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  draw(ctx)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** Mixes two hex colours: t = 0 is a, 1 is b. */
export function mix(a: string, b: string, t: number) {
  const ca = new THREE.Color(a)
  return '#' + ca.lerp(new THREE.Color(b), t).getHexString()
}

/** A small seeded random, so pixel textures come out the same every load. */
export function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

/** Pixel art: a 16 × 16 grid, kept sharp when magnified. */
export function pixelTexture(draw: (put: (x: number, y: number, colour: string) => void) => void) {
  const texture = canvasTexture(16, 16, (ctx) =>
    draw((x, y, colour) => {
      ctx.fillStyle = colour
      ctx.fillRect(x, y, 1, 1)
    }),
  )
  texture.magFilter = THREE.NearestFilter
  texture.minFilter = THREE.NearestFilter
  texture.generateMipmaps = false
  return texture
}
