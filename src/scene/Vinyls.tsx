import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RECORDS } from '../data/records'
import { BACK, CRATE, DESK, TURNTABLE } from './dims'
import { Hint, useHintTarget } from './hints'
import { Live, Part } from './Part'
import { usePlayer } from './player'
import { useView } from './view'

/**
 * The record player on the free right end of the desk, and a crate of
 * Thibaut's favourite albums beside it (src/data/records.ts). Thibaut has
 * no record player: this one is generic, no real product.
 *
 * A click on a record in the crate takes it out: the sleeve leans on the
 * wall behind the turntable, the disc lies on the platter, the arm swings
 * over and the 30 s Deezer preview plays. A click on it again, or the end
 * of the preview, puts it back.
 */

const TOP = DESK.top

/** The turntable: its centre on the desk. */
const DECK = {
  x: TURNTABLE.x,
  z: TURNTABLE.z,
  width: 0.42,
  depth: 0.34,
  /** Top of the plinth above the desk. */
  plinth: 0.09,
}
/** The platter's centre, from the turntable's centre. */
const PLATTER = { x: TURNTABLE.platterX, z: 0.005, radius: 0.152, height: 0.022 }
/** The arm's pivot, from the turntable's centre, and its swing. */
const ARM = { x: 0.15, z: -0.1, height: 0.043, length: 0.205, play: -0.58 }

const SLEEVE = 0.315
const DISC = 0.15
/**
 * The records lean back against the crate's back wall, each on the one
 * behind it. Dug through, the ones in front of the record under the
 * pointer fall forward against the front wall: the crate is wide enough
 * for both stacks, and the gap between them shows the cover.
 */
const LEAN_BACK = 0.25
const LEAN_FORWARD = 0.3
/** From one sleeve to the next, across the stack. */
const STACK = 0.0065

/** Seconds from the crate to the stylus down, and how far through the record the move ends. */
const DECK_SECONDS = 2.2
const MOVE_END = 1
const ARM_END = 1.45
const SPIN = (33.333 / 60) * Math.PI * 2

const recordY = TOP + DECK.plinth + PLATTER.height + 0.003 + 0.001

/* ---------- Poses ---------- */

interface Pose {
  position: THREE.Vector3
  quaternion: THREE.Quaternion
}

const X = new THREE.Vector3(1, 0, 0)
const Y = new THREE.Vector3(0, 1, 0)
const Z = new THREE.Vector3(0, 0, 1)
const axisAngle = (axis: THREE.Vector3, angle: number) => new THREE.Quaternion().setFromAxisAngle(axis, angle)

/** A sleeve faces +z in its own frame: turned to face the room's left, in the crate. */
const FACE_LEFT = axisAngle(Y, -Math.PI / 2)
/** A disc lies flat in its own frame: stood up in its sleeve. */
const STAND_UP = axisAngle(X, Math.PI / 2)

const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * Where a record stands in the crate, from leaning back (fall 0) to fallen
 * forward (fall 1), maybe lifted. The sleeve at each end of a stack rests
 * on the wall's top edge, the others on it: none goes through a wall.
 */
function cratePose(index: number, fall: number, lift: number): Pose {
  const left = CRATE.x - CRATE.width / 2 + CRATE.wall
  const right = CRATE.x + CRATE.width / 2 - CRATE.wall
  const wall = CRATE.height - CRATE.wall
  const back = right - wall * Math.tan(LEAN_BACK) - 0.004 - (RECORDS.length - 1 - index) * (STACK / Math.cos(LEAN_BACK))
  const front = left + wall * Math.tan(LEAN_FORWARD) + 0.004 + index * (STACK / Math.cos(LEAN_FORWARD))
  const f = smooth(fall)
  const lean = THREE.MathUtils.lerp(-LEAN_BACK, LEAN_FORWARD, f)
  const bottom = new THREE.Vector3(THREE.MathUtils.lerp(back, front, f), TOP + CRATE.wall, CRATE.z)
  const tilt = axisAngle(Z, lean)
  const up = new THREE.Vector3(0, SLEEVE / 2 + lift, 0).applyQuaternion(tilt)
  return { position: bottom.add(up), quaternion: tilt.multiply(FACE_LEFT) }
}

/** The sleeve of the record playing, leaning on the wall behind the turntable. */
const LEANING: Pose = (() => {
  const tilt = -0.1
  const bottom = new THREE.Vector3(DECK.x + PLATTER.x, TOP, BACK + 0.04)
  const up = new THREE.Vector3(0, SLEEVE / 2, 0).applyQuaternion(axisAngle(X, tilt))
  return { position: bottom.add(up), quaternion: axisAngle(X, tilt) }
})()

/**
 * Over its spot, out in front of the VARMBLIXT that hangs above it: the
 * sleeve comes down and back from there to lean on the wall.
 */
const ABOVE_WALL: Pose = {
  position: LEANING.position.clone().add(new THREE.Vector3(0, 0.2, 0.26)),
  quaternion: new THREE.Quaternion(),
}

const ON_PLATTER: Pose = {
  position: new THREE.Vector3(DECK.x + PLATTER.x, recordY, DECK.z + PLATTER.z),
  quaternion: new THREE.Quaternion(),
}

/** Blends key poses, each held at its time, easing in and out between them. */
function along(keys: [number, Pose][], t: number, out: THREE.Object3D) {
  let i = 0
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++
  const [t0, a] = keys[i]
  const [t1, b] = keys[i + 1]
  const s = smooth(THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1))
  out.position.lerpVectors(a.position, b.position, s)
  out.quaternion.slerpQuaternions(a.quaternion, b.quaternion, s)
}

const lifted = (pose: Pose, height: number): Pose => ({
  position: pose.position.clone().add(new THREE.Vector3(0, height, 0)),
  quaternion: pose.quaternion,
})

/* ---------- Turntable ---------- */

function Turntable({ arm }: { arm: React.RefObject<THREE.Group | null> }) {
  const top = DECK.plinth
  return (
    <group position={[DECK.x, TOP, DECK.z]}>
      {/* Feet and plinth. */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <Part
            key={`${sx}${sz}`}
            shape={{ cylinder: [0.022, 0.024, 0.016, 20] }}
            position={[sx * (DECK.width / 2 - 0.04), 0.008, sz * (DECK.depth / 2 - 0.04)]}
            tint="black"
          />
        )),
      )}
      <Part
        shape={{ box: [DECK.width, top - 0.015, DECK.depth], radius: 0.014 }}
        position={[0, 0.015 + (top - 0.015) / 2, 0]}
        tint="turntable"
      />
      {/* Platter, its rubber mat and the spindle. */}
      <group position={[PLATTER.x, top, PLATTER.z]}>
        <Part shape={{ cylinder: [PLATTER.radius, PLATTER.radius - 0.002, PLATTER.height, 64] }} position={[0, PLATTER.height / 2, 0]} tint="chrome" />
        <Part shape={{ cylinder: [0.146, 0.146, 0.003, 64] }} position={[0, PLATTER.height + 0.0015, 0]} tint="black" />
        <Part shape={{ cylinder: [0.0035, 0.0035, 0.03, 10] }} position={[0, PLATTER.height + 0.012, 0]} tint="chrome" />
      </group>
      {/* Start button and the 33 / 45 switches, front left. */}
      <Part shape={{ box: [0.04, 0.008, 0.026], radius: 0.003 }} position={[-0.165, top + 0.004, 0.148]} tint="blackSoft" />
      {[0, 1].map((i) => (
        <Part
          key={i}
          shape={{ cylinder: [0.008, 0.008, 0.006, 16] }}
          position={[-0.12 + i * 0.024, top + 0.003, 0.152]}
          tint="black"
        />
      ))}
      {/* Pitch slider, right of the platter. */}
      <Part shape={{ box: [0.012, 0.003, 0.07], radius: 0.0015 }} position={[0.175, top + 0.0015, 0.09]} tint="black" />
      <Part shape={{ box: [0.022, 0.008, 0.012], radius: 0.002 }} position={[0.175, top + 0.004, 0.09]} tint="chrome" />
      {/* Arm base and rest. */}
      <Part shape={{ cylinder: [0.032, 0.034, 0.012, 28] }} position={[ARM.x, top + 0.006, ARM.z]} tint="blackSoft" />
      <Part shape={{ cylinder: [0.011, 0.012, ARM.height, 16] }} position={[ARM.x, top + ARM.height / 2, ARM.z]} tint="chrome" />
      <Part shape={{ cylinder: [0.005, 0.005, 0.034, 10] }} position={[ARM.x + 0.012, top + 0.017, ARM.z + 0.17]} tint="black" />
      <Live>
        <group ref={arm} position={[ARM.x, top + ARM.height, ARM.z]}>
          <Tonearm />
        </group>
      </Live>
    </group>
  )
}

/** The arm, pointing at +z from its pivot: tube, counterweight, headshell. */
function Tonearm() {
  return (
    <group>
      <Part shape={{ sphere: [0.012, 16] }} tint="chrome" />
      <Part
        shape={{ cylinder: [0.0042, 0.0042, ARM.length - 0.01, 12] }}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, (ARM.length - 0.01) / 2]}
        tint="chrome"
      />
      <Part
        shape={{ cylinder: [0.016, 0.016, 0.034, 20] }}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, -0.035]}
        tint="black"
      />
      {/* Headshell, turned in a little, the cartridge under it, the finger lift. */}
      <group position={[0, -0.002, ARM.length]} rotation={[0, -0.35, 0]}>
        <Part shape={{ box: [0.02, 0.005, 0.042], radius: 0.002 }} tint="black" />
        <Part shape={{ box: [0.014, 0.012, 0.022], radius: 0.002 }} position={[0, -0.008, 0.004]} tint="keycapAccent" />
        <Part shape={{ box: [0.022, 0.002, 0.006], radius: 0.001 }} position={[0.016, 0.002, 0.014]} tint="chrome" />
      </group>
    </group>
  )
}

/* ---------- Crate ---------- */

function Crate() {
  const { width: w, depth: d, height: h, wall } = CRATE
  return (
    <group position={[CRATE.x, TOP, CRATE.z]}>
      <Part shape={{ box: [w, wall, d], radius: 0.003 }} position={[0, wall / 2, 0]} tint="crate" />
      {[-1, 1].map((side) => (
        <Part
          key={`x${side}`}
          shape={{ box: [wall, h, d], radius: 0.003 }}
          position={[side * (w / 2 - wall / 2), h / 2, 0]}
          tint="crate"
        />
      ))}
      {[-1, 1].map((side) => (
        <group key={`z${side}`} position={[0, h / 2, side * (d / 2 - wall / 2)]}>
          <Part shape={{ box: [w - 2 * wall, h, wall], radius: 0.003 }} tint="crate" />
          {/* Hand hole. */}
          <Part
            shape={{ box: [w * 0.45, 0.026, wall + 0.001], radius: 0.006 }}
            position={[0, h / 2 - 0.035, 0]}
            tint="black"
          />
        </group>
      ))}
    </group>
  )
}

/**
 * An invisible volume over the crate. A sleeve shows only its edge above
 * the others, too thin to aim at from across the room: the pointer's place
 * along the crate picks the record instead, front to back, and the records
 * in front of it fall forward to show its cover.
 */
const DIG = {
  from: CRATE.x - CRATE.width / 2 - 0.06,
  to: CRATE.x + CRATE.width / 2,
  height: SLEEVE + 0.1,
}

/** A finger, or a pen, or a screen that cannot hover at all. */
function byTouch(event: ThreeEvent<PointerEvent>) {
  return event.pointerType !== 'mouse' || window.matchMedia('(hover: none)').matches
}

function DigVolume() {
  const { toggle, hover, hovered, flip } = usePlayer()
  const { focus, browse, stand } = useView()
  const hint = useHintTarget('records')
  // A mouse digs by hovering and plays on click. A finger has no hover: a
  // tap brings the camera to the crate, where the label's arrows flip
  // through it; a tap on the crate then plays the record shown.
  const touch = useRef(false)
  // Back in the room, a finger leaves nothing dug out.
  useEffect(() => {
    if (focus === 'room' && touch.current) hover(null)
  }, [focus, hover])
  const pick = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    const along = (event.point.x - DIG.from) / (DIG.to - DIG.from)
    return THREE.MathUtils.clamp(Math.floor(along * RECORDS.length), 0, RECORDS.length - 1)
  }
  return (
    <mesh
      position={[(DIG.from + DIG.to) / 2, TOP + DIG.height / 2, CRATE.z]}
      onPointerDown={(event) => void (touch.current = byTouch(event))}
      onPointerMove={(event) => {
        if (byTouch(event) || focus !== 'room') return
        event.stopPropagation()
        hover(pick(event))
        hint.over(event)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={(event) => {
        if (byTouch(event) || focus !== 'room') return
        hover(null)
        hint.out()
        document.body.style.cursor = ''
      }}
      onClick={(event) => {
        event.stopPropagation()
        hint.used()
        if (focus === 'crate') {
          if (hovered !== null) toggle(hovered)
          stand()
        } else if (touch.current) {
          flip(0)
          browse()
        } else toggle(pick(event))
      }}
    >
      <boxGeometry args={[DIG.to - DIG.from, DIG.height, CRATE.depth]} />
      <meshBasicMaterial visible={false} />
    </mesh>
  )
}

/* ---------- Records ---------- */

function Record({
  index,
  group,
  disc,
  spin,
}: {
  index: number
  group: (node: THREE.Group | null) => void
  disc: (node: THREE.Group | null) => void
  spin: (node: THREE.Group | null) => void
}) {
  const { toggle } = usePlayer()
  // In the crate the dig volume takes the pointer first: this is the record
  // on the turntable, its disc or its sleeve against the wall.
  const over = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    document.body.style.cursor = 'pointer'
  }
  const out = () => void (document.body.style.cursor = '')
  const click = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    toggle(index)
  }
  const handlers = { onPointerOver: over, onPointerOut: out, onClick: click }
  return (
    <>
      <group ref={group} {...handlers}>
        <Part shape={{ box: [SLEEVE, SLEEVE, 0.004], radius: 0.0012 }} tint="#1d1b22" />
        <Part
          shape={{ plane: [SLEEVE - 0.001, SLEEVE - 0.001] }}
          position={[0, 0, 0.0021]}
          tint="#ffffff"
          map={`record${index}`}
        />
      </group>
      <group ref={disc} visible={false} {...handlers}>
        <group ref={spin}>
          <Part shape={{ cylinder: [DISC, DISC, 0.002, 64] }} tint="#141217" />
          <Part
            shape={{ circle: [DISC - 0.001, 64] }}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.0011, 0]}
            tint="#ffffff"
            map="vinyl"
          />
          <Part
            shape={{ circle: [0.05, 48] }}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.0012, 0]}
            tint="#ffffff"
            map={`record${index}`}
          />
        </group>
      </group>
    </>
  )
}

export function Vinyls() {
  const { chosen, hovered, stylus } = usePlayer()
  const arm = useRef<THREE.Group>(null)
  const sleeves = useRef<(THREE.Group | null)[]>([])
  const discs = useRef<(THREE.Group | null)[]>([])
  const spins = useRef<(THREE.Group | null)[]>([])
  const falls = useRef(RECORDS.map(() => 0))
  const lifts = useRef(RECORDS.map(() => 0))
  /** The record out of the crate, and how far it is from the crate (0) to playing (ARM_END). */
  const deck = useRef<{ index: number | null; progress: number; down: boolean; speed: number }>({
    index: null,
    progress: 0,
    down: false,
    speed: 0,
  })
  const wanted = useRef(chosen)
  const dug = useRef(hovered)
  useEffect(() => {
    wanted.current = chosen
    dug.current = hovered
  }, [chosen, hovered])
  useEffect(() => () => void (document.body.style.cursor = ''), [])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1)
    const state = deck.current
    const target = wanted.current

    // One record on the deck at a time: the last goes back before the next comes out.
    if (state.index === null && target !== null) {
      state.index = target
      state.progress = 0
    }
    if (state.index !== null) {
      const rate = ARM_END / DECK_SECONDS
      state.progress =
        target === state.index
          ? Math.min(ARM_END, state.progress + delta * rate)
          : Math.max(0, state.progress - delta * rate * 1.4)
      // Back in its slot: the deck is free for the next one.
      if (target !== state.index && state.progress === 0) state.index = null
    }
    const down = state.index !== null && state.progress >= ARM_END
    if (down !== state.down) {
      state.down = down
      stylus(down ? state.index : null)
    }
    // The platter runs up to speed once the record is on it.
    const running = state.index !== null && state.progress > MOVE_END
    state.speed = THREE.MathUtils.damp(state.speed, running ? SPIN : 0, running ? 3 : 1.5, delta)

    RECORDS.forEach((_, i) => {
      const sleeve = sleeves.current[i]
      const disc = discs.current[i]
      if (!sleeve || !disc) return
      // Digging: the records in front of the one under the pointer fall forward.
      const forward = dug.current !== null && i < dug.current && i !== state.index
      falls.current[i] = THREE.MathUtils.damp(falls.current[i], forward ? 1 : 0, 12, delta)
      lifts.current[i] = THREE.MathUtils.damp(lifts.current[i], dug.current === i ? 0.06 : 0, 12, delta)
      const inCrate = cratePose(i, falls.current[i], lifts.current[i])

      if (i !== state.index) {
        sleeve.position.copy(inCrate.position)
        sleeve.quaternion.copy(inCrate.quaternion)
        // Hidden in its sleeve: still hit by the pointer, so kept there.
        disc.visible = false
        disc.position.copy(inCrate.position)
        disc.quaternion.copy(inCrate.quaternion).multiply(STAND_UP)
        return
      }
      const t = state.progress
      along(
        [
          [0, inCrate],
          [0.22, lifted(inCrate, 0.24)],
          [0.55, ABOVE_WALL],
          [0.72, LEANING],
        ],
        t,
        sleeve,
      )
      // The disc slides up out of its sleeve, turns flat, drops on the platter.
      disc.visible = t > 0.55
      const inSleeve: Pose = {
        position: ABOVE_WALL.position,
        quaternion: ABOVE_WALL.quaternion.clone().multiply(STAND_UP),
      }
      const outOfSleeve: Pose = {
        position: ABOVE_WALL.position.clone().add(new THREE.Vector3(0, 0.12, 0.06)),
        quaternion: inSleeve.quaternion,
      }
      along(
        [
          [0.55, inSleeve],
          [0.7, outOfSleeve],
          [0.88, lifted(ON_PLATTER, 0.08)],
          [MOVE_END, ON_PLATTER],
        ],
        t,
        disc,
      )
      const spin = spins.current[i]
      if (spin) spin.rotation.y -= state.speed * delta
    })

    // The arm swings over once the record is down, and back before it leaves.
    if (arm.current) {
      const a = state.index === null ? 0 : smooth(THREE.MathUtils.clamp((state.progress - MOVE_END) / (ARM_END - MOVE_END), 0, 1))
      arm.current.rotation.y = ARM.play * a
      // Lifted on the way, lowered at both ends.
      arm.current.rotation.x = -Math.sin(a * Math.PI) * 0.12 - 0.02 * (1 - a)
    }
  })

  return (
    <group>
      <Turntable arm={arm} />
      <Hint id="records">
        <Crate />
        <Live>
          {RECORDS.map((_, i) => (
            <Record
              key={i}
              index={i}
              group={(node) => void (sleeves.current[i] = node)}
              disc={(node) => void (discs.current[i] = node)}
              spin={(node) => void (spins.current[i] = node)}
            />
          ))}
        </Live>
      </Hint>
      <DigVolume />
    </group>
  )
}
