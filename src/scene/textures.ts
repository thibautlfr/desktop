import * as THREE from 'three'
import { coverUrl, WALL_COVERS, type Album } from '../data/albums'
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
/**
 * The stickers on the tower's bottom band, as they sit on it
 * (refs/piece/07-tour.jpg), from the Three.js conference in Paris
 * (refs/piece/19-stickers-threejs-conf.webp): evoked, not copied. The
 * agency's "hv", "Born to code" with its pink face, a small black shield,
 * the disco ball wearing sunglasses. The band's own colour is the ground.
 */
export function stickersTexture(band: string) {
  const W = 1728
  const H = 800
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = band
    ctx.fillRect(0, 0, W, H)
    const heavy = (size: number) => `900 ${size}px "Arial Black", "Helvetica Neue", Impact, sans-serif`
    const shadow = () => {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'
      ctx.shadowBlur = 10
      ctx.shadowOffsetY = 4
    }
    const plain = () => {
      ctx.shadowColor = 'transparent'
    }
    const rounded = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath()
      ctx.roundRect(x, y, w, h, r)
    }

    // "hv": thick lowercase letters, a wide white border cut round them.
    ctx.save()
    ctx.font = heavy(250)
    ctx.textBaseline = 'alphabetic'
    ctx.lineJoin = 'round'
    shadow()
    ctx.strokeStyle = '#f6f4ef'
    ctx.lineWidth = 64
    ctx.strokeText('hv', 120, 330)
    plain()
    ctx.fillStyle = '#f6f4ef'
    ctx.fillText('hv', 120, 330)
    ctx.strokeStyle = '#1a1820'
    ctx.lineWidth = 22
    ctx.strokeText('hv', 120, 330)
    ctx.fillStyle = '#e9e6ef'
    ctx.fillText('hv', 120, 330)
    ctx.restore()

    // "Born to code": a pale pink label, a round pink face over its left end.
    ctx.save()
    shadow()
    ctx.fillStyle = '#ffffff'
    rounded(84, 470, 560, 180, 40)
    ctx.fill()
    plain()
    ctx.fillStyle = '#ffc9e4'
    rounded(98, 484, 532, 152, 30)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(190, 560, 104, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ff5fae'
    ctx.beginPath()
    ctx.arc(190, 560, 88, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#7a0f4c'
    for (const dx of [-24, 24]) {
      ctx.beginPath()
      ctx.arc(190 + dx, 566, 9, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#c4127e'
    ctx.font = heavy(64)
    ctx.textBaseline = 'middle'
    ctx.fillText('BORN', 300, 524)
    ctx.fillText('TO CODE', 300, 596)
    ctx.restore()

    // A small black shield with a white edge.
    ctx.save()
    const shield = () => {
      ctx.beginPath()
      ctx.moveTo(640, 330)
      ctx.lineTo(800, 330)
      ctx.lineTo(800, 430)
      ctx.quadraticCurveTo(800, 500, 720, 540)
      ctx.quadraticCurveTo(640, 500, 640, 430)
      ctx.closePath()
    }
    shadow()
    shield()
    ctx.lineWidth = 26
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#f6f4ef'
    ctx.stroke()
    plain()
    ctx.fillStyle = '#121116'
    ctx.fill()
    ctx.strokeStyle = '#f6f4ef'
    ctx.lineWidth = 9
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(672, 470)
    ctx.quadraticCurveTo(700, 380, 770, 372)
    ctx.moveTo(700, 486)
    ctx.quadraticCurveTo(730, 430, 772, 420)
    ctx.stroke()
    ctx.restore()

    // The disco ball in sunglasses: pastel mirror tiles, rounder at the edge.
    ctx.save()
    const cx = 1180
    const cy = 470
    const r = 250
    shadow()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(cx, cy, r + 20, 0, Math.PI * 2)
    ctx.fill()
    plain()
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.clip()
    const tiles = ['#c9b8f0', '#9fe0c8', '#f6b8d8', '#f5e39a', '#a9c9f5', '#d9d6df', '#b5a0e8', '#e9a7c9']
    const rows = 12
    for (let row = 0; row < rows; row++) {
      // Rows of tiles on a sphere: narrower and shorter towards the poles.
      const a0 = -Math.PI / 2 + (Math.PI * row) / rows
      const a1 = a0 + Math.PI / rows
      const y0 = cy + Math.sin(a0) * r
      const y1 = cy + Math.sin(a1) * r
      const half = Math.cos((a0 + a1) / 2) * r
      const columns = Math.max(3, Math.round((half * 2) / 44))
      for (let col = 0; col < columns; col++) {
        const u0 = -1 + (2 * col) / columns
        const u1 = u0 + 2 / columns
        const x0 = cx + Math.sin((u0 * Math.PI) / 2) * half
        const x1 = cx + Math.sin((u1 * Math.PI) / 2) * half
        ctx.fillStyle = tiles[(row * 7 + col * 3) % tiles.length]
        ctx.fillRect(x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4)
      }
    }
    const light = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.05)
    light.addColorStop(0, 'rgba(255, 255, 255, 0.35)')
    light.addColorStop(0.6, 'rgba(255, 255, 255, 0)')
    light.addColorStop(1, 'rgba(40, 30, 60, 0.35)')
    ctx.fillStyle = light
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    // Sunglasses, a nose and a small mouth.
    ctx.fillStyle = '#141318'
    rounded(cx - 150, cy - 70, 130, 70, 26)
    ctx.fill()
    rounded(cx + 20, cy - 70, 130, 70, 26)
    ctx.fill()
    ctx.fillRect(cx - 30, cy - 62, 60, 16)
    ctx.beginPath()
    ctx.moveTo(cx - 26, cy + 50)
    ctx.lineTo(cx + 26, cy + 50)
    ctx.quadraticCurveTo(cx, cy + 92, cx - 26, cy + 50)
    ctx.fill()
    ctx.strokeStyle = '#141318'
    ctx.lineWidth = 9
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx, cy + 76)
    ctx.lineTo(cx, cy + 98)
    ctx.moveTo(cx - 30, cy + 104)
    ctx.quadraticCurveTo(cx - 14, cy + 116, cx, cy + 98)
    ctx.quadraticCurveTo(cx + 14, cy + 116, cx + 30, cy + 104)
    ctx.stroke()
    ctx.restore()
  })
}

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
 * Textures by name, so a part can say which one it wears and the baked
 * room, loaded from a file, can dress the same part again.
 */
export type TextureKey = 'floor' | 'mat' | 'laptop' | 'notebook' | 'stickers' | `print${number}` | `can${number}`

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
  } else if (key === 'stickers') {
    id = `stickers:${palette.black}`
    make = () => stickersTexture(palette.black)
  } else if (key.startsWith('print')) {
    make = () => coverTexture(WALL_COVERS[Number(key.slice(5))])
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
