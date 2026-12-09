import * as THREE from 'three'
import { coverUrl, type Album } from '../../data/albums'
import { deckGraphicUrl, type Deck } from '../../data/decks'
import { CASES, gameCoverUrl, type Game } from '../../data/games'
import { trackImage } from '../../loader/track'
import { canvasTexture } from './canvas'

/**
 * A texture that shows a flat colour until the image at `url` has loaded,
 * or if it cannot.
 */
export function imageTexture(url: string, placeholder: string, flipY = true) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 4
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = placeholder
  ctx.fillRect(0, 0, 4, 4)
  const texture = new THREE.Texture<HTMLCanvasElement | HTMLImageElement>(canvas)
  texture.flipY = flipY
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  const image = new Image()
  image.onload = () => {
    // The GPU storage was sized for the placeholder: free it so the next
    // upload allocates it at the image's size.
    texture.dispose()
    texture.image = image
    texture.needsUpdate = true
  }
  trackImage(image, url)
  image.src = url
  return texture
}

/** An album cover (public/covers). */
export function coverTexture(album: Album) {
  return imageTexture(coverUrl(album), '#1d1b22')
}

/**
 * A skate deck's graphic (public/decks). Not flipped: the deck's UVs
 * come from its glTF model.
 */
export function deckTexture(deck: Deck) {
  return imageTexture(deckGraphicUrl(deck), deck.tint, false)
}

/** The uncle's canvas, cropped and set straight from a photo (public/paintings). */
export function paintingTexture() {
  return imageTexture('/paintings/krooked.webp', '#6b5a33')
}

/**
 * The front of a game box (public/games), the insert's scan. A PC game
 * sold without a box gets the black PC DVD band over its key art.
 */
export function gameCoverTexture(game: Game) {
  const { plastic, band } = CASES[game.console]
  if (!game.pcBand) return imageTexture(gameCoverUrl(game), plastic)
  const texture = canvasTexture(512, 720, (ctx) => {
    ctx.fillStyle = plastic
    ctx.fillRect(0, 0, 512, 720)
  })
  const image = new Image()
  image.onload = () => {
    const ctx = (texture.image as HTMLCanvasElement).getContext('2d')!
    ctx.drawImage(image, 0, 0, 512, 720)
    ctx.fillStyle = band[0]
    ctx.fillRect(0, 0, 512, 44)
    ctx.fillStyle = band[2]
    ctx.font = '800 30px "Helvetica Neue", Arial, sans-serif'
    ctx.textBaseline = 'middle'
    ctx.fillText(band[1], 18, 23)
    texture.needsUpdate = true
  }
  trackImage(image, gameCoverUrl(game))
  image.src = gameCoverUrl(game)
  return texture
}
