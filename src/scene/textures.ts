import * as THREE from 'three'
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
 * The three album covers above the radiator (Laylow, Rounhaa, Josman),
 * reduced to their light and a few shapes: a foggy field, a green glow in
 * the dark, a red swirl under a halo.
 */
export function printTexture(variant: number) {
  return canvasTexture(512, 512, (ctx) => {
    if (variant === 0) {
      // A sepia fog, bare branches above, a figure holding roses.
      const sky = ctx.createLinearGradient(0, 0, 0, 512)
      sky.addColorStop(0, '#c9c0b0')
      sky.addColorStop(0.55, '#b5ab99')
      sky.addColorStop(1, '#8f8574')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, 512, 512)
      ctx.strokeStyle = '#2a2520'
      ctx.lineCap = 'round'
      const branch = (x: number, y: number, angle: number, length: number, width: number) => {
        if (width < 0.8) return
        const x1 = x + Math.cos(angle) * length
        const y1 = y + Math.sin(angle) * length
        ctx.lineWidth = width
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x1, y1)
        ctx.stroke()
        branch(x1, y1, angle - 0.45, length * 0.72, width * 0.62)
        branch(x1, y1, angle + 0.35, length * 0.68, width * 0.62)
      }
      branch(0, 70, 0.1, 120, 10)
      branch(512, 120, Math.PI - 0.15, 90, 7)
      branch(440, 330, -Math.PI / 2 - 0.2, 50, 4)
      ctx.fillStyle = '#1f1b18'
      ctx.beginPath()
      ctx.ellipse(256, 250, 22, 40, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(254, 196, 13, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(242, 280, 10, 70)
      ctx.fillRect(260, 280, 10, 70)
      ctx.beginPath()
      ctx.arc(214, 288, 11, 0, Math.PI * 2)
      ctx.arc(206, 302, 9, 0, Math.PI * 2)
      ctx.fill()
    } else if (variant === 1) {
      // Night, a blue arc of light, a green crown glowing in the dark.
      ctx.fillStyle = '#05090b'
      ctx.fillRect(0, 0, 512, 512)
      ctx.lineCap = 'round'
      ctx.shadowBlur = 30
      ctx.shadowColor = '#2a8fd0'
      ctx.strokeStyle = '#2a7fbf'
      ctx.lineWidth = 26
      ctx.beginPath()
      ctx.arc(250, 330, 200, Math.PI * 1.12, Math.PI * 1.75)
      ctx.stroke()
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.arc(300, 300, 150, -0.2, 1.2)
      ctx.stroke()
      ctx.shadowColor = '#4fe07a'
      ctx.strokeStyle = '#46cf6c'
      ctx.lineWidth = 7
      for (let i = 0; i < 9; i++) {
        const x = 170 + i * 22
        const y = 300 + Math.sin(i * 1.3) * 18
        ctx.beginPath()
        ctx.moveTo(x, y + 40)
        ctx.lineTo(x + 6, y - 30)
        ctx.stroke()
      }
      ctx.fillStyle = '#cde7f5'
      for (let i = 0; i < 7; i++) {
        ctx.beginPath()
        ctx.arc(190 + i * 26, 268 + (i % 2) * 14, 7, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.shadowBlur = 0
    } else {
      // Black, red brush swirls, a yellow halo.
      ctx.fillStyle = '#0b0405'
      ctx.fillRect(0, 0, 512, 512)
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#b3122b'
      ctx.lineWidth = 34
      ctx.beginPath()
      ctx.arc(300, 330, 110, -0.4, Math.PI * 1.4)
      ctx.stroke()
      ctx.strokeStyle = '#e2334f'
      ctx.lineWidth = 18
      ctx.beginPath()
      ctx.arc(310, 320, 55, 0.6, Math.PI * 2.2)
      ctx.stroke()
      ctx.fillStyle = '#9e1024'
      ctx.beginPath()
      ctx.ellipse(370, 150, 70, 60, 0.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(110, 420, 60, 34, -0.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#e8c23a'
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.ellipse(150, 100, 70, 22, -0.1, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#e8c23a'
      ctx.beginPath()
      ctx.arc(330, 250, 14, 0, Math.PI * 2)
      ctx.fill()
    }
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
 * Textures by name, so a part can say which one it wears and the baked
 * room, loaded from a file, can dress the same part again.
 */
export type TextureKey = 'floor' | 'mat' | 'laptop' | 'notebook' | `print${number}` | `can${number}`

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
  } else if (key.startsWith('print')) {
    make = () => printTexture(Number(key.slice(5)))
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
