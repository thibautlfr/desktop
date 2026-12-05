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
 * The Gentle Mates mat, kept sober: black cloth with a faint darker
 * pattern, the name small in pink in one corner.
 */
export function matTexture(base: string, logo: string) {
  return canvasTexture(1024, 456, (ctx) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, 1024, 456)
    ctx.strokeStyle = '#000000'
    ctx.globalAlpha = 0.35
    ctx.lineWidth = 2
    for (let i = 0; i < 10; i++) {
      ctx.beginPath()
      ctx.ellipse(760, 330, 90 + i * 52, 54 + i * 32, -0.25, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = logo
    ctx.font = 'italic 800 34px "Helvetica Neue", Arial, sans-serif'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('GENTLE MATES', 990, 424)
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

/** A dark photo print, reduced to a few flat shapes. */
export function printTexture([ground, mid, light]: [string, string, string], variant: number) {
  return canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, 256, 256)
    if (variant === 0) {
      // A misty field, a bare tree, a walker.
      ctx.fillStyle = mid
      ctx.fillRect(0, 150, 256, 106)
      ctx.strokeStyle = light
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(50, 256)
      ctx.lineTo(60, 120)
      ctx.lineTo(20, 40)
      ctx.moveTo(60, 120)
      ctx.lineTo(130, 30)
      ctx.moveTo(95, 75)
      ctx.lineTo(200, 50)
      ctx.stroke()
      ctx.fillStyle = light
      ctx.fillRect(170, 150, 10, 38)
    } else if (variant === 1) {
      // An eye in the dark.
      ctx.fillStyle = mid
      ctx.beginPath()
      ctx.ellipse(128, 128, 96, 58, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = light
      ctx.beginPath()
      ctx.arc(128, 128, 40, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = ground
      ctx.beginPath()
      ctx.arc(128, 128, 18, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // A red figure and its halo.
      ctx.strokeStyle = light
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.ellipse(128, 60, 50, 14, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = mid
      ctx.beginPath()
      ctx.arc(128, 120, 38, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(60, 256)
      ctx.quadraticCurveTo(128, 120, 196, 256)
      ctx.fill()
    }
  })
}

/** A can: a band of colour and a darker label, no character drawn. */
export function canTexture(color: string, dark: string) {
  return canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = dark
    ctx.globalAlpha = 0.85
    ctx.beginPath()
    ctx.arc(40, 70, 16, 0, Math.PI * 2)
    ctx.arc(88, 70, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(44, 66, 5, 0, Math.PI * 2)
    ctx.arc(92, 66, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = dark
    ctx.fillRect(0, 0, 128, 10)
    ctx.fillRect(0, 118, 128, 10)
  })
}

/**
 * Textures by name, so a part can say which one it wears and the baked
 * room, loaded from a file, can dress the same part again.
 */
export type TextureKey = 'floor' | 'mat' | 'laptop' | `print${number}` | `can${number}`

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
  } else if (key.startsWith('print')) {
    const i = Number(key.slice(5))
    id = `${key}:${palette.prints[i].join()}`
    make = () => printTexture(palette.prints[i], i)
  } else {
    const i = Number(key.slice(3))
    id = `${key}:${palette.cans[i]}`
    make = () => canTexture(palette.cans[i], '#16141a')
  }
  let texture = cache.get(id)
  if (!texture) {
    texture = make()
    cache.set(id, texture)
  }
  return texture
}
