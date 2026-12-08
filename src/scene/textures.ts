import * as THREE from 'three'
import { coverUrl, type Album } from '../data/albums'
import { DECKS, type Deck } from '../data/decks'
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
 * An album cover from Deezer. A dark square stands in until the image
 * has loaded, or if it cannot.
 */
export function coverTexture(album: Album) {
  const placeholder = document.createElement('canvas')
  placeholder.width = placeholder.height = 4
  const ctx = placeholder.getContext('2d')!
  ctx.fillStyle = '#1d1b22'
  ctx.fillRect(0, 0, 4, 4)
  const texture = new THREE.Texture<HTMLCanvasElement | HTMLImageElement>(placeholder)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => {
    // The GPU storage was sized for the placeholder: free it so the next
    // upload allocates it at the cover's size.
    texture.dispose()
    texture.image = image
    texture.needsUpdate = true
  }
  image.src = coverUrl(album)
  return texture
}

/**
 * A skate deck's graphic (src/data/decks.ts): the maker's flat render,
 * cropped to the deck, a hair inside its outline so no background shows
 * on the rails. Not flipped: the deck's UVs come from its glTF model.
 */
export function deckTexture(deck: Deck) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 2048
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = deck.tint
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.flipY = false
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => {
    const [x, y, w, h] = deck.crop
    const insetX = w * 0.012
    const insetY = h * 0.003
    ctx.drawImage(
      image,
      (x + insetX) * image.naturalWidth,
      (y + insetY) * image.naturalHeight,
      (w - 2 * insetX) * image.naturalWidth,
      (h - 2 * insetY) * image.naturalHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    )
    texture.needsUpdate = true
  }
  image.src = deck.image
  return texture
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
  } else if (key.startsWith('record')) {
    make = () => coverTexture(RECORDS[Number(key.slice(6))])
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
