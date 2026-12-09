import { useLight } from '../light/LightContext'
import { useTheme } from '../theme/ThemeContext'
import { BACK, RIGHT } from './dims'
import { Part } from './Part'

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
  /** Over the radiator, centred on it. */
  z: BACK + 0.24 + 0.86 / 2,
  y: 1.55,
}

/** A slim black picture light over the canvas, its LED strip turned down onto the paint. */
const LIGHT = {
  length: 0.36,
  /** How far its bar stands from the wall, and above the canvas's top. */
  out: 0.11,
  above: 0.06,
}

function PictureLight() {
  const { theme } = useTheme()
  const { mix } = useLight()
  const top = PAINTING.height / 2
  const y = top + LIGHT.above
  // The arm runs from the wall plate up and out to the bar.
  const armRun = LIGHT.out - 0.006
  const armRise = 0.035
  const arm = Math.hypot(armRun, armRise)
  return (
    <group position={[0, y, 0]}>
      {/* Wall plate, above the canvas. */}
      <Part
        shape={{ box: [0.05, 0.028, 0.006], radius: 0.002 }}
        position={[0, armRise, -PAINTING.depth / 2 + 0.003]}
        tint="black"
      />
      {/* The arm down to the bar. */}
      <Part
        shape={{ box: [0.008, 0.006, arm], radius: 0.002 }}
        position={[0, armRise / 2, -PAINTING.depth / 2 + armRun / 2 + 0.006]}
        rotation={[Math.atan2(armRise, armRun), 0, 0]}
        tint="black"
      />
      {/* The bar, a little turned to the wall, its strip on the underside. */}
      <group position={[0, 0, -PAINTING.depth / 2 + LIGHT.out]} rotation={[0.45, 0, 0]}>
        <Part shape={{ box: [LIGHT.length, 0.012, 0.022], radius: 0.005 }} tint="black" />
        <Part
          shape={{ box: [LIGHT.length - 0.02, 0.002, 0.01], radius: 0.0008 }}
          position={[0, -0.0065, 0]}
          tint="paintingGlow"
          glow
        />
      </group>
      {/* Drawn live (?finish=soft): a soft warm wash on the paint at night. */}
      {theme.finish === 'soft' && (
        <pointLight
          color={theme.palette.paintingGlow}
          intensity={0.16 * mix.desk * mix.night}
          distance={0.9}
          decay={1.5}
          position={[0, -0.2, -PAINTING.depth / 2 + 0.17]}
        />
      )}
    </group>
  )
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
      <PictureLight />
    </group>
  )
}
