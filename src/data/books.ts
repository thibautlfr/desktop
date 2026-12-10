/**
 * The Hunger Games, all five, on the Porsche's shelf (asked for by Thibaut
 * on 2026-12-10, a huge fan): his copies are the English hardcovers of
 * Scholastic Press, the five-book set whose spines each wear a colour of
 * their own. Spines are drawn by the page (bookSpineTexture).
 *
 * Sizes: the publisher's listings (shop.scholastic.com) and Target, in
 * inches: The Hunger Games 1.26 × 5.9 × 8.4, The Ballad of Songbirds and
 * Snakes 1.6 × 5.8 × 8.3, Sunrise on the Reaping 1.25 × 5.7 × 8.4; Catching
 * Fire and Mockingjay are set like the first one. One trim for all five,
 * 21.3 × 14.7 cm: the set's spines line up.
 */

export interface Book {
  id: string
  title: string
  /** The title as the spine sets it: a small first line, then the big one. */
  spineTitle: [small: string | null, big: string]
  /** Spine to spine, in metres. */
  thickness: number
  /** The jacket's colour. */
  colour: string
  /** What runs down the spine behind the title, in gold. */
  ornament: 'arrow' | 'snake' | 'sun'
}

export const BOOK_SIZE = {
  height: 0.213,
  /** Spine to fore-edge. */
  width: 0.147,
}

export const BOOKS: Book[] = [
  {
    id: 'the-hunger-games',
    title: 'The Hunger Games',
    spineTitle: [null, 'THE HUNGER GAMES'],
    thickness: 0.032,
    colour: '#2e2d31',
    ornament: 'arrow',
  },
  {
    id: 'catching-fire',
    title: 'Catching Fire',
    spineTitle: [null, 'CATCHING FIRE'],
    thickness: 0.032,
    colour: '#b4472a',
    ornament: 'arrow',
  },
  {
    id: 'mockingjay',
    title: 'Mockingjay',
    spineTitle: [null, 'MOCKINGJAY'],
    thickness: 0.033,
    colour: '#3b97d3',
    ornament: 'arrow',
  },
  {
    id: 'the-ballad-of-songbirds-and-snakes',
    title: 'The Ballad of Songbirds and Snakes',
    spineTitle: ['THE BALLAD OF', 'SONGBIRDS AND SNAKES'],
    thickness: 0.041,
    colour: '#2e6b42',
    ornament: 'snake',
  },
  {
    id: 'sunrise-on-the-reaping',
    title: 'Sunrise on the Reaping',
    spineTitle: [null, 'SUNRISE ON THE REAPING'],
    thickness: 0.032,
    colour: '#5a3e92',
    ornament: 'sun',
  },
]
