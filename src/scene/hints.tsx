import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { useLight } from '../light/LightContext'
import { EXPORTING, param } from '../params'
import { useView } from './view'

/**
 * What in the room answers a click or a tap, and how the room says so
 * without a word (no instructions on the page, decided 2026-12-08): a
 * glint sweeps over each of these objects, like over something new. They
 * greet the visitor one by one once the room is up, then one of them
 * glints whenever the visitor has done nothing for a while. Under the
 * mouse, the object lights up a little. Once used, an object stops
 * glinting, remembered in localStorage. Chosen by Thibaut on 2026-12-09,
 * over small taped dots by the objects.
 */
export type HintId = 'monitor' | 'records' | 'cabinet' | 'lamp' | 'lightbar' | 'badge'

/** The order they greet the visitor in. */
const IDS: HintId[] = ['monitor', 'records', 'cabinet', 'lamp', 'lightbar', 'badge']

/** Where the objects already used are remembered. ?hints-reset forgets them. */
const TRIED = 'desktop:tried'

/** How long one glint takes to cross an object, in seconds. */
const SWEEP_SECONDS = 1.1
/** After the room appears, the greeting waits this long, then one object every GREET_GAP. */
const GREET_DELAY = 1.6
const GREET_GAP = 0.45
/** Without a click, a tap or a scroll for this long, the next untried object glints. */
const IDLE_SECONDS = 7

/**
 * Dev, for captures: ?hints-hold=0 holds every glint at that point of its
 * sweep, from -1.25 (before the object) to 1.25 (past it).
 */
const HOLD = import.meta.env.DEV && param('hints-hold') !== null ? Number(param('hints-hold')) : null

function readTried(): Set<HintId> {
  try {
    if (param('hints-reset') !== null) localStorage.removeItem(TRIED)
    const stored = JSON.parse(localStorage.getItem(TRIED) ?? '[]') as unknown
    return new Set(Array.isArray(stored) ? stored.filter((id): id is HintId => IDS.includes(id)) : [])
  } catch {
    return new Set()
  }
}

/* ---------- The overlay drawn over an object ---------- */

/*
 * Added light, drawn over the object's own faces: it works the same over
 * the soft render and over the bake, without touching the lightmaps.
 */
const overlayVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormal;
  void main() {
    // A hair out along the normal: over the baked room's copy of the same faces.
    vec4 world = modelMatrix * vec4(position + normal * 0.001, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const overlayFragment = /* glsl */ `
  uniform float sweep;
  uniform float glow;
  uniform float strength;
  uniform vec3 center;
  uniform float radius;
  varying vec3 vWorld;
  varying vec3 vNormal;
  // Across the screen from the lower left to the upper right, seen from the room's camera.
  const vec3 ACROSS = vec3(0.62, 0.48, 0.62);
  void main() {
    vec3 toCamera = normalize(cameraPosition - vWorld);
    float rim = pow(1.0 - abs(dot(normalize(vNormal), toCamera)), 2.0);
    float along = dot(vWorld - center, ACROSS) / radius;
    // A glint: a bright stripe, and a thin one just behind it.
    float band = sweep > -2.0
      ? exp(-pow((along - sweep) / 0.075, 2.0)) + 0.6 * exp(-pow((along - sweep + 0.2) / 0.03, 2.0))
      : 0.0;
    float light = band * (0.5 + 0.35 * rim) + glow * (0.06 + 0.3 * rim);
    gl_FragColor = vec4(vec3(1.0, 0.96, 0.88) * light * strength, 1.0);
  }
`

interface Target {
  material: THREE.ShaderMaterial
  /** When its glint started (performance.now(), in seconds), or null. */
  sweepStart: number | null
  hovered: boolean
  /** Its bounding sphere is measured on the first frame it is drawn. */
  measured: boolean
  group: THREE.Object3D | null
}

function overlayMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      sweep: { value: -3 },
      glow: { value: 0 },
      strength: { value: 1 },
      center: { value: new THREE.Vector3() },
      radius: { value: 1 },
    },
    vertexShader: overlayVertex,
    fragmentShader: overlayFragment,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    visible: false,
  })
}

/* ---------- State ---------- */

interface HintsState {
  tried: Set<HintId>
  /** The visitor used it: it stops glinting. */
  markUsed: (id: HintId) => void
  targets: Record<HintId, Target>
}

const HintsContext = createContext<HintsState | null>(null)

/** Whether the room is on screen: the loader has handed over. */
function useRoomShown() {
  const [shown, setShown] = useState(() => !document.documentElement.classList.contains('is-room-hidden'))
  useEffect(() => {
    if (shown) return
    const root = document.documentElement
    const observer = new MutationObserver(() => {
      if (!root.classList.contains('is-room-hidden')) setShown(true)
    })
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [shown])
  return shown
}

export function HintsProvider({ children }: { children: ReactNode }) {
  const [tried, setTried] = useState(readTried)
  const { focus } = useView()
  const roomShown = useRoomShown()
  const targets = useMemo(
    () =>
      Object.fromEntries(
        IDS.map((id) => [
          id,
          { material: overlayMaterial(), sweepStart: null, hovered: false, measured: false, group: null },
        ]),
      ) as Record<HintId, Target>,
    [],
  )

  const markUsed = useCallback((id: HintId) => {
    setTried((current) => {
      if (current.has(id)) return current
      const next = new Set(current).add(id)
      try {
        localStorage.setItem(TRIED, JSON.stringify([...next]))
      } catch {
        // Storage refused (private browsing): the hint only stops for this visit.
      }
      return next
    })
  }, [])

  // The schedule: the greeting once the room is up, then a reminder each
  // time the visitor has done nothing for a while. Only in the room.
  const untried = useRef<HintId[]>([])
  useEffect(() => void (untried.current = IDS.filter((id) => !tried.has(id))), [tried])
  const active = roomShown && focus === 'room' && !EXPORTING && HOLD === null
  const greeted = useRef(false)
  useEffect(() => {
    if (!active) return
    const timers: number[] = []
    const sweep = (id: HintId, delay: number) =>
      timers.push(window.setTimeout(() => void (targets[id].sweepStart = performance.now() / 1000), delay * 1000))
    if (!greeted.current) {
      greeted.current = true
      untried.current.forEach((id, i) => sweep(id, GREET_DELAY + i * GREET_GAP))
    }
    let next = 0
    let idle = 0
    const restart = () => {
      window.clearTimeout(idle)
      idle = window.setTimeout(function remind() {
        const ids = untried.current
        if (!ids.length) return
        sweep(ids[next++ % ids.length], 0)
        idle = window.setTimeout(remind, IDLE_SECONDS * 1000)
      }, IDLE_SECONDS * 1000)
    }
    restart()
    window.addEventListener('pointerdown', restart)
    window.addEventListener('wheel', restart, { passive: true })
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      window.clearTimeout(idle)
      window.removeEventListener('pointerdown', restart)
      window.removeEventListener('wheel', restart)
    }
  }, [active, targets])

  useEffect(() => () => Object.values(targets).forEach((target) => target.material.dispose()), [targets])

  const value = useMemo(() => ({ tried, markUsed, targets }), [tried, markUsed, targets])
  return <HintsContext.Provider value={value}>{children}</HintsContext.Provider>
}

function useHints() {
  const hints = useContext(HintsContext)
  if (!hints) throw new Error('useHints outside HintsProvider')
  return hints
}

/* ---------- In the scene ---------- */

/** The overlay material of the object a part belongs to, for Part. */
const HintGroupContext = createContext<THREE.ShaderMaterial | null>(null)

// eslint-disable-next-line react-refresh/only-export-components
export function useHintOverlay() {
  return useContext(HintGroupContext)
}

/** Overlays never take the pointer: the object's own targets do. */
// eslint-disable-next-line react-refresh/only-export-components
export const noRaycast = () => null

/** Wraps the parts of an object that answers the pointer: they get its overlay. */
export function Hint({ id, children }: { id: HintId; children: ReactNode }) {
  const { targets } = useHints()
  const target = targets[id]
  return (
    <group ref={(node) => void (target.group = node)}>
      <HintGroupContext.Provider value={EXPORTING ? null : target.material}>{children}</HintGroupContext.Provider>
    </group>
  )
}

/**
 * Calls to add to an object's own handlers: the mouse over it lights it
 * up a little, and using it ends its glints.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useHintTarget(id: HintId) {
  const { targets, markUsed } = useHints()
  const target = targets[id]
  return useMemo(
    () => ({
      over: (event: ThreeEvent<PointerEvent>) => {
        if (event.pointerType === 'mouse') target.hovered = true
      },
      out: () => void (target.hovered = false),
      used: () => {
        target.hovered = false
        markUsed(id)
      },
    }),
    [target, markUsed, id],
  )
}

const sphere = new THREE.Sphere()
const box = new THREE.Box3()

/** Runs the glints and the glow under the mouse, every frame. */
export function HintsDriver() {
  const { targets, tried } = useHints()
  const { focus } = useView()
  const { mix } = useLight()
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1)
    const now = performance.now() / 1000
    for (const id of IDS) {
      const target = targets[id]
      const { uniforms } = target.material
      if (!target.measured && target.group) {
        box.setFromObject(target.group)
        if (!box.isEmpty()) {
          box.getBoundingSphere(sphere)
          uniforms.center.value.copy(sphere.center)
          uniforms.radius.value = Math.max(sphere.radius, 0.05)
          target.measured = true
        }
      }
      // From one side of the object to the other, a little past both.
      let sweep = -3
      if (target.sweepStart !== null) {
        const t = (now - target.sweepStart) / SWEEP_SECONDS
        if (t >= 1) target.sweepStart = null
        else sweep = -1.25 + 2.5 * t
      }
      if (tried.has(id)) sweep = -3
      else if (HOLD !== null) sweep = HOLD
      uniforms.sweep.value = sweep
      const glow = target.hovered && focus === 'room' ? 1 : 0
      uniforms.glow.value = THREE.MathUtils.damp(uniforms.glow.value, glow, 10, delta)
      // Softer at night: white light added in the dark reads as a lamp.
      uniforms.strength.value = mix.night ? 0.55 : 1
      target.material.visible = sweep > -2 || uniforms.glow.value > 0.005
    }
  })
  return null
}
