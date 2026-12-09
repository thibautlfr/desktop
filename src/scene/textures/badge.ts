import { canvasTexture } from './canvas'

/** The Three.js Conf lanyard's lilac, its navy and its purple print. */
const LILAC = ['#bcadf4', '#a896ee'] as const
const NAVY = '#1e1c3c'
const PURPLE = '#6a4ccf'

/**
 * 16 cm of the Three.js Conf lanyard, 2 cm wide, its print running along
 * it: THREE.JS CONF, the little round face, PARIS 2026, the face again.
 * Drawn lengthwise (the canvas is the ribbon standing up), the text read
 * from the bottom up, as on the real one.
 */
export function lanyardTexture() {
  const w = 64
  const h = 512
  return canvasTexture(w, h, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, w, 0)
    gradient.addColorStop(0, LILAC[0])
    gradient.addColorStop(1, LILAC[1])
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)

    const face = (y: number) => {
      ctx.save()
      ctx.translate(w / 2, y)
      ctx.fillStyle = '#c9bdf7'
      ctx.strokeStyle = PURPLE
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(0, 0, 19, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = NAVY
      for (const dx of [-5, 5]) {
        ctx.beginPath()
        ctx.arc(dx, -2, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
    const words = (text: string, y: number, colour: string) => {
      ctx.save()
      ctx.translate(w / 2, y)
      ctx.rotate(-Math.PI / 2)
      ctx.fillStyle = colour
      ctx.font = '800 25px "Helvetica Neue", Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, 0, 1)
      ctx.restore()
    }
    words('THREE.JS CONF', 120, NAVY)
    face(260)
    words('PARIS 2026', 384, PURPLE)
    face(492)
  })
}
