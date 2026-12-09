import { EffectComposer, N8AO, SMAA } from '@react-three/postprocessing'
import { useTheme } from '../theme/ThemeContext'

/**
 * Ambient occlusion: the soft darkening where two volumes meet (the corner,
 * under the desk, around each object), which baked scenes get for free.
 */
export function Effects() {
  const { theme } = useTheme()
  // Baked: the shadows and occlusion are already in the lightmap.
  if (theme.finish === 'baked')
    return (
      <EffectComposer multisampling={0}>
        <SMAA />
      </EffectComposer>
    )
  if (theme.finish !== 'soft') return null
  return (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={0.35} distanceFalloff={0.6} intensity={2.4} color="#2b1708" quality="high" />
      <SMAA />
    </EffectComposer>
  )
}
