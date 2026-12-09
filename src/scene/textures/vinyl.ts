import { canvasTexture } from './canvas'

/**
 * The face of a record: black vinyl with fine grooves, a smooth run-out
 * round the label and a lead-in at the rim. The label is a separate disc,
 * dressed with the album's cover.
 */
export function vinylTexture() {
  return canvasTexture(512, 512, (ctx) => {
    const c = 256
    ctx.fillStyle = '#141217'
    ctx.fillRect(0, 0, 512, 512)
    for (let r = 92; r < 246; r += 2.2) {
      ctx.strokeStyle = r % 4.4 < 2.2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.25)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(c, c, r, 0, Math.PI * 2)
      ctx.stroke()
    }
    // Gaps between tracks, and the sheen the room's light leaves on it.
    for (const r of [128, 160, 196, 224]) {
      ctx.strokeStyle = 'rgba(0,0,0,0.6)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(c, c, r, 0, Math.PI * 2)
      ctx.stroke()
    }
    const sheen = ctx.createConicGradient(0.6, c, c)
    sheen.addColorStop(0, 'rgba(255,255,255,0)')
    sheen.addColorStop(0.08, 'rgba(255,255,255,0.12)')
    sheen.addColorStop(0.16, 'rgba(255,255,255,0)')
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)')
    sheen.addColorStop(0.58, 'rgba(255,255,255,0.12)')
    sheen.addColorStop(0.66, 'rgba(255,255,255,0)')
    sheen.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = sheen
    ctx.beginPath()
    ctx.arc(c, c, 248, 0, Math.PI * 2)
    ctx.arc(c, c, 92, 0, Math.PI * 2, true)
    ctx.fill()
  })
}
