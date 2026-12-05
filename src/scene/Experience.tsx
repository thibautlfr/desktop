import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, useRef, type ComponentRef } from 'react'
import * as THREE from 'three'
import { useTheme } from '../theme/ThemeContext'
import { Chair } from './Chair'
import { Desk } from './Desk'
import { DeskSetup } from './DeskSetup'
import { BACK, DESK } from './dims'
import { RightWall } from './RightWall'
import { Room } from './Room'
import { Shelves } from './Shelves'

const BASE_AZIMUTH = -Math.PI / 4
const TARGET = new THREE.Vector3(0.05, 0.92, -0.05)

function Lights() {
  const { theme } = useTheme()
  const l = theme.lighting
  return (
    <>
      <hemisphereLight args={[l.hemisphere.sky, l.hemisphere.ground, l.hemisphere.intensity]} />
      <directionalLight
        color={l.sun.color}
        intensity={l.sun.intensity}
        position={l.sun.position}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-radius={theme.material === 'toon' ? 1 : 4}
      />
      <directionalLight color={l.fill.color} intensity={l.fill.intensity} position={l.fill.position} />
      {/* The lightbar washes the desk under the monitor. */}
      <pointLight
        color={l.lightbar.color}
        intensity={l.lightbar.intensity}
        distance={1.1}
        decay={2}
        position={[DESK.centerX - 0.2, DESK.top + 0.5, BACK + 0.32]}
      />
    </>
  )
}

/**
 * Isometric orthographic camera. The zoom fits the room to the viewport;
 * the visitor may turn a little and zoom in, never pan or look behind a wall.
 */
function CameraRig() {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const { camera, size } = useThree()

  useEffect(() => {
    const fit = Math.min(size.width / 4.6, size.height / 3.9)
    const ortho = camera as THREE.OrthographicCamera
    ortho.zoom = fit
    ortho.updateProjectionMatrix()
    if (controls.current) {
      controls.current.minZoom = fit * 0.85
      controls.current.maxZoom = fit * 3.2
      controls.current.update()
    }
  }, [camera, size.width, size.height])

  return (
    <OrbitControls
      ref={controls}
      target={TARGET}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.5}
      zoomSpeed={0.8}
      minAzimuthAngle={BASE_AZIMUTH - 0.38}
      maxAzimuthAngle={BASE_AZIMUTH + 0.38}
      minPolarAngle={0.78}
      maxPolarAngle={1.18}
    />
  )
}

export function Experience() {
  return (
    <>
      <Lights />
      <CameraRig />
      <Room />
      <Desk />
      <DeskSetup />
      <Shelves />
      <Chair />
      <RightWall />
    </>
  )
}
