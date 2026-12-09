import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { useLight } from '../light/LightContext'
import { useTheme } from '../theme/ThemeContext'
import { BACK, DESK, RIGHT } from './dims'
import { VARMBLIXT } from './Lamps'

/** The live lights: they light what moves over the bake, and the whole room in the soft render. */
export function Lights() {
  const { theme } = useTheme()
  const { mix } = useLight()
  const l = theme.lighting
  // The live lights follow the baked sun layer: daylight or moonlight.
  const sunColor = new THREE.Color(l.sun.color).multiply(mix.sun)
  const sunStrength = Math.max(sunColor.r, sunColor.g, sunColor.b)
  const sky = new THREE.Color(theme.sky).multiply(mix.sun)
  const skyStrength = Math.max(sky.r, sky.g, sky.b)
  return (
    <>
      <hemisphereLight
        args={[sky.multiplyScalar(1 / skyStrength), theme.ground, l.hemisphere * Math.max(skyStrength, 0.25)]}
      />
      <directionalLight
        color={sunColor.clone().multiplyScalar(1 / sunStrength)}
        intensity={l.sun.intensity * sunStrength}
        position={l.sun.position}
        castShadow={theme.finish !== 'baked'}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-radius={7}
        shadow-blurSamples={16}
      />
      <directionalLight color={l.fill.color} intensity={l.fill.intensity * sunStrength} position={l.fill.position} />
      {/* The lightbar washes the desk under the monitor. */}
      <pointLight
        color={l.lightbar.color}
        intensity={l.lightbar.intensity * (1 + mix.night) * (mix.lightbar > 0 ? 1 : 0)}
        distance={1.1}
        decay={2}
        position={[DESK.centerX - 0.2, DESK.top + 0.5, BACK + 0.32]}
      />
      {/* The night lamps: the VARMBLIXT, the LED strip on the wall behind the desk. */}
      <pointLight
        color={theme.palette.lampGlow}
        intensity={l.lamp * mix.lamp * mix.night}
        distance={2.4}
        decay={2}
        position={[RIGHT - 0.25, VARMBLIXT.y, VARMBLIXT.z]}
      />
      {theme.finish === 'soft' && (
        <pointLight
          color={theme.palette.ledGlow}
          intensity={l.lamp * 0.6 * mix.desk * mix.night}
          distance={1.6}
          decay={2}
          position={[DESK.centerX, DESK.top - 0.1, BACK + 0.05]}
        />
      )}
      {theme.finish === 'soft' && <SoftEnvironment />}
    </>
  )
}

/**
 * A few soft panels around the room, rendered once into an environment
 * map: light that wraps the volumes instead of hitting them from one side.
 */
function SoftEnvironment() {
  const { theme } = useTheme()
  const { mix } = useLight()
  const strength = Math.max(mix.sun.r, mix.sun.g, mix.sun.b)
  return (
    <Environment resolution={128} frames={1} environmentIntensity={0.55 * Math.max(strength, 0.1)}>
      <Lightformer
        form="rect"
        intensity={2.2}
        color="#fff3e0"
        position={[-4, 5, 4]}
        scale={[6, 6, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={0.9}
        color={theme.ground}
        position={[0, -3, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[8, 8, 1]}
      />
      <Lightformer
        form="rect"
        intensity={0.7}
        color={theme.sky}
        position={[4, 3, 4]}
        scale={[5, 4, 1]}
        target={[0, 0, 0]}
      />
    </Environment>
  )
}
