/**
 * The game boxes in the cabinet on the right wall: games that made
 * Thibaut (listed by him on 2026-12-08), by console. Their front covers
 * are in public/games, fetched and cropped by `pnpm images`: scans of the
 * real box inserts, the French or European edition when one was found,
 * the English one where the title on the cover differs.
 * Each box is drawn at its real size, in its real plastic (CASES); its
 * spine is drawn by the page from its cover: the console's band, the
 * cover's colours, the title.
 */

export type Console = 'wii' | 'switch2' | 'xbox360' | 'xbox' | 'ds' | '3ds' | 'pc'

export interface CaseFormat {
  /** The console, as the label under the pointer names it. */
  name: string
  /** Height, width, thickness of the closed case, in metres. */
  size: [height: number, width: number, thickness: number]
  /** The case's plastic. */
  plastic: string
  /** The top of the spine: its colour, its text, the text's colour. */
  band: [colour: string, label: string, text: string]
}

/**
 * Sizes: en.wikipedia.org/wiki/Keep_case (full size DVD 190 × 135 × 14 mm
 * for Wii and Xbox 360, Blu-ray size 171.5 × 135 for Xbox One and Series,
 * Switch 2 170 × 104 × 10, European DS 135 × 122 × 20 clear, 3DS 135 ×
 * 122 × 12 white). DS and 3DS boxes are a little wider than tall. PC
 * games come in black DVD cases.
 */
export const CASES: Record<Console, CaseFormat> = {
  wii: {
    name: 'Wii',
    size: [0.19, 0.135, 0.014],
    plastic: '#f3f3f1',
    band: ['#f3f3f1', 'Wii', '#8f9296'],
  },
  switch2: {
    name: 'Nintendo Switch 2',
    size: [0.17, 0.104, 0.01],
    plastic: '#e60012',
    band: ['#e60012', 'SWITCH 2', '#ffffff'],
  },
  xbox360: {
    name: 'Xbox 360',
    size: [0.19, 0.135, 0.014],
    plastic: '#7cc242',
    band: ['#7cc242', 'XBOX 360', '#ffffff'],
  },
  xbox: {
    name: 'Xbox',
    size: [0.171, 0.135, 0.012],
    plastic: '#1b7d23',
    band: ['#107c10', 'XBOX', '#ffffff'],
  },
  ds: {
    name: 'Nintendo DS',
    size: [0.122, 0.135, 0.02],
    plastic: '#dfe3e8',
    band: ['#ffffff', 'NINTENDO DS', '#6d7178'],
  },
  '3ds': {
    name: 'Nintendo 3DS',
    size: [0.122, 0.135, 0.012],
    plastic: '#f4f4f2',
    band: ['#ffffff', '3DS', '#d0102f'],
  },
  pc: {
    name: 'PC',
    size: [0.19, 0.135, 0.014],
    plastic: '#1d1b22',
    band: ['#16141a', 'PC DVD', '#ffffff'],
  },
}

export interface Game {
  /** The file name of its cover: public/games/<id>.webp. */
  id: string
  title: string
  console: Console
  /** A scan of the front of the real box, for `pnpm images`. */
  cover: string
  /** The box's insert in that image, as fractions of it: x, y, width, height. */
  crop?: [number, number, number, number]
  /** No box exists: the PC DVD band is drawn over the key art. */
  pcBand?: boolean
  /** The spine's colour while its cover loads. */
  spine: string
  /** The console's name on the label, when the case's own is too vague. */
  platform?: string
  /**
   * Why this game counts for Thibaut, in his words, on the label under
   * the pointer. To come: he will write one per game.
   */
  note?: string
}

const TGDB = (id: number) => `https://cdn.thegamesdb.net/images/original/boxart/front/${id}-1.jpg`
/** GameTDB's scans by region: EN is the UK box, SE the Nordic one (English, PEGI). */
const GAMETDB_DS = (region: string, id: string) => `https://art.gametdb.com/ds/coverHQ/${region}/${id}.jpg`

/** Shelved by console, in the cabinet's order. */
export const GAMES: Game[] = [
  {
    id: 'zelda-twilight-princess',
    title: 'The Legend of Zelda: Twilight Princess',
    console: 'wii',
    cover: TGDB(114908),
    spine: '#4a4f3a',
  },
  {
    id: 'super-mario-galaxy',
    title: 'Super Mario Galaxy',
    console: 'wii',
    cover: TGDB(106455),
    spine: '#1c2a6b',
  },
  {
    id: 'need-for-speed-carbon',
    title: 'Need for Speed Carbon',
    console: 'wii',
    cover: 'https://cdn.mobygames.com/covers/5174290-need-for-speed-carbon-wii-front-cover.jpg',
    spine: '#141217',
  },
  {
    id: 'zelda-ocarina-of-time',
    title: 'The Legend of Zelda: Ocarina of Time',
    console: 'switch2',
    cover: 'https://images.nintendolife.com/1e492923f7d5b/zelda-2.large.jpg',
    crop: [30 / 1280, 26 / 2072, 1220 / 1280, 2020 / 2072],
    spine: '#2c5a3a',
  },
  {
    id: 'pokemon-pokopia',
    title: 'Pokémon Pokopia',
    console: 'switch2',
    cover: TGDB(143142),
    spine: '#8fd16a',
  },
  {
    id: 'legendes-pokemon-z-a',
    title: 'Pokémon Legends: Z-A',
    console: 'switch2',
    cover: 'https://media.johnlewiscontent.com/i/JohnLewis/114308262?fmt=jpg&wid=1600&hei=1600',
    crop: [507 / 1600, 489 / 1600, 586 / 1600, 946 / 1600],
    spine: '#1e2140',
  },
  { id: 'skate-3', title: 'Skate 3', console: 'xbox360', cover: TGDB(8306), spine: '#ffffff' },
  {
    id: 'minecraft',
    title: 'Minecraft: Xbox 360 Edition',
    console: 'xbox360',
    cover: TGDB(125272),
    spine: '#7ab5e6',
  },
  {
    id: 'watch-dogs',
    title: 'Watch Dogs',
    console: 'xbox360',
    cover:
      'https://www.gamersgoretro.com/cdn/shop/files/f348e22d596a4bdb53cf8c8ed49c577ca1748804_1769638964_1301181-watch_dogs-xbox-360-front-cover.jpg?v=1769638968',
    spine: '#2b2f36',
  },
  {
    id: 'splinter-cell-blacklist',
    title: "Tom Clancy's Splinter Cell Blacklist",
    console: 'xbox360',
    cover: TGDB(84961),
    spine: '#e9ecef',
  },
  {
    id: 'cyberpunk-2077',
    title: 'Cyberpunk 2077',
    console: 'xbox',
    platform: 'Xbox One',
    cover: TGDB(55955),
    spine: '#f6e33a',
  },
  {
    id: 'red-dead-redemption-2',
    title: 'Red Dead Redemption II',
    console: 'xbox',
    platform: 'Xbox One',
    cover: TGDB(128379),
    spine: '#c8241c',
  },
  {
    id: 'forza-horizon-6',
    title: 'Forza Horizon 6',
    console: 'xbox',
    platform: 'Xbox Series X',
    cover:
      'https://i5.samsclubimages.com/asr/15d74d53-4c71-43f1-9f01-37b61b63712e.a18c2a429039d97261b3bc5fec86eb3f.jpeg',
    crop: [262 / 1500, 108 / 1500, 978 / 1500, 1286 / 1500],
    spine: '#f4f4f2',
  },
  {
    id: 'pokemon-x',
    title: 'Pokémon X',
    console: '3ds',
    cover: TGDB(106699),
    crop: [0, 42 / 800, 788 / 800, 716 / 800],
    spine: '#ffffff',
  },
  {
    id: 'pokemon-blanche',
    title: 'Pokémon White Version',
    console: 'ds',
    cover: GAMETDB_DS('EN', 'IRAO'),
    spine: '#ffffff',
  },
  {
    id: 'pokemon-blanche-2',
    title: 'Pokémon White Version 2',
    console: 'ds',
    // The UK scan on GameTDB is the American box (ESRB): the Nordic one is the same box with PEGI.
    cover: GAMETDB_DS('SE', 'IRDO'),
    spine: '#ffffff',
  },
  {
    id: 'pokemon-platine',
    title: 'Pokémon Platinum Version',
    console: 'ds',
    cover: GAMETDB_DS('EN', 'CPUP'),
    spine: '#ffffff',
  },
  {
    id: 'dofus',
    title: 'Dofus',
    console: 'pc',
    cover: 'https://cdn-uploads.gameblog.fr/images/jeux/4661/Dofus_PC_Jaquette_002.jpg',
    spine: '#ffffff',
  },
  {
    id: 'project-zomboid',
    title: 'Project Zomboid',
    console: 'pc',
    cover: TGDB(10721),
    pcBand: true,
    spine: '#22303a',
  },
]

/** Thibaut's three favourites: the label says so. */
export const FAVOURITES = ['zelda-twilight-princess', 'skate-3', 'pokemon-blanche']

/**
 * The boxes as they sit in the niche, from the radiator's side to the cat
 * tree's, each pile from the bottom up: the arrows go through them in
 * this order.
 */
export const SHELF_ORDER = [
  'super-mario-galaxy',
  'zelda-twilight-princess',
  'need-for-speed-carbon',
  'zelda-ocarina-of-time',
  'pokemon-pokopia',
  'legendes-pokemon-z-a',
  'watch-dogs',
  'splinter-cell-blacklist',
  'minecraft',
  'skate-3',
  'cyberpunk-2077',
  'red-dead-redemption-2',
  'forza-horizon-6',
  'dofus',
  'project-zomboid',
  'pokemon-platine',
  'pokemon-blanche-2',
  'pokemon-blanche',
  'pokemon-x',
]

export function gameCoverUrl(game: Game) {
  return `/games/${game.id}.webp`
}
