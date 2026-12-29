import { BACK, RIGHT } from './dims'
import { Part } from './Part'
import { PictureLight } from './PictureLight'

/**
 * The canvas Thibaut's uncle painted for him: a Krooked skateboarding
 * piece, a bearded skater in white sunglasses kicking his board up.
 * Stretched canvas, 50 × 61 cm, the paint wrapped round its dark edges.
 * The image is the real canvas, cropped and set straight from a photo
 * (public/paintings/krooked.webp). It hangs on the right wall over the
 * radiator, where the skate decks were before they moved to the desk wall.
 */
const PAINTING = {
  width: 0.5,
  height: 0.61,
  /** The stretcher's depth. */
  depth: 0.02,
  /** Over the radiator, toward the corner: it leaves room for the flag and the posters. */
  z: BACK + 0.53,
  y: 1.55,
}

export function Painting() {
  const { width, height, depth } = PAINTING
  return (
    <group position={[RIGHT - depth / 2, PAINTING.y, PAINTING.z]} rotation={[0, -Math.PI / 2, 0]}>
      {/* The stretched canvas: the paint goes dark round its edges. */}
      <Part shape={{ box: [width, height, depth], radius: 0.003 }} tint="#2b241d" />
      <Part
        shape={{ plane: [width - 0.002, height - 0.002] }}
        position={[0, 0, depth / 2 + 0.0006]}
        tint="#ffffff"
        map="painting"
      />
      <PictureLight top={height / 2} wall={-depth / 2} length={0.36} />
    </group>
  )
}
