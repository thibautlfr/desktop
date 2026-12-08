import * as THREE from 'three'
import { coverUrl, type Album } from '../data/albums'
import { DECKS, deckGraphicUrl, type Deck } from '../data/decks'
import { CASES, GAMES, gameCoverUrl, type Game } from '../data/games'
import { RECORDS } from '../data/records'
import type { Palette } from '../theme/themes'
import { DEPTH, WIDTH } from './dims'
import { floorBoards } from './floor'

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

/**
 * The Gentle Mates Gigantus mat: dark cloth, a faint mirrored ornament,
 * the name across the middle in pink with its long sharp strokes, the
 * crest above it.
 */
export function matTexture(base: string, logo: string) {
  const W = 2048
  const H = 910
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, W, H)
    // Faint bands across the cloth.
    ctx.fillStyle = '#ffffff'
    for (const [y, h] of [
      [150, 26],
      [210, 10],
      [700, 10],
      [740, 26],
    ]) {
      ctx.globalAlpha = 0.035
      ctx.fillRect(0, y, W, h)
    }
    // The ornament, drawn on one half and mirrored.
    ctx.globalAlpha = 0.07
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 14
    ctx.lineCap = 'round'
    for (const flip of [1, -1]) {
      ctx.save()
      ctx.translate(W / 2, H / 2)
      ctx.scale(flip, 1)
      for (const [x0, y0, x1, y1, x2, y2, x3, y3] of [
        [40, -330, 260, -420, 520, -300, 700, -80],
        [40, 330, 260, 420, 560, 320, 760, 90],
        [120, -120, 300, -40, 300, 140, 120, 260],
        [480, -360, 640, -200, 820, -260, 900, -400],
        [420, 380, 640, 220, 840, 300, 930, 420],
        [0, -200, 120, -260, 180, -360, 140, -440],
      ]) {
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3)
        ctx.stroke()
      }
      ctx.restore()
    }
    ctx.globalAlpha = 1
    // The crest above the name.
    ctx.fillStyle = logo
    ctx.beginPath()
    ctx.arc(W / 2, 150, 46, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = base
    ctx.font = 'italic 900 40px "Helvetica Neue", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('M8', W / 2, 152)
    // The name, with the long blade strokes of the logo.
    ctx.fillStyle = logo
    ctx.font = 'italic 700 250px Didot, "Bodoni 72", Georgia, serif'
    const text = 'GENTLE MATES'
    const width = ctx.measureText(text).width
    ctx.save()
    ctx.translate(W / 2, H / 2 + 30)
    ctx.scale((W * 0.76) / width, 1)
    ctx.fillText(text, 0, 0)
    ctx.restore()
    const blade = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      const dx = x1 - x0
      const dy = y1 - y0
      const n = Math.hypot(dx, dy)
      ctx.beginPath()
      ctx.moveTo(x0 - (dy / n) * w, y0 + (dx / n) * w)
      ctx.lineTo(x0 + (dy / n) * w, y0 - (dx / n) * w)
      ctx.lineTo(x1, y1)
      ctx.fill()
    }
    blade(W * 0.24, H * 0.6, W * 0.08, H * 0.82, 16)
    blade(W * 0.48, H * 0.58, W * 0.6, H * 0.9, 18)
    blade(W * 0.52, H * 0.4, W * 0.44, H * 0.2, 12)
    blade(W * 0.8, H * 0.6, W * 0.9, H * 0.86, 16)
    ctx.beginPath()
    ctx.arc(W * 0.9, H * 0.36, 34, 0, Math.PI * 2)
    ctx.fill()
  })
}

/** Mixes two hex colours: t = 0 is a, 1 is b. */
function mix(a: string, b: string, t: number) {
  const ca = new THREE.Color(a)
  return '#' + ca.lerp(new THREE.Color(b), t).getHexString()
}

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
      const x = (b.x - b.width / 2 + WIDTH / 2) * px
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

/** Code shown on the MacBook: this very scene, in VS Code's Dark+ theme. */
const CODE: [string, string][][] = [
  [
    ['k', 'export function '],
    ['f', 'Cat'],
    ['p', '() {'],
  ],
  [
    ['k', '  const '],
    ['v', 'head'],
    ['p', ' = '],
    ['f', 'useRef'],
    ['p', '<'],
    ['t', 'Group'],
    ['p', '>(null)'],
  ],
  [],
  [
    ['f', '  useFrame'],
    ['p', '(({ '],
    ['v', 'clock'],
    ['p', ' }) => {'],
  ],
  [
    ['k', '    const '],
    ['v', 't'],
    ['p', ' = clock.elapsedTime'],
  ],
  [['c', '    // Long looks, quick turns.']],
  [
    ['p', '    head.current.rotation.y = '],
    ['t', 'Math'],
    ['p', '.'],
    ['f', 'sin'],
    ['p', '(t * '],
    ['n', '0.23'],
    ['p', ')'],
  ],
  [['p', '  })']],
  [],
  [
    ['k', '  return '],
    ['p', '('],
  ],
  [
    ['p', '    <'],
    ['t', 'Part'],
    ['v', ' shape'],
    ['p', '={{ sphere: ['],
    ['n', '0.062'],
    ['p', '] }}'],
  ],
  [
    ['v', '      tint'],
    ['p', '='],
    ['s', '"catFur"'],
    ['p', ' />'],
  ],
  [['p', '  )']],
  [['p', '}']],
]

const DARK_PLUS: Record<string, string> = {
  k: '#569cd6',
  f: '#dcdcaa',
  v: '#9cdcfe',
  t: '#4ec9b0',
  s: '#ce9178',
  n: '#b5cea8',
  c: '#6a9955',
  p: '#d4d4d4',
}

export function laptopTexture() {
  return canvasTexture(1024, 640, (ctx) => {
    // Window, title bar, activity bar, explorer.
    ctx.fillStyle = '#1e1e1e'
    ctx.fillRect(0, 0, 1024, 640)
    ctx.fillStyle = '#323233'
    ctx.fillRect(0, 0, 1024, 34)
    ;['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(22 + i * 22, 17, 7, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.fillStyle = '#cccccc'
    ctx.font = '500 15px -apple-system, "Helvetica Neue", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('RightWall.tsx — desktop', 512, 22)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#333333'
    ctx.fillRect(0, 34, 52, 606)
    ctx.fillStyle = '#252526'
    ctx.fillRect(52, 34, 210, 606)
    ctx.font = '14px -apple-system, "Helvetica Neue", Arial, sans-serif'
    const files = [
      'src',
      '  scene',
      '    Chair.tsx',
      '    Desk.tsx',
      '    DeskSetup.tsx',
      '    Part.tsx',
      '    RightWall.tsx',
      '    Room.tsx',
      '  theme',
      '    themes.ts',
      'CLAUDE.md',
      'package.json',
    ]
    files.forEach((name, i) => {
      if (i === 6) {
        ctx.fillStyle = '#37373d'
        ctx.fillRect(52, 62 + i * 26, 210, 26)
      }
      ctx.fillStyle = i === 6 ? '#ffffff' : '#c5c5c5'
      ctx.fillText(name, 66, 80 + i * 26)
    })
    // Tab and code.
    ctx.fillStyle = '#2d2d2d'
    ctx.fillRect(262, 34, 762, 36)
    ctx.fillStyle = '#1e1e1e'
    ctx.fillRect(262, 34, 150, 36)
    ctx.fillStyle = '#ffffff'
    ctx.fillText('RightWall.tsx', 282, 57)
    ctx.font = '17px Menlo, "SF Mono", Consolas, monospace'
    CODE.forEach((tokens, row) => {
      const y = 104 + row * 30
      ctx.fillStyle = '#858585'
      ctx.textAlign = 'right'
      ctx.fillText(String(row + 72), 312, y)
      ctx.textAlign = 'left'
      let x = 334
      tokens.forEach(([kind, text]) => {
        ctx.fillStyle = DARK_PLUS[kind]
        ctx.fillText(text, x, y)
        x += ctx.measureText(text).width
      })
    })
    // Status bar.
    ctx.fillStyle = '#007acc'
    ctx.fillRect(0, 616, 1024, 24)
  })
}

/**
 * A texture that shows a flat colour until the image at `url` has loaded,
 * or if it cannot.
 */
function imageTexture(url: string, placeholder: string, flipY = true) {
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
  return imageTexture('/paintings/krooked.jpg', '#6b5a33')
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
  image.src = gameCoverUrl(game)
  return texture
}

/**
 * The spine of a game box, read from the top down: the console's band,
 * then the cover squeezed to the spine's width and softened, so the
 * spine wears the cover's own colours, and the title over it.
 */
export function gameSpineTexture(game: Game) {
  const { size, band } = CASES[game.console]
  const [height, , thickness] = size
  const H = 1024
  const W = Math.round((H * thickness) / height)
  const bandHeight = Math.round(H * 0.14)
  const draw = (ctx: CanvasRenderingContext2D, cover?: HTMLImageElement) => {
    ctx.fillStyle = game.spine
    ctx.fillRect(0, 0, W, H)
    if (cover) {
      ctx.filter = `blur(${Math.round(W * 0.12)}px)`
      ctx.drawImage(cover, -W * 0.3, bandHeight - 40, W * 1.6, H - bandHeight + 80)
      ctx.filter = 'none'
      ctx.fillStyle = 'rgba(12, 10, 16, 0.3)'
      ctx.fillRect(0, bandHeight, W, H - bandHeight)
    }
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
    fitted(game.title, 700, Math.round(W * 0.46), (H - bandHeight) * 0.88)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'
    ctx.shadowBlur = W * 0.08
    ctx.fillStyle = '#ffffff'
    ctx.fillText(game.title, bandHeight + (H - bandHeight) / 2, 0)
    ctx.restore()
  }
  const texture = canvasTexture(W, H, (ctx) => draw(ctx))
  const image = new Image()
  image.onload = () => {
    draw((texture.image as HTMLCanvasElement).getContext('2d')!, image)
    texture.needsUpdate = true
  }
  image.src = gameCoverUrl(game)
  return texture
}

/** A small seeded random, so pixel textures come out the same every load. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

/** Pixel art: a 16 × 16 grid, kept sharp when magnified. */
function pixelTexture(draw: (put: (x: number, y: number, colour: string) => void) => void) {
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

const DIRT = ['#866043', '#79553a', '#9b7653', '#6b4a2f']
const GRASS = ['#5d9c3a', '#4f8a30', '#6fb24a', '#64a43e']

/** The side of a block of grass and dirt: dirt, grass hanging over its top edge. */
function grassSideTexture() {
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
function grassTopTexture() {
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
function dofusTexture() {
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
function gameboyScreenTexture() {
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
const CARDS: [panel: string, light: string, creature: string, sky: string][] = [
  ['#e9804a', '#f7c9a0', '#f2643a', '#ffd9a8'],
  ['#5d8fd8', '#bcd4f4', '#4fa3e8', '#d9ecff'],
  ['#e6c43c', '#f8eaa0', '#f5d63c', '#fff3c4'],
]

function cardTexture([panel, light, creature, sky]: (typeof CARDS)[number]) {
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
function binderTexture() {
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

/**
 * The face of a record: black vinyl with fine grooves, a smooth run-out
 * round the label and a lead-in at the rim. The label is a separate disc,
 * dressed with the album's cover.
 */
function vinylTexture() {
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

/**
 * Textures by name, so a part can say which one it wears and the baked
 * room, loaded from a file, can dress the same part again.
 */
export type TextureKey =
  | 'floor'
  | 'mat'
  | 'laptop'
  | 'notebook'
  | 'vinyl'
  | `record${number}`
  | `deck${number}`
  | 'painting'
  | `game${number}`
  | 'grassSide'
  | 'grassTop'
  | 'dofus'
  | 'gameboyScreen'
  | 'binder'
  | `pokecard${number}`
  | `spine${number}`
  | `can${number}`

const cache = new Map<string, THREE.Texture>()

export function sceneTexture(key: TextureKey, palette: Palette): THREE.Texture {
  let id: string = key
  let make: () => THREE.Texture
  if (key === 'floor') {
    id = `floor:${palette.floor}:${palette.floorSeam}`
    make = () => floorTexture(palette.floor, palette.floorSeam)
  } else if (key === 'mat') {
    id = `mat:${palette.mat}:${palette.matLogo}`
    make = () => matTexture(palette.mat, palette.matLogo)
  } else if (key === 'laptop') {
    make = laptopTexture
  } else if (key === 'notebook') {
    make = notebookTexture
  } else if (key === 'vinyl') {
    make = vinylTexture
  } else if (key === 'painting') {
    make = paintingTexture
  } else if (key === 'grassSide') {
    make = grassSideTexture
  } else if (key === 'grassTop') {
    make = grassTopTexture
  } else if (key === 'dofus') {
    make = dofusTexture
  } else if (key === 'gameboyScreen') {
    make = gameboyScreenTexture
  } else if (key === 'binder') {
    make = binderTexture
  } else if (key.startsWith('pokecard')) {
    make = () => cardTexture(CARDS[Number(key.slice(8))])
  } else if (key.startsWith('record')) {
    make = () => coverTexture(RECORDS[Number(key.slice(6))])
  } else if (key.startsWith('game')) {
    make = () => gameCoverTexture(GAMES[Number(key.slice(4))])
  } else if (key.startsWith('spine')) {
    make = () => gameSpineTexture(GAMES[Number(key.slice(5))])
  } else if (key.startsWith('deck')) {
    make = () => deckTexture(DECKS[Number(key.slice(4))])
  } else {
    make = () => canTexture(CANS[Number(key.slice(3))])
  }
  let texture = cache.get(id)
  if (!texture) {
    texture = make()
    cache.set(id, texture)
  }
  return texture
}
