import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { EffectComposer, N8AO, SMAA } from '@react-three/postprocessing'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type ComponentRef } from 'react'
import * as THREE from 'three'
import { BakedRoom } from '../bake/BakedRoom'
import { useLight } from '../light/LightContext'
import { useTheme } from '../theme/ThemeContext'
import { Chair } from './Chair'
import { Desk } from './Desk'
import { DeskSetup } from './DeskSetup'
import { BACK, CRATE, DESK, MONITOR, RIGHT } from './dims'
import { Lamps, VARMBLIXT } from './Lamps'
import { RightWall } from './RightWall'
import { SkateDecks } from './SkateDecks'
import { CABINET, GameCabinet } from './GameCabinet'
import { Room } from './Room'
import { Painting } from './Painting'
import { Shelves } from './Shelves'
import { useView, type Focus } from './view'
import { Vinyls } from './Vinyls'

const BASE_AZIMUTH = -Math.PI / 4
const TARGET = new THREE.Vector3(0.05, 0.98, -0.05)

function Lights() {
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

/** The room is seen from far through a long lens: nearly isometric. */
const ROOM_FOV = 12
const ROOM_DIRECTION = new THREE.Vector3(-6, 5.4, 6).sub(TARGET).normalize()
/** Seated: eyes 55 cm from the panel, square to it. */
const SCREEN = new THREE.Vector3(MONITOR.x, MONITOR.y + 0.004, MONITOR.z + 0.01)
const SEAT_DISTANCE = 0.55
const SIT_SECONDS = 2.2
/** On a touch screen, close to the record crate: from the front left, a little above. */
// Aimed below the crate's middle: it sits in the upper part of the screen, clear of the label.
const CRATE_TARGET = new THREE.Vector3(CRATE.x - 0.03, DESK.top + 0.08, CRATE.z)
const CRATE_DISTANCE = 1.5
const STAND_SECONDS = 1.8
/**
 * In front of the game cabinet, a little from the desk's side and above:
 * its niche and the objects on top fill the screen. Aimed low, so the
 * cabinet sits above the label.
 */
const CABINET_TARGET = new THREE.Vector3(CABINET.front + 0.06, CABINET.shelf + 0.07, CABINET.z)
const CABINET_DISTANCE = 1.45

/** Distance that fits the room in the viewport at ROOM_FOV. */
function roomDistance(aspect: number) {
  const half = Math.tan(THREE.MathUtils.degToRad(ROOM_FOV / 2))
  return Math.max(4.6 / 2 / half, 5 / 2 / (half * aspect))
}

/** Vertical field of view that fits the panel, with a little desk round it. */
function seatFov(aspect: number) {
  const vertical = 2 * Math.atan((MONITOR.height * 1.2) / 2 / SEAT_DISTANCE)
  const horizontal = 2 * Math.atan((MONITOR.width * 1.06) / 2 / SEAT_DISTANCE)
  return THREE.MathUtils.radToDeg(Math.max(vertical, 2 * Math.atan(Math.tan(horizontal / 2) / aspect)))
}

/** Vertical field of view that fits the crate and its records, both stacks. */
function crateFov(aspect: number) {
  const vertical = 2 * Math.atan(0.8 / 2 / CRATE_DISTANCE)
  const horizontal = 2 * Math.atan(0.66 / 2 / CRATE_DISTANCE)
  return THREE.MathUtils.radToDeg(Math.max(vertical, 2 * Math.atan(Math.tan(horizontal / 2) / aspect)))
}

/** Vertical field of view that fits the cabinet, the objects on top included. */
function cabinetFov(aspect: number) {
  const vertical = 2 * Math.atan(0.62 / 2 / CABINET_DISTANCE)
  const horizontal = 2 * Math.atan(0.84 / 2 / CABINET_DISTANCE)
  return THREE.MathUtils.radToDeg(Math.max(vertical, 2 * Math.atan(Math.tan(horizontal / 2) / aspect)))
}

interface Shot {
  target: THREE.Vector3
  azimuth: number
  elevation: number
  distance: number
  fov: number
}

function shotOf(camera: THREE.PerspectiveCamera, target: THREE.Vector3): Shot {
  const offset = camera.position.clone().sub(target)
  const distance = offset.length()
  return {
    target: target.clone(),
    azimuth: Math.atan2(offset.x, offset.z),
    elevation: Math.asin(offset.y / distance),
    distance,
    fov: camera.fov,
  }
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * Places the camera between the room shot (p = 0) and the seat (p = 1).
 * The lens widens as the camera closes in, at a steady rate of zoom; the
 * camera swings round to face the monitor and stays high over the chair
 * until the very end, then drops to eye level.
 */
function frame(camera: THREE.PerspectiveCamera, room: Shot, seat: Shot, p: number) {
  const target = room.target.clone().lerp(seat.target, p)
  const azimuth = THREE.MathUtils.lerp(room.azimuth, seat.azimuth, p)
  const elevation = seat.elevation + (room.elevation - seat.elevation) * (1 - p ** 4)
  const distance = Math.exp(THREE.MathUtils.lerp(Math.log(room.distance), Math.log(seat.distance), p))
  camera.fov = THREE.MathUtils.lerp(room.fov, seat.fov, p)
  camera.updateProjectionMatrix()
  camera.position.set(
    target.x + Math.sin(azimuth) * Math.cos(elevation) * distance,
    target.y + Math.sin(elevation) * distance,
    target.z + Math.cos(azimuth) * Math.cos(elevation) * distance,
  )
  camera.lookAt(target)
}

/**
 * Keeps the depth range tight round what the camera looks at: from across
 * the room a near plane at 5 cm leaves the depth buffer too coarse, and
 * the prints on the mat or the tower flicker through their surfaces.
 */
function fitDepth(camera: THREE.PerspectiveCamera, distance: number) {
  const near = Math.max(0.02, distance * 0.05)
  const far = distance + 8
  if (Math.abs(camera.near - near) < near * 0.01 && camera.far === far) return
  camera.near = near
  camera.far = far
  camera.updateProjectionMatrix()
}

/**
 * Nearly isometric camera on the room: the visitor may turn a little and
 * zoom in, never pan or look behind a wall. A click on the monitor carries
 * the camera to the seat; the controls rest until it is back.
 */
function CameraRig() {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera
  const size = useThree((state) => state.size)
  const { focus, progress } = useView()
  const aspect = size.width / size.height
  const fit = roomDistance(aspect)
  // The room shot the visitor left from, to come back to it.
  const room = useRef<Shot | null>(null)
  const move = useRef<{ from: number; to: number; start: number; seconds: number } | null>(null)
  // Where the camera went from the room, to come back from there.
  const away = useRef<Exclude<Focus, 'room'>>('desk')

  // Fit the room on load and on resize, keeping the visitor's angle.
  useEffect(() => {
    if (controls.current) {
      controls.current.minDistance = fit * 0.32
      controls.current.maxDistance = fit * 1.15
    }
    if (progress.current > 0 || move.current) return
    const target = controls.current?.target ?? TARGET
    const offset = camera.position.clone().sub(target)
    if (offset.lengthSq() < 1e-6) offset.copy(ROOM_DIRECTION)
    camera.position.copy(target).add(offset.normalize().multiplyScalar(fit))
    camera.fov = ROOM_FOV
    camera.updateProjectionMatrix()
    controls.current?.update()
  }, [camera, fit, progress])

  useEffect(() => {
    // Already in the room: nothing to play.
    const going = focus !== 'room'
    if (!going && progress.current === 0 && !move.current) return
    if (going) away.current = focus
    if (going && progress.current === 0 && controls.current) room.current = shotOf(camera, controls.current.target)
    if (controls.current) controls.current.enabled = false
    move.current = {
      from: progress.current,
      to: going ? 1 : 0,
      start: performance.now(),
      seconds: going ? SIT_SECONDS : STAND_SECONDS,
    }
  }, [focus, camera, progress])

  useFrame(() => {
    const m = move.current
    if (!m) {
      fitDepth(camera, camera.position.distanceTo(controls.current?.target ?? TARGET))
      return
    }
    const roomShot = room.current ?? { ...shotOf(camera, TARGET), fov: ROOM_FOV, distance: fit }
    const closeShot: Shot =
      away.current === 'desk'
        ? { target: SCREEN, azimuth: 0, elevation: 0, distance: SEAT_DISTANCE, fov: seatFov(aspect) }
        : away.current === 'crate'
          ? { target: CRATE_TARGET, azimuth: -0.95, elevation: 0.5, distance: CRATE_DISTANCE, fov: crateFov(aspect) }
          : {
              target: CABINET_TARGET,
              azimuth: -1.22,
              elevation: 0.32,
              distance: CABINET_DISTANCE,
              fov: cabinetFov(aspect),
            }
    const t = Math.min(1, (performance.now() - m.start) / (m.seconds * 1000))
    progress.current = m.from + (m.to - m.from) * easeInOut(t)
    frame(camera, roomShot, closeShot, progress.current)
    fitDepth(camera, camera.position.distanceTo(closeShot.target))
    if (t < 1) return
    move.current = null
    if (m.to === 0 && controls.current) {
      progress.current = 0
      controls.current.target.copy(roomShot.target)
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
      <SkateDecks />
      <Painting />
      <Chair />
      <RightWall />
      <GameCabinet />
      <Vinyls />
      <Lamps />
      <Effects />
    </>
  )
}
