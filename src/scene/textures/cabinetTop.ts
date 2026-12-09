/** The nods on top of the game cabinet: the grass block, the Dofus, the Game Boy, the cards. */
import * as THREE from 'three'
import { canvasTexture, pixelTexture, seeded } from './canvas'

const DIRT = ['#866043', '#79553a', '#9b7653', '#6b4a2f']
const GRASS = ['#5d9c3a', '#4f8a30', '#6fb24a', '#64a43e']

/** The side of a block of grass and dirt: dirt, grass hanging over its top edge. */
export function grassSideTexture() {
  const random = seeded(7)
  return pixelTexture((put) => {
    for (let x = 0; x < 16; x++) {
      const fringe = 3 + Math.floor(random() * 2.4)
      for (let y = 0; y < 16; y++) {
        const palette = y < fringe ? GRASS : DIRT
        put(x, y, palette[Math.floor(random() * palette.length)])
      }
    }
  })
}

/** The top of the block: grass. */
export function grassTopTexture() {
  const random = seeded(11)
  return pixelTexture((put) => {
    for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) put(x, y, GRASS[Math.floor(random() * GRASS.length)])
  })
}

/**
 * The Emerald Dofus, after its official art (refs/models/dofus): a lime
 * green egg, glossy, a fat yellow S-shaped dragon curled on its front,
 * flecks of light. Drawn round the egg: across, the way round (u, the
 * front at 0.75, facing the room); down, from its top.
 */
export function dofusTexture() {
  const W = 1024
  const H = 512
  // A point of the front, in the picture's terms (x from -1 to 1 across
  // the egg seen face on, y from 0 at its top to 1), on the canvas.
  const at = (x: number, y: number): [number, number] => [
    W * (0.75 + Math.asin(Math.max(-1, Math.min(1, x))) / (2 * Math.PI)),
    H * y,
  ]
  const random = seeded(5)
  return canvasTexture(W, H, (ctx) => {
    const body = ctx.createLinearGradient(0, 0, 0, H)
    body.addColorStop(0, '#cdeb3c')
    body.addColorStop(0.45, '#a2d424')
    body.addColorStop(1, '#6fae16')
    ctx.fillStyle = body
    ctx.fillRect(0, 0, W, H)
    // Deeper green inside the glass, round the dragon.
    const depth = ctx.createRadialGradient(...at(0.05, 0.55), 20, ...at(0.05, 0.55), 220)
    depth.addColorStop(0, 'rgba(78, 140, 18, 0.55)')
    depth.addColorStop(1, 'rgba(78, 140, 18, 0)')
    ctx.fillStyle = depth
    ctx.fillRect(0, 0, W, H)
    // The dragon: its head up on the right, its body an S, its tail curled in.
    const path: [number, number][] = [
      [0.42, 0.22],
      [0.2, 0.12],
      [-0.18, 0.15],
      [-0.42, 0.32],
      [-0.25, 0.48],
      [0.2, 0.54],
      [0.44, 0.68],
      [0.28, 0.86],
      [-0.12, 0.88],
      [-0.32, 0.76],
      [-0.16, 0.66],
      [0.02, 0.72],
    ]
    const spline = new THREE.SplineCurve(path.map(([x, y]) => new THREE.Vector2(x, y)))
    const points = spline.getSpacedPoints(160)
    const stroke = (colour: string, scale: number, dx = 0, dy = 0) => {
      ctx.strokeStyle = colour
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      for (let i = 1; i < points.length; i++) {
        const t = i / points.length
        ctx.lineWidth = (100 - 66 * t) * scale
        ctx.beginPath()
        ctx.moveTo(...at(points[i - 1].x + dx, points[i - 1].y + dy))
        ctx.lineTo(...at(points[i].x + dx, points[i].y + dy))
        ctx.stroke()
      }
    }
    stroke('rgba(52, 96, 10, 0.75)', 1.15, 0.03, 0.02)
    stroke('#dbe83a', 1)
    stroke('#f3f78c', 0.45, -0.02, -0.006)
    // Its head: a round knob at the top of the S.
    ctx.fillStyle = '#dbe83a'
    ctx.beginPath()
    ctx.arc(...at(0.42, 0.22), 58, 0, Math.PI * 2)
    ctx.fill()
    // Flecks of light round the dragon.
    ctx.fillStyle = 'rgba(244, 250, 150, 0.9)'
    for (let i = 0; i < 30; i++) {
      ctx.beginPath()
      ctx.arc(...at(random() * 1.6 - 0.8, 0.1 + random() * 0.8), 2 + random() * 5, 0, Math.PI * 2)
      ctx.fill()
    }
    // The glint on its glass, high on the left.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)'
    ctx.beginPath()
    ctx.ellipse(...at(-0.55, 0.2), 16, 34, 0.5, 0, Math.PI * 2)
    ctx.fill()
  })
}

/**
 * The Game Boy's screen, 40 × 36 pixels in its four greens: a pixel
 * landscape of our own (hills, a cloud, bricks, a little hero), no game's.
 */
export function gameboyScreenTexture() {
  const [light, pale, mid, dark] = ['#9bbc0f', '#8bac0f', '#306230', '#0f380f']
  const W = 40
  const H = 36
  const texture = canvasTexture(W, H, (ctx) => {
    const put = (x: number, y: number, w: number, h: number, colour: string) => {
      ctx.fillStyle = colour
      ctx.fillRect(x, y, w, h)
    }
    put(0, 0, W, H, light)
    // A cloud, two hills, the ground in bricks.
    put(26, 5, 8, 2, pale)
    put(28, 4, 4, 1, pale)
    for (let i = 0; i < 9; i++) put(2 + i, 27 - Math.min(i, 8 - i), 1, Math.min(i, 8 - i) + 1, pale)
    for (let i = 0; i < 13; i++) put(20 + i, 27 - Math.min(i, 12 - i), 1, Math.min(i, 12 - i) + 1, pale)
    put(0, 28, W, 8, mid)
    for (let y = 28; y < H; y += 4) for (let x = (y / 2) % 4; x < W; x += 4) put(x, y, 1, 4, dark)
    put(0, 28, W, 1, dark)
    // Floating blocks and a coin.
    put(22, 15, 4, 4, mid)
    put(26, 15, 4, 4, dark)
    put(30, 15, 4, 4, mid)
    put(27, 10, 2, 3, mid)
    // The hero, eight pixels tall.
    put(9, 20, 4, 3, dark)
    put(10, 21, 1, 1, light)
    put(9, 23, 4, 3, mid)
    put(9, 26, 1, 2, dark)
    put(12, 26, 1, 2, dark)
    // The score along the top.
    for (let i = 0; i < 6; i++) put(2 + i * 3, 1, 2, 3, mid)
  })
  texture.magFilter = THREE.NearestFilter
  texture.minFilter = THREE.NearestFilter
  texture.generateMipmaps = false
  return texture
}

/**
 * Three trading cards, evoked: the yellow border, the panel in the
 * type's colour, a picture window with a round creature of our own, lines
 * for the name and the attacks. No real card, no real Pokémon.
 */
export const CARDS: [panel: string, light: string, creature: string, sky: string][] = [
  ['#e9804a', '#f7c9a0', '#f2643a', '#ffd9a8'],
  ['#5d8fd8', '#bcd4f4', '#4fa3e8', '#d9ecff'],
  ['#e6c43c', '#f8eaa0', '#f5d63c', '#fff3c4'],
]

export function cardTexture([panel, light, creature, sky]: (typeof CARDS)[number]) {
  const W = 252
  const H = 352
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = '#f2cf3a'
    ctx.beginPath()
    ctx.roundRect(0, 0, W, H, 14)
    ctx.fill()
    const inner = ctx.createLinearGradient(0, 0, W, H)
    inner.addColorStop(0, light)
    inner.addColorStop(1, panel)
    ctx.fillStyle = inner
    ctx.beginPath()
    ctx.roundRect(12, 12, W - 24, H - 24, 6)
    ctx.fill()
    // The name and the HP.
    ctx.fillStyle = 'rgba(30, 30, 30, 0.8)'
    ctx.fillRect(26, 26, 96, 12)
    ctx.fillRect(178, 26, 30, 12)
    ctx.fillStyle = panel
    ctx.beginPath()
    ctx.arc(220, 32, 9, 0, Math.PI * 2)
    ctx.fill()
    // The picture, framed in silver: sky, ground, the creature.
    ctx.fillStyle = '#c9c9cc'
    ctx.fillRect(22, 46, W - 44, 140)
    const picture = ctx.createLinearGradient(0, 50, 0, 182)
    picture.addColorStop(0, sky)
    picture.addColorStop(1, light)
    ctx.fillStyle = picture
    ctx.fillRect(27, 51, W - 54, 130)
    ctx.fillStyle = panel
    ctx.globalAlpha = 0.45
    ctx.beginPath()
    ctx.ellipse(W / 2, 176, 90, 16, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = creature
    ctx.beginPath()
    ctx.ellipse(W / 2, 130, 36, 40, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(W / 2 - 30, 108)
    ctx.lineTo(W / 2 - 22, 72)
    ctx.lineTo(W / 2 - 8, 96)
    ctx.moveTo(W / 2 + 30, 108)
    ctx.lineTo(W / 2 + 22, 72)
    ctx.lineTo(W / 2 + 8, 96)
    ctx.fill()
    ctx.fillStyle = '#1e1e1e'
    for (const x of [-13, 13]) {
      ctx.beginPath()
      ctx.arc(W / 2 + x, 122, 4.5, 0, Math.PI * 2)
      ctx.fill()
    }
    // Two attacks, their energy dots and lines of text.
    for (const y of [214, 268]) {
      ctx.fillStyle = panel
      ctx.beginPath()
      ctx.arc(38, y, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(30, 30, 30, 0.75)'
      ctx.fillRect(56, y - 6, 100, 11)
      ctx.fillRect(196, y - 6, 28, 11)
      ctx.fillStyle = 'rgba(30, 30, 30, 0.3)'
      ctx.fillRect(30, y + 14, 190, 5)
      ctx.fillRect(30, y + 24, 150, 5)
    }
    ctx.fillStyle = 'rgba(30, 30, 30, 0.35)'
    ctx.fillRect(26, 318, 200, 4)
  })
}

/**
 * The binder's cover, its top up: navy, stitched round, a big ball across
 * it (red over white, the black band and the button).
 */
export function binderTexture() {
  const W = 330
  const H = 430
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = '#1f2c5c'
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    ctx.setLineDash([8, 6])
    ctx.lineWidth = 3
    ctx.strokeRect(14, 14, W - 28, H - 28)
    ctx.setLineDash([])
    const [x, y, r] = [W / 2, H * 0.52, 112]
    ctx.fillStyle = '#f4f2ee'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#e3350d'
    ctx.beginPath()
    ctx.arc(x, y, r, Math.PI, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#16161a'
    ctx.fillRect(x - r, y - 9, r * 2, 18)
    ctx.beginPath()
    ctx.arc(x, y, 34, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f4f2ee'
    ctx.beginPath()
    ctx.arc(x, y, 21, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = 6
    ctx.strokeStyle = '#16161a'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.stroke()
  })
}
