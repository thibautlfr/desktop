import { CASES, type Game } from '../../data/games'
import { canvasTexture } from './canvas'

/** A colour's relative luminance, as WCAG reckons it. */
function luminance(colour: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(colour.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** White or near black on a colour: whichever stands out more. */
function inkOn(colour: string) {
  const l = luminance(colour)
  const onWhite = 1.05 / (l + 0.05)
  const onBlack = (l + 0.05) / (luminance('#16141a') + 0.05)
  return onWhite >= onBlack ? '#ffffff' : '#16141a'
}

/**
 * The spine of a game box, read from the top down: the console's band,
 * then the title on the spine's own colour, flat and sharp (a blurred
 * cover behind it looked cheap close up).
 */
export function gameSpineTexture(game: Game) {
  const { size, band } = CASES[game.console]
  const [height, , thickness] = size
  const H = 1024
  const W = Math.round((H * thickness) / height)
  const bandHeight = Math.round(H * 0.14)
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = game.spine
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = band[0]
    ctx.fillRect(0, 0, W, bandHeight)
    // Text runs down the spine: turn the canvas a quarter clockwise.
    ctx.save()
    ctx.translate(W / 2, 0)
    ctx.rotate(Math.PI / 2)
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    const fitted = (text: string, weight: number, size: number, room: number) => {
      ctx.font = `${weight} ${size}px "Helvetica Neue", Arial, sans-serif`
      const fit = room / ctx.measureText(text).width
      if (fit < 1) ctx.font = `${weight} ${Math.floor(size * fit)}px "Helvetica Neue", Arial, sans-serif`
    }
    ctx.fillStyle = band[2]
    fitted(band[1], 800, Math.round(W * 0.4), bandHeight * 0.8)
    ctx.fillText(band[1], bandHeight / 2, 0)
    fitted(game.title, 800, Math.round(W * 0.62), (H - bandHeight) * 0.9)
    ctx.fillStyle = inkOn(game.spine)
    ctx.fillText(game.title, bandHeight + (H - bandHeight) / 2, 0)
    ctx.restore()
  })
}
