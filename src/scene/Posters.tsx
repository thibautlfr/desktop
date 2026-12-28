import { BACK, RIGHT } from './dims'
import { Part } from './Part'

/**
 * The six posters Thibaut got for Christmas 2026, The Big 6 by Special
 * Studio (specialstudio.fr/products/the-big-6-print-a3): one face, six
 * colours, six moods (public/posters). Sold in A3, shown here in A4,
 * landscape, stuck up a little askew: three on the right wall between the
 * flag and its open end, over the cat, three on the desk wall between
 * Tiplouf's shelf and the corner.
 */
const WIDTH = 0.297
const HEIGHT = 0.21

interface Poster {
  /** Its image, public/posters/<name>.webp. */
  image: 0 | 1 | 2 | 3 | 4 | 5
  /** Its middle: rightward along the wall (x or z), and up from the floor. */
  at: [number, number]
  tilt: number
}

const RIGHT_WALL: Poster[] = [
  { image: 0, at: [0.82, 1.89], tilt: 0.04 },
  { image: 4, at: [1.05, 1.655], tilt: -0.05 },
  { image: 1, at: [0.8, 1.43], tilt: 0.02 },
]

const DESK_WALL: Poster[] = [
  { image: 5, at: [1.18, 1.89], tilt: -0.055 },
  { image: 2, at: [1.265, 1.645], tilt: 0.05 },
  { image: 3, at: [1.185, 1.4], tilt: -0.04 },
]

function Hung({ posters }: { posters: Poster[] }) {
  return posters.map(({ image, at: [along, up], tilt }) => (
    <group key={image} position={[along, up, 0]} rotation={[0, 0, tilt]}>
      <Part shape={{ box: [WIDTH, HEIGHT, 0.0016], radius: 0.0004 }} position={[0, 0, 0.0014]} tint="#8f8a80" />
      <Part
        shape={{ plane: [WIDTH - 0.001, HEIGHT - 0.001] }}
        position={[0, 0, 0.0028]}
        tint="#ffffff"
        map={`poster${image}`}
      />
    </group>
  ))
}

export function Posters() {
  return (
    <group>
      <group position={[0, 0, BACK]}>
        <Hung posters={DESK_WALL} />
      </group>
      <group position={[RIGHT, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Hung posters={RIGHT_WALL} />
      </group>
    </group>
  )
}
