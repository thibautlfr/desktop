import * as THREE from 'three'

/**
 * Small canvas textures, drawn at load: no image files to ship, and each
 * style redraws them in its own palette.
 */
function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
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

/** The Gentle Mates mat: black, the name in pink across it, a pink edge. */
export function matTexture(base: string, logo: string) {
  return canvasTexture(1024, 456, (ctx) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, 1024, 456)
    ctx.strokeStyle = logo
    ctx.globalAlpha = 0.18
    ctx.lineWidth = 3
    for (let i = 0; i < 9; i++) {
      ctx.beginPath()
      ctx.ellipse(700, 300, 120 + i * 46, 70 + i * 30, -0.3, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = logo
    ctx.font = 'italic 900 112px Georgia, "Times New Roman", serif'
    ctx.textBaseline = 'middle'
    ctx.save()
    ctx.translate(70, 160)
    ctx.rotate(-0.05)
    ctx.fillText('GENTLE', 0, 0)
    ctx.restore()
    ctx.save()
    ctx.translate(520, 330)
    ctx.rotate(-0.05)
    ctx.fillText('MATES', 0, 0)
    ctx.restore()
    ctx.beginPath()
    ctx.arc(960, 300, 26, 0, Math.PI * 2)
    ctx.fill()
  })
}

/** The MacBook shows a dark editor, the way it does on the real desk. */
export function laptopTexture(ground: string, accent: string, line: string) {
  return canvasTexture(512, 330, (ctx) => {
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, 512, 330)
    ctx.fillStyle = line
    ctx.globalAlpha = 0.35
    ctx.fillRect(0, 0, 120, 330)
    ctx.globalAlpha = 1
    ctx.fillStyle = accent
    ctx.fillRect(150, 40, 200, 140)
    ctx.fillStyle = line
    for (let i = 0; i < 9; i++) {
      ctx.globalAlpha = 0.55
      ctx.fillRect(150, 200 + i * 12, 80 + ((i * 53) % 180), 5)
      ctx.fillRect(16, 24 + i * 22, 70 + ((i * 31) % 30), 6)
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = accent
    ctx.fillRect(380, 40, 110, 250)
  })
}

/** A dark photo print, reduced to a few flat shapes. */
export function printTexture([ground, mid, light]: [string, string, string], variant: number) {
  return canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, 256, 256)
    if (variant === 0) {
      // A misty field, a bare tree, a walker.
      ctx.fillStyle = mid
      ctx.fillRect(0, 150, 256, 106)
      ctx.strokeStyle = light
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(50, 256)
      ctx.lineTo(60, 120)
      ctx.lineTo(20, 40)
      ctx.moveTo(60, 120)
      ctx.lineTo(130, 30)
      ctx.moveTo(95, 75)
      ctx.lineTo(200, 50)
      ctx.stroke()
      ctx.fillStyle = light
      ctx.fillRect(170, 150, 10, 38)
    } else if (variant === 1) {
      // An eye in the dark.
      ctx.fillStyle = mid
      ctx.beginPath()
      ctx.ellipse(128, 128, 96, 58, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = light
      ctx.beginPath()
      ctx.arc(128, 128, 40, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = ground
      ctx.beginPath()
      ctx.arc(128, 128, 18, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // A red figure and its halo.
      ctx.strokeStyle = light
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.ellipse(128, 60, 50, 14, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = mid
      ctx.beginPath()
      ctx.arc(128, 120, 38, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(60, 256)
      ctx.quadraticCurveTo(128, 120, 196, 256)
      ctx.fill()
    }
  })
}

/** A can: a band of colour and a darker label, no character drawn. */
export function canTexture(color: string, dark: string) {
  return canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = dark
    ctx.globalAlpha = 0.85
    ctx.beginPath()
    ctx.arc(40, 70, 16, 0, Math.PI * 2)
    ctx.arc(88, 70, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(44, 66, 5, 0, Math.PI * 2)
    ctx.arc(92, 66, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = dark
    ctx.fillRect(0, 0, 128, 10)
    ctx.fillRect(0, 118, 128, 10)
  })
}
