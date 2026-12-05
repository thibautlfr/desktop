export type StyleName = 'identity' | 'pop'

/**
 * Every colour the scene uses, by role. Objects ask for a role ("worktop",
 * "alex"), never for a hex value, so one geometry can wear both styles.
 */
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
  coaster: string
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
  catPale: string
  catNose: string
  catEye: string
  rose: string
  stem: string
  plush: string
  plushPale: string
  pinkCan: string
  cans: string[]
  cars: string[]
  prints: [string, string, string][]
}

export interface Lighting {
  hemisphere: { sky: string; ground: string; intensity: number }
  sun: { color: string; intensity: number; position: [number, number, number] }
  fill: { color: string; intensity: number; position: [number, number, number] }
  /** The warm light under the monitor lightbar. */
  lightbar: { color: string; intensity: number }
  shadowOpacity: number
}

export interface Theme {
  name: StyleName
  label: string
  palette: Palette
  lighting: Lighting
  /** standard: matte paper. toon: banded cartoon shading. */
  material: 'standard' | 'toon'
  /** Hairlines drawn on every edge, like the portfolio's sheet. */
  edges: { color: string; opacity: number } | null
  /** Inverted-hull cartoon outlines. */
  outline: { color: string; thickness: number } | null
}

/**
 * Identity: the portfolio's art direction (thibaut-lefrancois.com).
 * The room is a specification sheet in 3D: white surfaces, 1px gray-7
 * hairlines on every edge, gray-12 for the black objects. The frame stays
 * quiet; colour only comes from the works (the prints, the cans, the live
 * portfolio on the screen), in the shader's palette: ink, teal-12, teal-9,
 * coral, ivory.
 */
const identity: Theme = {
  name: 'identity',
  label: 'Identity',
  material: 'standard',
  edges: { color: '#9a9a9a', opacity: 0.55 },
  outline: null,
  palette: {
    background: '#f9f9f9', // gray-2, the ground
    wallBack: '#ffffff',
    wallRight: '#ffffff',
    wallCap: '#ffffff',
    floor: '#ffffff',
    floorSeam: '#cecece', // gray-7, the hairline
    slab: '#f0f0f0',
    worktop: '#f5ede0', // ivory
    alex: '#202020', // gray-12
    alexHandle: '#091213',
    black: '#202020',
    blackSoft: '#3a3a3a',
    metal: '#646464', // gray-11
    screenOff: '#091213', // ink
    screenGlow: '#12a594',
    lightbarGlow: '#f5ede0',
    laptop: '#d9d9d9',
    mat: '#202020',
    matLogo: '#f2785c', // coral
    keyboardRim: '#f5ede0',
    keycap: '#2b2b2b',
    keycapAccent: '#12a594',
    mouse: '#3a3a3a',
    coaster: '#f5ede0',
    shelf: '#e8e8e8',
    bracket: '#202020',
    chairFrame: '#ffffff',
    chairMesh: '#e0e0e0',
    chairPad: '#8d8d8d',
    chrome: '#cecece',
    radiator: '#ffffff',
    catTree: '#e8e8e8',
    sisal: '#f5ede0',
    catFur: '#202020',
    catPale: '#f5ede0',
    catNose: '#f2785c',
    catEye: '#12a594',
    rose: '#f2785c',
    stem: '#0d3d38',
    plush: '#cecece',
    plushPale: '#ffffff',
    pinkCan: '#f2785c',
    cans: ['#12a594', '#f2785c', '#f5ede0', '#0d3d38', '#091213', '#12a594', '#f2785c', '#f5ede0'],
    cars: ['#202020', '#f2785c', '#12a594'],
    prints: [
      ['#646464', '#cecece', '#202020'],
      ['#091213', '#0d3d38', '#12a594'],
      ['#091213', '#f2785c', '#f5ede0'],
    ],
  },
  lighting: {
    hemisphere: { sky: '#ffffff', ground: '#e9e9e9', intensity: 1.55 },
    sun: { color: '#ffffff', intensity: 1.35, position: [-3.5, 6, 4.5] },
    fill: { color: '#ffffff', intensity: 0.35, position: [4, 3, 5] },
    lightbar: { color: '#fff4e6', intensity: 0.25 },
    shadowOpacity: 0.35,
  },
}

/**
 * Pop: invented for this room. Primary, saturated and warm, like a
 * printed cartoon: a tomato wall, a cobalt wall, a mustard ground,
 * thick ink outlines and banded shading. The black objects stay
 * near-black so the real setup still reads; the pink of the mat is the
 * pink of the room.
 */
const pop: Theme = {
  name: 'pop',
  label: 'Pop',
  material: 'toon',
  edges: null,
  outline: { color: '#16141a', thickness: 0.016 },
  palette: {
    background: '#ffc93c',
    wallBack: '#ff5a36',
    wallRight: '#2d5bff',
    wallCap: '#fff3d6',
    floor: '#f6a45a',
    floorSeam: '#c86f2c',
    slab: '#16141a',
    worktop: '#b4532a',
    alex: '#2a2730',
    alexHandle: '#16141a',
    black: '#2a2730',
    blackSoft: '#45404f',
    metal: '#6c6578',
    screenOff: '#16141a',
    screenGlow: '#36e0a5',
    lightbarGlow: '#fff1a8',
    laptop: '#d8d4df',
    mat: '#16141a',
    matLogo: '#ff3d8b',
    keyboardRim: '#c8662f',
    keycap: '#3a3542',
    keycapAccent: '#ff3d8b',
    mouse: '#45404f',
    coaster: '#fff3d6',
    shelf: '#6b3418',
    bracket: '#16141a',
    chairFrame: '#fff3d6',
    chairMesh: '#36e0a5',
    chairPad: '#16141a',
    chrome: '#d8d4df',
    radiator: '#fff3d6',
    catTree: '#a9a4b5',
    sisal: '#f3d28b',
    catFur: '#ff8a1f',
    catPale: '#fff3d6',
    catNose: '#ff3d8b',
    catEye: '#36e0a5',
    rose: '#ff2e4c',
    stem: '#1fae5b',
    plush: '#d8d4df',
    plushPale: '#ffffff',
    pinkCan: '#ff3d8b',
    cans: ['#36e0a5', '#ff5a36', '#ffd23f', '#1fae5b', '#2d5bff', '#36e0a5', '#ff2e4c', '#ff8fb8'],
    cars: ['#16141a', '#ff2e4c', '#ffd23f'],
    prints: [
      ['#16141a', '#fff3d6', '#ffd23f'],
      ['#16141a', '#1fae5b', '#36e0a5'],
      ['#16141a', '#ff2e4c', '#ff8fb8'],
    ],
  },
  lighting: {
    hemisphere: { sky: '#fff6e0', ground: '#ffb36b', intensity: 1.35 },
    sun: { color: '#fff1d6', intensity: 2.1, position: [-3, 6.5, 3.5] },
    fill: { color: '#ffd6e8', intensity: 0.4, position: [4, 2.5, 5] },
    lightbar: { color: '#fff1a8', intensity: 0.9 },
    shadowOpacity: 0.5,
  },
}

export const themes: Record<StyleName, Theme> = { identity, pop }

export function isStyleName(value: string | null): value is StyleName {
  return value === 'identity' || value === 'pop'
}
