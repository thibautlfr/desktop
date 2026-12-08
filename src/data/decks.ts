/**
 * The skate decks on the right wall, above the radiator, from the corner
 * out. Their graphics are in public/decks: `pnpm images` crops each
 * maker's flat render of the deck to the deck. Each deck is modelled
 * after the real one (scripts/models/deck-*.py), its graphic side laid
 * out for this crop.
 */
export interface Deck {
  /** The model: public/models/<model>.glb. */
  model: string
  maker: string
  name: string
  /** The maker's page for this deck. */
  page: string
  /** The maker's flat render of the graphic side, the nose at the top. */
  image: string
  /** The deck in that image, as fractions of it: x, y, width, height. */
  crop: [number, number, number, number]
  /** Shown while the graphic loads. */
  tint: string
}

export const DECKS: Deck[] = [
  {
    model: 'deck-milou',
    maker: 'Element',
    name: 'Sand, Vincent Milou pro model, 8.25"',
    page: 'https://www.elementbrand.co.uk/8.25--sand-vincent-milou---skateboard-deck-ELYXD00207.html',
    image: 'https://images.napali.app/global/element-products/all/default/hi-res/elyxd00207_element,p_ast_frt1.jpg',
    crop: [405 / 1117, 106 / 1396, 306 / 1117, 1167 / 1396],
    tint: '#8d8c8a',
  },
  {
    model: 'deck-wilfried',
    maker: 'Supraw',
    name: 'Wilfried Family, Wilfried, 8.25"',
    page: 'https://supraw.com/products/wilfried-family-skate-deck',
    image:
      'https://cdn.shopify.com/s/files/1/0548/7201/5045/files/Plan_de_travail_1_4x-100_a36a1099-2fa4-4347-a024-e97ce4b5e67f.jpg?v=1776171888&width=2000',
    crop: [745 / 2000, 62 / 2000, 510 / 2000, 1898 / 2000],
    tint: '#d9677e',
  },
]

export function deckGraphicUrl(deck: Deck) {
  return `/decks/${deck.model}.jpg`
}
