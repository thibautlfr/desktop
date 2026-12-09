/**
 * The room is pop: colourful, cartoon, invented for this project.
 * The interface around it wears the portfolio's art direction.
 *
 * Two settings stay open until Thibaut chooses on the scene itself:
 * the palette (?palette=) and the finish (?finish=).
 */

export type PaletteName = 'brique' | 'tomate' | 'shader' | 'framboise' | 'sapin'
export type Finish = 'baked' | 'soft'

/** Every colour the scene uses, by role. Objects ask for a role, never a hex. */
export interface Palette {
  /** The page around the room, by day. */
  background: string
  /** The page around the room, by night. */
  backgroundNight: string
  wallBack: string
  wallRight: string
  wallCap: string
  floor: string
  floorSeam: string
  slab: string
  worktop: string
  alex: string
  alexHandle: string
  black: string
  blackSoft: string
  metal: string
  screenOff: string
  screenGlow: string
  lightbarGlow: string
  /** The IKEA VARMBLIXT over the turntable: lit orange glass. */
  lampGlow: string
  /** The LED strip on the back edge of the desk. */
  ledGlow: string
  laptop: string
  mat: string
  keyboardRim: string
  keycap: string
  keycapAccent: string
  mouse: string
  shelf: string
  bracket: string
  chairFrame: string
  chairMesh: string
  chairPad: string
  chrome: string
  radiator: string
  catTree: string
  sisal: string
  catFur: string
  catEye: string
  catNose: string
  rose: string
  stem: string
  pinkCan: string
  turntable: string
  crate: string
  /** The game cabinet on the right wall, lacquered. */
  cabinet: string
  /** The LED strip lighting the cabinet's niche. */
  nicheGlow: string
  /** The picture light's LED strip over the uncle's canvas. */
  paintingGlow: string
}

/** A palette role, or a raw colour for the few one-off cases. */
export type Tint = keyof Palette | `#${string}`

/** The colour a tint stands for in a palette. */
export function tintColor(tint: Tint, palette: Palette): string {
  return tint.startsWith('#') ? tint : palette[tint as keyof Palette]
}

export interface PaletteOption {
  name: PaletteName
  label: string
  /** One line on where the palette comes from. */
  note: string
  palette: Palette
  /** Sky and ground tints of the hemisphere light, taken from the room. */
  sky: string
  ground: string
}

const INK = '#16141a'

/** What every palette shares: the real setup stays black, walnut and white. */
const base: Palette = {
  background: '#ffc93c',
  backgroundNight: INK,
  wallBack: '#ff5a36',
  wallRight: '#2d5bff',
  wallCap: '#fff3d6',
  floor: '#f2a65e',
  floorSeam: '#c97735',
  slab: INK,
  worktop: '#61493b',
  alex: '#2a2730',
  alexHandle: INK,
  black: '#2a2730',
  blackSoft: '#45404f',
  metal: '#6c6578',
  screenOff: INK,
  screenGlow: '#36e0a5',
  lightbarGlow: '#fff1a8',
  lampGlow: '#ff9445',
  ledGlow: '#ff5fa2',
  laptop: '#d8d4df',
  mat: '#232627',
  keyboardRim: '#c8662f',
  keycap: '#3a3542',
  keycapAccent: '#ee7d3b',
  mouse: '#3a3542',
  shelf: '#5e2f17',
  bracket: INK,
  chairFrame: '#f4f1ea',
  chairMesh: '#c9c6cf',
  chairPad: '#8a8794',
  chrome: '#d8d4df',
  radiator: '#fff8ea',
  catTree: '#b7b3c0',
  sisal: '#f3d28b',
  catFur: '#1f1d24',
  catEye: '#d9b13b',
  catNose: '#ff7aa2',
  rose: '#ff2e4c',
  stem: '#1fae5b',
  pinkCan: '#ef5fae',
  turntable: '#f4efe4',
  crate: '#f2b83a',
  cabinet: '#f46d4f',
  nicheGlow: '#ffd9a0',
  paintingGlow: '#ffe4bd',
}

export const palettes: Record<PaletteName, PaletteOption> = {
  brique: {
    name: 'brique',
    label: 'Brick',
    note: 'Brick wall, sage wall; a lichen background by day, a very dark green at night.',
    palette: {
      ...base,
      background: '#b9c2b5',
      backgroundNight: '#1b2420',
      wallBack: '#c4553a',
      wallRight: '#8fb39a',
      wallCap: '#f5ede0',
      floor: '#e9b27a',
      floorSeam: '#bd8048',
      slab: '#2b3a31',
      screenGlow: '#8fb39a',
      lightbarGlow: '#f5ede0',
      sisal: '#f5ede0',
    },
    sky: '#f5ede0',
    ground: '#e9b27a',
  },
  tomate: {
    name: 'tomate',
    label: 'Tomato',
    note: 'The first proposal: a tomato wall, a cobalt wall, a mustard background.',
    palette: base,
    sky: '#fff6e0',
    ground: '#ffb36b',
  },
  shader: {
    name: 'shader',
    label: 'Shader',
    note: 'The colours of the portfolio’s shader: coral, teal, ivory on ink.',
    palette: {
      ...base,
      background: '#091213',
      backgroundNight: '#091213',
      wallBack: '#f2785c',
      wallRight: '#12a594',
      wallCap: '#f5ede0',
      floor: '#e9b27a',
      floorSeam: '#bd8048',
      slab: '#0d3d38',
      lightbarGlow: '#f5ede0',
      screenGlow: '#12a594',
      sisal: '#f5ede0',
    },
    sky: '#f5ede0',
    ground: '#e9b27a',
  },
  framboise: {
    name: 'framboise',
    label: 'Raspberry',
    note: 'A raspberry wall, a saffron wall, on a peach background.',
    palette: {
      ...base,
      background: '#ffe2c6',
      backgroundNight: '#1f0c14',
      wallBack: '#e8336b',
      wallRight: '#ffb21f',
      wallCap: '#fff6ea',
      floor: '#f0b27a',
      floorSeam: '#c47e44',
      slab: '#5a1730',
    },
    sky: '#fff2e6',
    ground: '#f0b27a',
  },
  sapin: {
    name: 'sapin',
    label: 'Fir',
    note: 'A fir green and a mustard yellow, rather 70s.',
    palette: {
      ...base,
      background: '#f3ecdf',
      backgroundNight: '#10251e',
      wallBack: '#1f6b52',
      wallRight: '#f2b83a',
      wallCap: '#fff6e2',
      floor: '#e7a768',
      floorSeam: '#b8743a',
      slab: '#173f33',
      screenGlow: '#f2b83a',
    },
    sky: '#fff6e2',
    ground: '#e7a768',
  },
}

export interface Lighting {
  hemisphere: number
  sun: { color: string; intensity: number; position: [number, number, number] }
  fill: {
    color: string
    intensity: number
    position: [number, number, number]
  }
  /** The warm light under the monitor lightbar. */
  lightbar: { color: string; intensity: number }
  /** The VARMBLIXT's light on what moves, at night. */
  lamp: number
}

export const lighting: Record<Finish, Lighting> = {
  // Baked: the room's light comes from Blender. These lights only touch
  // what moves (the cat), so it sits in the same light as the room.
  baked: {
    hemisphere: 1.6,
    sun: { color: '#fff0dc', intensity: 1.6, position: [-3, 6.5, 3.5] },
    fill: { color: '#ffe6f0', intensity: 0.3, position: [4, 2.5, 5] },
    lightbar: { color: '#fff4d6', intensity: 0 },
    lamp: 1.2,
  },
  soft: {
    hemisphere: 1.25,
    sun: { color: '#fff0dc', intensity: 1.9, position: [-3, 6.5, 3.5] },
    fill: { color: '#ffe6f0', intensity: 0.35, position: [4, 2.5, 5] },
    lightbar: { color: '#fff4d6', intensity: 0.45 },
    lamp: 1.5,
  },
}

export const finishes: Record<Finish, { label: string }> = {
  baked: { label: 'Baked' },
  soft: { label: 'Soft' },
}

export interface Theme {
  paletteName: PaletteName
  palette: Palette
  sky: string
  ground: string
  finish: Finish
  lighting: Lighting
}

export function makeTheme(paletteName: PaletteName, finish: Finish): Theme {
  const option = palettes[paletteName]
  return {
    paletteName,
    palette: option.palette,
    sky: option.sky,
    ground: option.ground,
    finish,
    lighting: lighting[finish],
  }
}

export function isPaletteName(value: string | null): value is PaletteName {
  return value !== null && value in palettes
}

export function isFinish(value: string | null): value is Finish {
  return value === 'baked' || value === 'soft'
}
