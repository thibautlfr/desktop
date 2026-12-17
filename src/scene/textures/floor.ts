import { DEPTH, LEFT, WIDTH } from '../dims'
import { floorBoards } from '../floor'
import { canvasTexture, mix } from './canvas'

/**
 * The oak floor, drawn flat: one surface for the light to bake on in one
 * piece, the boards, their shades and the seams between them painted here.
 */
export function floorTexture(oak: string, seam: string) {
  const width = 2048
  const height = Math.round((width * DEPTH) / WIDTH)
  const px = width / WIDTH
  return canvasTexture(width, height, (ctx) => {
    ctx.fillStyle = seam
    ctx.fillRect(0, 0, width, height)
    const gap = 3
    for (const b of floorBoards()) {
      const x = (b.x - b.width / 2 - LEFT) * px
      // Canvas rows run from the front of the room (z = DEPTH / 2) down to
      // the desk wall, as the texture is flipped onto the face.
      const y = (DEPTH / 2 - (b.z + b.length / 2)) * px
      const w = b.width * px
      const h = b.length * px
      const shade = (b.shade - 0.5) * 0.14
      const tone = shade > 0 ? mix(oak, '#ffffff', shade) : mix(oak, '#000000', -shade)
      ctx.fillStyle = tone
      ctx.fillRect(x + gap / 2, y + gap / 2, w - gap, h - gap)
      // A few long, faint grain lines along the board.
      ctx.save()
      ctx.beginPath()
      ctx.rect(x + gap / 2, y + gap / 2, w - gap, h - gap)
      ctx.clip()
      ctx.strokeStyle = seam
      ctx.lineWidth = 1.5
      let g = b.grain
      for (let i = 0; i < 4; i++) {
        g = (g * 9301 + 0.4927) % 1
        const gx = x + gap + g * (w - gap * 2)
        ctx.globalAlpha = 0.08 + g * 0.06
        ctx.beginPath()
        ctx.moveTo(gx, y)
        ctx.bezierCurveTo(gx + 6, y + h * 0.3, gx - 6, y + h * 0.7, gx + 2, y + h)
        ctx.stroke()
      }
      ctx.restore()
    }
  })
}
