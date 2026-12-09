/** For the objects set aside for now (src/scene/SetAside.tsx). */
import { canvasTexture } from './canvas'

/**
 * The eight QDOL cans, bottom row then top row: the can's colour, its
 * big dots, and the colour of the Pokémon printed on it (drawn here as a
 * plain round figure, not the character).
 */
export const CANS: [can: string, dots: string, figure: string][] = [
  ['#2f8fdf', '#62b4f0', '#f7c548'],
  ['#5fc9c2', '#3e8c78', '#58b48f'],
  ['#f25b57', '#f7817b', '#ffd84a'],
  ['#f4a6b8', '#f8c4d0', '#ffd5df'],
  ['#9fd4be', '#c2e5d6', '#7cc4ea'],
  ['#f47b2c', '#e5452f', '#f9a54c'],
  ['#97c96c', '#2f7d4a', '#ffd84a'],
  ['#9fd4be', '#c2e5d6', '#7cc4ea'],
]

export function canTexture([can, dots, figure]: [string, string, string]) {
  return canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = can
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = dots
    for (const [x, y, r] of [
      [30, 70, 34],
      [70, 210, 26],
      [190, 60, 22],
      [220, 190, 36],
      [250, 110, 16],
    ]) {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    // Silver rims and the brand.
    ctx.fillStyle = '#d4d6da'
    ctx.fillRect(0, 0, 256, 12)
    ctx.fillRect(0, 244, 256, 12)
    ctx.fillStyle = '#ffffff'
    ctx.font = '800 22px "Helvetica Neue", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('QDOL', 128, 42)
    // The figure: a round character, outlined in white.
    ctx.lineWidth = 6
    ctx.strokeStyle = '#ffffff'
    ctx.fillStyle = figure
    ctx.beginPath()
    ctx.ellipse(128, 150, 54, 62, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#1d1b22'
    ctx.beginPath()
    ctx.ellipse(110, 140, 7, 10, 0, 0, Math.PI * 2)
    ctx.ellipse(146, 140, 7, 10, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(112, 136, 3, 0, Math.PI * 2)
    ctx.arc(148, 136, 3, 0, Math.PI * 2)
    ctx.fill()
  })
}

/** Thibaut's work notebook: a lilac cover with a soft pale blob on it. */
export function notebookTexture() {
  return canvasTexture(256, 360, (ctx) => {
    ctx.fillStyle = '#b9b1e6'
    ctx.fillRect(0, 0, 256, 360)
    ctx.fillStyle = '#d2ccf3'
    for (let i = 0; i < 14; i++) {
      ctx.beginPath()
      ctx.arc((i * 71) % 256, (i * 113) % 360, 12 + (i % 3) * 5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#c8a6ea'
    ctx.strokeStyle = '#efeaff'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(70, 230)
    ctx.bezierCurveTo(40, 160, 90, 110, 128, 130)
    ctx.bezierCurveTo(170, 100, 220, 160, 190, 230)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#3a2f4f'
    ctx.beginPath()
    ctx.arc(112, 180, 4, 0, Math.PI * 2)
    ctx.arc(146, 180, 4, 0, Math.PI * 2)
    ctx.fill()
    // Spiral binding along the left edge.
    ctx.fillStyle = '#f4f2fa'
    for (let y = 14; y < 360; y += 18) ctx.fillRect(4, y, 12, 6)
  })
}
