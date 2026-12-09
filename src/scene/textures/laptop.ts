import { canvasTexture } from './canvas'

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
