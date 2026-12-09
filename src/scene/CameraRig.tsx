import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
// three's own controls, not drei's (three-stdlib): only they zoom toward the pinch.
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { CRATE, DESK, MONITOR } from './dims'
import { CABINET } from './cabinet/dims'
import { clampTarget, freedomAt, ontoPlane, roomOutline } from './roam'
import { DOUBLE_TAP_MS, Taps } from './taps'
import { useView, type Focus } from './view'

const BASE_AZIMUTH = -Math.PI / 4
const TARGET = new THREE.Vector3(0.05, 0.98, -0.05)

/** The room is seen from far through a long lens: nearly isometric. */
const ROOM_FOV = 12
const ROOM_DIRECTION = new THREE.Vector3(-6, 5.4, 6).sub(TARGET).normalize()
/** The room's outline in the room shot: zoomed in, the frame stays inside it. */
const OUTLINE = roomOutline(TARGET, ROOM_DIRECTION)
/** Half the frame's height at a distance of 1, through the room's lens. */
const HALF_HEIGHT = Math.tan(THREE.MathUtils.degToRad(ROOM_FOV / 2))
/** Zoomed all the way in, the frame's short side still holds this much of the room. */
const CLOSEST_VIEW = 0.9
/** Below this share of the room shot's distance, a drag moves the view instead of turning it. */
const DRAG_MOVES_BELOW = 0.9
/** Back to the room shot after a double tap or double click. */
const RESET_SECONDS = 0.7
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

/** The closest the room's lens comes: CLOSEST_VIEW across the frame's short side. */
function closestDistance(aspect: number) {
  return CLOSEST_VIEW / 2 / (HALF_HEIGHT * Math.min(1, aspect))
}

/**
 * Vertical field of view that fits a width and a height seen square from
 * a distance, whatever the viewport's aspect.
 */
function fitFov(width: number, height: number, distance: number, aspect: number) {
  const vertical = 2 * Math.atan(height / 2 / distance)
  const horizontal = 2 * Math.atan(width / 2 / distance)
  return THREE.MathUtils.radToDeg(Math.max(vertical, 2 * Math.atan(Math.tan(horizontal / 2) / aspect)))
}

/** The panel, with a little desk round it. */
const seatFov = (aspect: number) => fitFov(MONITOR.width * 1.06, MONITOR.height * 1.2, SEAT_DISTANCE, aspect)
/** The crate and its records, both stacks. */
const crateFov = (aspect: number) => fitFov(0.66, 0.8, CRATE_DISTANCE, aspect)
/** The cabinet, the objects on top included. */
const cabinetFov = (aspect: number) => fitFov(0.84, 0.62, CABINET_DISTANCE, aspect)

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
 * zoom in toward the pointer or the pinch; once zoomed in, a drag moves
 * the view across the room, never out of it (see roam.ts), and a drag
 * with the right button still turns it. A double tap
 * or double click goes back to the room shot. A click on the monitor
 * carries the camera to the seat; the controls rest until it is back.
 */
export function CameraRig() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera
  const [orbit] = useState(() => {
    const orbit = new OrbitControls(camera)
    orbit.target.copy(TARGET)
    orbit.zoomToCursor = true
    orbit.enableDamping = true
    orbit.dampingFactor = 0.08
    orbit.rotateSpeed = 0.5
    orbit.zoomSpeed = 0.8
    // The right button always turns the room, zoomed in or not.
    orbit.mouseButtons.RIGHT = THREE.MOUSE.ROTATE
    orbit.minAzimuthAngle = BASE_AZIMUTH - 0.38
    orbit.maxAzimuthAngle = BASE_AZIMUTH + 0.38
    orbit.minPolarAngle = 0.78
    orbit.maxPolarAngle = 1.18
    return orbit
  })
  const controls = useRef(orbit)
  const size = useThree((state) => state.size)
  const { focus, progress } = useView()
  const aspect = size.width / size.height
  const fit = roomDistance(aspect)
  // The room shot the visitor left from, to come back to it.
  const room = useRef<Shot | null>(null)
  const move = useRef<{ from: number; to: number; start: number; seconds: number } | null>(null)
  // Where the camera went from the room, to come back from there.
  const away = useRef<Exclude<Focus, 'room'>>('desk')
  // Back to the room shot, from where the double tap found the camera.
  const reset = useRef<{
    target: THREE.Vector3
    direction: THREE.Vector3
    distance: number
    start: number
  } | null>(null)
  // Where the controls listen: the element the scene's events are connected to.
  const surface = useThree((state) => (state.events.connected as HTMLElement | undefined) ?? state.gl.domElement)
  useEffect(() => {
    orbit.connect(surface)
    return () => orbit.disconnect()
  }, [orbit, surface])
  useEffect(() => () => orbit.dispose(), [orbit])
  const inRoom = useRef(true)
  useEffect(() => {
    inRoom.current = focus === 'room'
  }, [focus])

  // Fit the room on load and on resize, keeping the visitor's angle.
  useEffect(() => {
    if (controls.current) {
      controls.current.minDistance = Math.min(closestDistance(aspect), fit * 0.32)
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
  }, [camera, fit, aspect, progress])

  // A double tap or a double click: back to the room shot. A drag, a pinch
  // or a double tap that ends on an object does not click it.
  useEffect(() => {
    const element = surface
    const taps = new Taps()
    const press = (event: PointerEvent) => ({
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
    })
    const onDown = (event: PointerEvent) => {
      if (!element.contains(event.target as Node)) return
      // A press left behind by a gesture that never ended: the controls may
      // hold it too, and would take the next finger for a second one.
      if (taps.down({ ...press(event), primary: event.isPrimary })) {
        orbit.disconnect()
        orbit.connect(element)
      }
    }
    // Heard anywhere: a press released over a label still ends.
    const onUp = (event: PointerEvent) => {
      if (taps.up(press(event)) !== 'double') return
      if (!inRoom.current || move.current || !controls.current) {
        taps.swallow = false
        return
      }
      reset.current = {
        target: controls.current.target.clone(),
        direction: camera.position.clone().sub(controls.current.target).normalize(),
        distance: camera.position.distanceTo(controls.current.target),
        start: performance.now(),
      }
      controls.current.enabled = false
    }
    const onCancel = (event: PointerEvent) => taps.cancel(event.pointerId)
    // Caught before the scene's own handlers see it.
    const onClick = (event: MouseEvent) => {
      if (!taps.swallow) return
      taps.swallow = false
      event.stopImmediatePropagation()
    }
    // Safari on iOS may still zoom the page on a double tap, touch-action or
    // not: the page then stays zoomed, and the scene, which keeps the pinch
    // for itself, cannot zoom it back out.
    let lastTouch = -Infinity
    const onTouchEnd = (event: TouchEvent) => {
      if (event.touches.length > 0 || event.changedTouches.length !== 1) {
        lastTouch = -Infinity
        return
      }
      if (event.timeStamp - lastTouch < DOUBLE_TAP_MS) {
        event.preventDefault()
        lastTouch = -Infinity
      } else lastTouch = event.timeStamp
    }
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('pointerup', onUp, true)
    window.addEventListener('pointercancel', onCancel, true)
    element.addEventListener('click', onClick, true)
    element.addEventListener('touchend', onTouchEnd, { passive: false })
    return () => {
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('pointerup', onUp, true)
      window.removeEventListener('pointercancel', onCancel, true)
      element.removeEventListener('click', onClick, true)
      element.removeEventListener('touchend', onTouchEnd)
    }
  }, [surface, camera, orbit])

  useEffect(() => {
    // Already in the room: nothing to play.
    const going = focus !== 'room'
    if (!going && progress.current === 0 && !move.current) return
    if (going) away.current = focus
    if (going && reset.current && controls.current) {
      // Leaving mid-way back to the room shot: leave from where the camera is.
      reset.current = null
      controls.current.enabled = true
    }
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
    const c = controls.current
    if (c.enabled) c.update()
    if (!m && reset.current && c) {
      const r = reset.current
      const t = Math.min(1, (performance.now() - r.start) / (RESET_SECONDS * 1000))
      const e = easeInOut(t)
      const direction = r.direction.clone().lerp(ROOM_DIRECTION, e).normalize()
      c.target.copy(r.target).lerp(TARGET, e)
      const distance = Math.exp(THREE.MathUtils.lerp(Math.log(r.distance), Math.log(fit), e))
      camera.position.copy(c.target).addScaledVector(direction, distance)
      camera.lookAt(c.target)
      if (t === 1) {
        reset.current = null
        c.enabled = true
        c.update()
      }
    }
    if (!m) {
      if (c.enabled) {
        // Once the controls have moved: keep the view on the room.
        ontoPlane(c.target, camera.position, TARGET, ROOM_DIRECTION)
        const moved = clampTarget(c.target, {
          center: TARGET,
          direction: ROOM_DIRECTION,
          outline: OUTLINE,
          distance: camera.position.distanceTo(c.target),
          fit,
          halfHeight: HALF_HEIGHT,
          aspect,
        })
        camera.position.add(moved)
        const distance = camera.position.distanceTo(c.target)
        // Zoomed in, a drag moves the view; from the room shot, it turns it.
        const drag = distance < fit * DRAG_MOVES_BELOW && freedomAt(distance, fit) > 0
        c.touches.ONE = drag ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE
        c.mouseButtons.LEFT = drag ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE
      }
      fitDepth(camera, camera.position.distanceTo(c.target))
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

  return null
}
