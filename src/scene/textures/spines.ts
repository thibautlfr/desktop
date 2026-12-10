import { BOOK_SIZE, type Book } from '../../data/books'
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

const GOLD = '#d9ad4e'
const SANS = '"Helvetica Neue", Arial, sans-serif'

/**
 * The spine of a Hunger Games hardcover, read from the top down, as the
 * five-book set has them: COLLINS at the top, the title in silver down the
 * jacket's colour over a gold ornament (an arrow; the snake of the Ballad,
 * the sun's rays of Sunrise on the Reaping), SCHOLASTIC PRESS at the foot.
 */
export function bookSpineTexture(book: Book) {
  const H = 1024
  const W = Math.round((H * book.thickness) / BOOK_SIZE.height)
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = book.colour
    ctx.fillRect(0, 0, W, H)
    // A little shade at both hinges, where the jacket turns.
    const hinge = ctx.createLinearGradient(0, 0, W, 0)
    hinge.addColorStop(0, 'rgba(0,0,0,0.28)')
    hinge.addColorStop(0.12, 'rgba(0,0,0,0)')
    hinge.addColorStop(0.88, 'rgba(0,0,0,0)')
    hinge.addColorStop(1, 'rgba(0,0,0,0.28)')
    ctx.fillStyle = hinge
    ctx.fillRect(0, 0, W, H)

    ctx.fillStyle = GOLD
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `800 ${Math.round(W * 0.2)}px ${SANS}`
    ctx.fillText('COLLINS', W / 2, H * 0.045)
    ctx.font = `800 ${Math.round(W * 0.13)}px ${SANS}`
    ctx.fillText('SCHOLASTIC', W / 2, H * 0.9)
    ctx.fillText('PRESS', W / 2, H * 0.918)
    ctx.fillStyle = '#f2efe8'
    ctx.fillRect(W * 0.4, H * 0.94, W * 0.2, W * 0.2)

    // Down the spine: turn the canvas a quarter clockwise, x along it, y across.
    ctx.save()
    ctx.translate(W / 2, 0)
    ctx.rotate(Math.PI / 2)
    const from = H * 0.085
    const to = H * 0.865
    ctx.strokeStyle = GOLD
    ctx.fillStyle = GOLD
    ctx.lineCap = 'round'
    if (book.ornament === 'arrow') {
      ctx.lineWidth = W * 0.035
      ctx.beginPath()
      ctx.moveTo(from + W * 0.2, 0)
      ctx.lineTo(to, 0)
      ctx.stroke()
      // The head, pointing up the spine.
      ctx.beginPath()
      ctx.moveTo(from, 0)
      ctx.lineTo(from + W * 0.36, -W * 0.13)
      ctx.lineTo(from + W * 0.28, 0)
      ctx.lineTo(from + W * 0.36, W * 0.13)
      ctx.closePath()
      ctx.fill()
      // The fletching: three chevrons.
      ctx.lineWidth = W * 0.04
      for (let i = 0; i < 3; i++) {
        const at = to - W * 0.5 + i * W * 0.17
        ctx.beginPath()
        ctx.moveTo(at, -W * 0.14)
        ctx.lineTo(at + W * 0.14, 0)
        ctx.lineTo(at, W * 0.14)
        ctx.stroke()
      }
    } else if (book.ornament === 'snake') {
      ctx.lineWidth = W * 0.06
      ctx.beginPath()
      for (let x = from + W * 0.1; x <= to; x += 4) {
        const y = Math.sin(((x - from) / (to - from)) * Math.PI * 5) * W * 0.3
        if (x === from + W * 0.1) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(from + W * 0.06, 0, W * 0.1, W * 0.065, 0, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // Sun rays from both edges, long and short in turn.
      const step = W * 0.24
      for (const edge of [-1, 1]) {
        ctx.beginPath()
        for (let x = from, i = 0; x < to; x += step, i++) {
          const reach = (i % 2 ? 0.16 : 0.32) * W
          ctx.moveTo(x, (edge * W) / 2)
          ctx.lineTo(x + step / 2, edge * (W / 2 - reach))
          ctx.lineTo(x + step, (edge * W) / 2)
        }
        ctx.fill()
      }
    }

    // The title, in silver, condensed to fit rather than shrunk.
    const [small, big] = book.spineTitle
    const room = H * 0.62
    const centre = H * 0.47
    const silver = ctx.createLinearGradient(0, -W * 0.3, 0, W * 0.3)
    silver.addColorStop(0, '#fbfaf7')
    silver.addColorStop(0.55, '#d7d8dc')
    silver.addColorStop(1, '#9fa3ab')
    const line = (text: string, size: number, y: number) => {
      ctx.font = `800 ${Math.round(size)}px ${SANS}`
      const fit = Math.min(1, room / ctx.measureText(text).width)
      ctx.save()
      ctx.translate(centre, y)
      ctx.scale(fit, 1)
      ctx.lineJoin = 'round'
      ctx.lineWidth = W * 0.05
      ctx.strokeStyle = 'rgba(10, 8, 14, 0.55)'
      ctx.strokeText(text, 0, 0)
      ctx.fillStyle = silver
      ctx.fillText(text, 0, 0)
      ctx.restore()
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (small) {
      line(small, W * 0.22, -W * 0.25)
      line(big, W * 0.4, W * 0.1)
    } else {
      line(big, W * 0.56, W * 0.02)
    }
    ctx.restore()
  })
}
