import { useLight } from '../light/LightContext'
import { useTheme } from '../theme/ThemeContext'
import { Part } from './Part'

/** How far the bar stands from the wall, and above what it lights. */
const OUT = 0.11
const ABOVE = 0.06

/**
 * A slim black picture light, its LED strip turned down onto what hangs
 * under it: at night it lights it very faintly (the bake's desk layer).
 * In the frame of what it lights: facing +z, its top at `top`, the wall
 * at `wall`.
 */
export function PictureLight({ top, wall, length }: { top: number; wall: number; length: number }) {
  const { theme } = useTheme()
  const { mix } = useLight()
  // The arm runs from the wall plate up and out to the bar.
  const armRun = OUT - 0.006
  const armRise = 0.035
  const arm = Math.hypot(armRun, armRise)
  return (
    <group position={[0, top + ABOVE, 0]}>
      {/* Wall plate, above the bar. */}
      <Part shape={{ box: [0.05, 0.028, 0.006], radius: 0.002 }} position={[0, armRise, wall + 0.003]} tint="black" />
      {/* The arm down to the bar. */}
      <Part
        shape={{ box: [0.008, 0.006, arm], radius: 0.002 }}
        position={[0, armRise / 2, wall + armRun / 2 + 0.006]}
        rotation={[Math.atan2(armRise, armRun), 0, 0]}
        tint="black"
      />
      {/* The bar, a little turned to the wall, its strip on the underside. */}
      <group position={[0, 0, wall + OUT]} rotation={[0.45, 0, 0]}>
        <Part shape={{ box: [length, 0.012, 0.022], radius: 0.005 }} tint="black" />
        <Part
          shape={{ box: [length - 0.02, 0.002, 0.01], radius: 0.0008 }}
          position={[0, -0.0065, 0]}
          tint="paintingGlow"
          glow
        />
      </group>
      {/* Drawn live (?finish=soft): a soft warm wash at night. */}
      {theme.finish === 'soft' && (
        <pointLight
          color={theme.palette.paintingGlow}
          intensity={0.16 * mix.desk * mix.night}
          distance={0.9}
          decay={1.5}
          position={[0, -0.2, wall + 0.17]}
        />
      )}
    </group>
  )
}
