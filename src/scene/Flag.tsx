import { RIGHT } from './dims'
import { Part } from './Part'
import { PictureLight } from './PictureLight'

/**
 * The Gentle Mates flag from their 2025 Worlds: the French tricolour, the
 * team's name in script across it, a gold flourish. Pinned flat to the
 * right wall at its four corners, between the painting and the cat tree,
 * over the game cabinet, lower than the painting, with a picture light
 * of its own. The image is the real flag, cut out and set
 * straight from a photo, its white mesh sleeve on the left
 * (public/flag.webp, 1400 × 1000).
 */
const FLAG = {
  /** Estimated from the photo's proportions: the real size is to confirm. */
  width: 0.9,
  height: 0.64,
  /** Over the cabinet, toward the cat tree: clear of both it and the painting. */
  z: 0.2,
  /** Lower than the painting (1.25 to 1.86 m), not lined up with it. */
  y: 1.4,
}

export function Flag() {
  return (
    <group position={[RIGHT, FLAG.y, FLAG.z]} rotation={[0, -Math.PI / 2, 0]}>
      <Part shape={{ plane: [FLAG.width, FLAG.height] }} position={[0, 0, 0.002]} tint="#ffffff" map="flag" />
      <PictureLight top={FLAG.height / 2} wall={0} length={0.56} />
    </group>
  )
}
