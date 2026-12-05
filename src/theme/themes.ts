/**
 * The room is pop: colourful, cartoon, invented for this project.
 * The interface around it wears the portfolio's art direction.
 *
 * Two settings stay open until Thibaut chooses on the scene itself:
 * the palette (?palette=) and the finish (?finish=).
 */

export type PaletteName = 'tomate' | 'shader' | 'framboise' | 'sapin'
export type Finish = 'baked' | 'soft' | 'toon'

/** Every colour the scene uses, by role. Objects ask for a role, never a hex. */
export interface Palette {
  background: string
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
  laptop: string
  mat: string
  matLogo: string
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
  plush: string
  plushPale: string
  pinkCan: string
  cans: string[]
  cars: string[]
  prints: [string, string, string][]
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
  wallBack: '#ff5a36',
  wallRight: '#2d5bff',
  wallCap: '#fff3d6',
  floor: '#f2a65e',
  floorSeam: '#c97735',
  slab: INK,
  worktop: '#a9532c',
  alex: '#2a2730',
  alexHandle: INK,
  black: '#2a2730',
  blackSoft: '#45404f',
  metal: '#6c6578',
  screenOff: INK,
  screenGlow: '#36e0a5',
  lightbarGlow: '#fff1a8',
  laptop: '#d8d4df',
  mat: '#1d1b22',
  matLogo: '#ff3d8b',
  keyboardRim: '#c8662f',
  keycap: '#3a3542',
  keycapAccent: '#ff3d8b',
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
  catEye: '#e8d23a',
  catNose: '#ff7aa2',
  rose: '#ff2e4c',
  stem: '#1fae5b',
  plush: '#d8d4df',
  plushPale: '#ffffff',
  pinkCan: '#ff3d8b',
  cans: ['#36e0a5', '#ff5a36', '#ffd23f', '#1fae5b', '#2d5bff', '#36e0a5', '#ff2e4c', '#ff8fb8'],
  cars: ['#16141a', '#ff2e4c', '#ffd23f'],
  prints: [
    [INK, '#fff3d6', '#ffd23f'],
    [INK, '#1fae5b', '#36e0a5'],
    [INK, '#ff2e4c', '#ff8fb8'],
  ],
}

export const palettes: Record<PaletteName, PaletteOption> = {
  tomate: {
    name: 'tomate',
    label: 'Tomate',
    note: 'La première proposition : mur tomate, mur cobalt, fond moutarde.',
    palette: base,
    sky: '#fff6e0',
    ground: '#ffb36b',
  },
  shader: {
    name: 'shader',
    label: 'Shader',
    note: 'Les couleurs du shader de ton portfolio : corail, teal, ivoire sur l’encre.',
    palette: {
      ...base,
      background: '#091213',
      wallBack: '#f2785c',
      wallRight: '#12a594',
      wallCap: '#f5ede0',
      floor: '#e9b27a',
      floorSeam: '#bd8048',
      slab: '#0d3d38',
      lightbarGlow: '#f5ede0',
      screenGlow: '#12a594',
      matLogo: '#f2785c',
      keycapAccent: '#f2785c',
      sisal: '#f5ede0',
    },
    sky: '#f5ede0',
    ground: '#e9b27a',
  },
  framboise: {
    name: 'framboise',
    label: 'Framboise',
    note: 'Mur framboise, mur safran, sur un fond pêche.',
    palette: {
      ...base,
      background: '#ffe2c6',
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
    label: 'Sapin',
    note: 'Un vert sapin et un jaune moutarde, plutôt années 70.',
    palette: {
      ...base,
      background: '#f3ecdf',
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
}

export const lighting: Record<Finish, Lighting> = {
  // Baked: the room's light comes from Blender. These lights only touch
  // what moves (the cat), so it sits in the same light as the room.
  baked: {
    hemisphere: 1.6,
    sun: { color: '#fff0dc', intensity: 1.6, position: [-3, 6.5, 3.5] },
    fill: { color: '#ffe6f0', intensity: 0.3, position: [4, 2.5, 5] },
    lightbar: { color: '#fff4d6', intensity: 0 },
  },
  soft: {
    hemisphere: 1.25,
    sun: { color: '#fff0dc', intensity: 1.9, position: [-3, 6.5, 3.5] },
    fill: { color: '#ffe6f0', intensity: 0.35, position: [4, 2.5, 5] },
    lightbar: { color: '#fff4d6', intensity: 0.45 },
  },
  toon: {
    hemisphere: 1.35,
    sun: { color: '#fff1d6', intensity: 2.1, position: [-3, 6.5, 3.5] },
    fill: { color: '#ffd6e8', intensity: 0.4, position: [4, 2.5, 5] },
    lightbar: { color: '#fff1a8', intensity: 0.9 },
  },
}

export const finishes: Record<Finish, { label: string }> = {
  baked: { label: 'Précalculé' },
  soft: { label: 'Doux' },
  toon: { label: 'Cartoon' },
}

export interface Theme {
  paletteName: PaletteName
  palette: Palette
  sky: string
  ground: string
  finish: Finish
  lighting: Lighting
  /** Inverted-hull cartoon outlines, in the toon finish only. */
  outline: { color: string; thickness: number } | null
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
    outline: finish === 'toon' ? { color: INK, thickness: 0.016 } : null,
  }
}

export function isPaletteName(value: string | null): value is PaletteName {
  return value !== null && value in palettes
}

export function isFinish(value: string | null): value is Finish {
  return value === 'baked' || value === 'soft' || value === 'toon'
}
