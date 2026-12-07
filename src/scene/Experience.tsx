import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { EffectComposer, N8AO, SMAA } from '@react-three/postprocessing'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type ComponentRef } from 'react'
import * as THREE from 'three'
import { BakedRoom } from '../bake/BakedRoom'
import { useTheme } from '../theme/ThemeContext'
import { Chair } from './Chair'
import { Desk } from './Desk'
import { DeskSetup } from './DeskSetup'
import { BACK, DESK, MONITOR } from './dims'
import { RightWall } from './RightWall'
import { Room } from './Room'
import { Shelves } from './Shelves'
import { useView } from './view'

const BASE_AZIMUTH = -Math.PI / 4
const TARGET = new THREE.Vector3(0.05, 0.98, -0.05)

function Lights() {
  const { theme } = useTheme()
  const l = theme.lighting
  return (
    <>
      <hemisphereLight args={[theme.sky, theme.ground, l.hemisphere]} />
      <directionalLight
        color={l.sun.color}
        intensity={l.sun.intensity}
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
        shadow-radius={theme.finish === 'toon' ? 1 : 7}
        shadow-blurSamples={16}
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
  return (
    <Environment resolution={128} frames={1} environmentIntensity={0.55}>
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

/**
 * Ambient occlusion: the soft darkening where two volumes meet (the corner,
 * under the desk, around each object), which baked scenes get for free.
 */
function Effects() {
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

/** Where the camera starts, and comes back to when the visitor stands up. */
const ROOM_POSITION = new THREE.Vector3(-6, 5.4, 6)
/** Seated: square to the monitor, the page's centre in the middle. */
const SCREEN = new THREE.Vector3(MONITOR.x, MONITOR.y + 0.004, MONITOR.z + 0.01)
const SEAT_POSITION = SCREEN.clone().add(new THREE.Vector3(0, 0, 0.5))

/**
 * Isometric orthographic camera. The zoom fits the room to the viewport;
 * the visitor may turn a little and zoom in, never pan or look behind a wall.
 * Seated, the camera glides square to the monitor and zooms on the panel;
 * the controls rest until it is back in the room.
 */
function CameraRig() {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const { camera, size } = useThree()
  const { seated } = useView()
  const moving = useRef(false)
  const target = useRef(TARGET.clone())

  const roomZoom = Math.min(size.width / 5, size.height / 4.6)
  const seatZoom = Math.min(size.width / (MONITOR.width * 1.08), size.height / (MONITOR.height * 1.2))

  useEffect(() => {
    const ortho = camera as THREE.OrthographicCamera
    if (!seated && !moving.current) {
      ortho.zoom = roomZoom
      ortho.updateProjectionMatrix()
    }
    if (controls.current) {
      controls.current.minZoom = roomZoom * 0.85
      controls.current.maxZoom = roomZoom * 3.2
      controls.current.update()
    }
  }, [camera, roomZoom, seated])

  // Each change of seat starts a glide, from wherever the camera is.
  useEffect(() => {
    if (controls.current) {
      target.current.copy(controls.current.target)
      controls.current.enabled = false
    }
    moving.current = true
  }, [seated])

  useFrame((_, delta) => {
    if (!moving.current) return
    const ortho = camera as THREE.OrthographicCamera
    const goalPosition = seated ? SEAT_POSITION : ROOM_POSITION
    const goalTarget = seated ? SCREEN : TARGET
    const goalZoom = seated ? seatZoom : roomZoom
    const t = 1 - Math.exp(-delta * 4.5)
    camera.position.lerp(goalPosition, t)
    target.current.lerp(goalTarget, t)
    ortho.zoom += (goalZoom - ortho.zoom) * t
    ortho.updateProjectionMatrix()
    camera.lookAt(target.current)
    const arrived =
      camera.position.distanceTo(goalPosition) < 0.002 && Math.abs(goalZoom - ortho.zoom) < goalZoom * 0.002
    if (!arrived) return
    camera.position.copy(goalPosition)
    ortho.zoom = goalZoom
    ortho.updateProjectionMatrix()
    camera.lookAt(goalTarget)
    moving.current = false
    if (!seated && controls.current) {
      controls.current.target.copy(TARGET)
      controls.current.enabled = true
      controls.current.update()
    }
  })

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
  const { theme } = useTheme()
  return (
    <>
      <Lights />
      <CameraRig />
      {theme.finish === 'baked' && <BakedRoom />}
      {/* Baked, these only draw what moves: the cat, the live screen. */}
      <Room />
      <Desk />
      <DeskSetup />
      <Shelves />
      <Chair />
      <RightWall />
      <Effects />
    </>
  )
}
