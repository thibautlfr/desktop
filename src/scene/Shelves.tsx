import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import type * as THREE from 'three'
import { BOOK_SIZE, BOOKS, type Book } from '../data/books'
import { Badge } from './Badge'
import { useBookshelf } from './bookshelf'
import { BACK, DESK } from './dims'
import { Hint, useHintTarget } from './hints'
import { Model } from './Model'
import { Live, Part } from './Part'
import { useView } from './view'

const DEPTH = 0.15
const THICK = 0.026
/** How high the strap's wall plate rises above the shelf. */
const STRAP = 0.11

/**
 * A dark wood shelf hung on two black straps: a plate screwed to the
 * wall above it, a band running down to the front edge and wrapping
 * under the board back to the wall.
 */
function Shelf({
  x,
  y,
  length = 0.5,
  children,
}: {
  x: number
  y: number
  length?: number
  children?: React.ReactNode
}) {
  const z = BACK + DEPTH / 2
  const rise = STRAP - THICK
  const run = DEPTH
  const band = Math.hypot(rise, run)
  return (
    <group position={[x, y, z]}>
      <Part shape={{ box: [length, THICK, DEPTH], radius: 0.004 }} tint="shelf" />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (length / 2 - 0.025), 0, 0]}>
          {/* Wall plate. */}
          <Part
            shape={{ box: [0.026, STRAP, 0.004], radius: 0.0015 }}
            position={[0, STRAP / 2 - THICK / 2, -DEPTH / 2 + 0.002]}
            tint="bracket"
          />
          {/* The band down to the front edge. */}
          <Part
            shape={{ box: [0.026, 0.004, band], radius: 0.0015 }}
            position={[0, STRAP / 2, 0]}
            rotation={[Math.atan2(rise, run), 0, 0]}
            tint="bracket"
          />
          {/* Round the front edge and under the board. */}
          <Part
            shape={{ box: [0.026, THICK + 0.008, 0.004], radius: 0.0015 }}
            position={[0, 0, DEPTH / 2 + 0.002]}
            tint="bracket"
          />
          <Part
            shape={{ box: [0.026, 0.004, DEPTH + 0.004], radius: 0.0015 }}
            position={[0, -THICK / 2 - 0.002, 0]}
            tint="bracket"
          />
        </group>
      ))}
      <group position={[0, THICK / 2, 0]}>{children}</group>
    </group>
  )
}

const PORSCHE = { white: '#f2efe8', red: '#e0261d', orange: '#f26b21', black: '#1d1b22', glass: '#2f2c38' } as const

/**
 * The LEGO Speed Champions Porsche 963, the Le Mans prototype: white
 * nose, red and black flanks, a dark canopy, the tall rear wing. Nose
 * to the left, as it sits on the shelf.
 */
function Porsche() {
  const c = PORSCHE
  return (
    <group rotation={[0, 0.18, 0]}>
      {/* Floor and splitter. */}
      <Part shape={{ box: [0.19, 0.008, 0.066], radius: 0.002 }} position={[0, 0.01, 0]} tint={c.black} />
      <Part shape={{ box: [0.03, 0.004, 0.07], radius: 0.0015 }} position={[-0.1, 0.008, 0]} tint={c.black} />
      {/* Wheels. */}
      {[-0.058, 0.058].flatMap((wx) =>
        [-1, 1].map((side) => (
          <Part
            key={`${wx}${side}`}
            shape={{ cylinder: [0.018, 0.018, 0.012, 16] }}
            rotation={[Math.PI / 2, 0, 0]}
            position={[wx, 0.018, side * 0.03]}
            tint={c.black}
          />
        )),
      )}
      {/* White nose and front wheel arches. */}
      <Part shape={{ box: [0.07, 0.026, 0.066], radius: 0.009 }} position={[-0.062, 0.03, 0]} tint={c.white} />
      <Part shape={{ box: [0.022, 0.012, 0.066], radius: 0.004 }} position={[-0.088, 0.018, 0]} tint={c.red} />
      {/* Red flanks, orange stripes. */}
      <Part shape={{ box: [0.08, 0.02, 0.066], radius: 0.006 }} position={[0.012, 0.025, 0]} tint={c.red} />
      <Part shape={{ box: [0.05, 0.006, 0.067], radius: 0.002 }} position={[0.02, 0.02, 0]} tint={c.orange} />
      {/* Canopy. */}
      <Part shape={{ box: [0.06, 0.026, 0.042], radius: 0.011 }} position={[-0.016, 0.048, 0]} tint={c.glass} />
      {/* Black tail and red engine cover. */}
      <Part shape={{ box: [0.06, 0.026, 0.066], radius: 0.007 }} position={[0.064, 0.03, 0]} tint={c.black} />
      <Part shape={{ box: [0.05, 0.006, 0.05], radius: 0.002 }} position={[0.06, 0.045, 0]} tint={c.red} />
      {/* Fin and rear wing. */}
      <Part shape={{ box: [0.07, 0.03, 0.004], radius: 0.0015 }} position={[0.05, 0.06, 0]} tint={c.black} />
      {[-1, 1].map((side) => (
        <Part
          key={side}
          shape={{ box: [0.026, 0.05, 0.005], radius: 0.002 }}
          position={[0.088, 0.058, side * 0.032]}
          tint={c.black}
        />
      ))}
      <Part shape={{ box: [0.026, 0.006, 0.07], radius: 0.002 }} position={[0.088, 0.082, 0]} tint={c.black} />
    </group>
  )
}

/**
 * A Hunger Games hardcover standing on its foot, the spine to the room:
 * two boards in the jacket's colour, the cream page block between them,
 * set back from the boards' edges, the spine wearing its drawn jacket.
 * Its frame: the bottom of the spine's middle, x across the book.
 */
function HardcoverBook({ book, index }: { book: Book; index: number }) {
  const { height: h, width: w } = BOOK_SIZE
  const t = book.thickness
  const board = 0.0025
  const tint = book.colour as `#${string}`
  return (
    <group position={[0, 0, -w / 2]}>
      {[-1, 1].map((side) => (
        <Part
          key={side}
          shape={{ box: [board, h, w], radius: 0.001 }}
          position={[side * (t / 2 - board / 2), h / 2, 0]}
          tint={tint}
        />
      ))}
      <Part shape={{ box: [t - 2 * board, h - 0.006, w - 0.006], radius: 0.001 }} position={[0, h / 2, -0.002]} tint="#ece2cc" />
      <Part shape={{ box: [t, h, 0.004], radius: 0.0018 }} position={[0, h / 2, w / 2 - 0.002]} tint={tint} />
      <Part
        shape={{ plane: [t - 0.001, h - 0.001] }}
        position={[0, h / 2, w / 2 + 0.0002]}
        tint="#ffffff"
        map={`bookSpine${index}`}
      />
    </group>
  )
}

/** How far the first book leans on the second, in radians. */
const LEAN = 0.12
/** How far the book shown comes out toward the room. */
const BOOK_PULL = 0.05

/**
 * Where each book stands, from the bookend's inner face leftward: its
 * spine's middle (or, for the leaning first one, its pivot) and the span
 * of shelf it covers, for the pointer.
 */
function bookSlots(x: number) {
  let right = x
  const slots = BOOKS.map(() => ({ at: 0, left: 0, right: 0 }))
  for (let i = BOOKS.length - 1; i > 0; i--) {
    const t = BOOKS[i].thickness
    slots[i] = { at: right - t / 2, left: right - t, right }
    right -= t
  }
  // The first book leans right, pivoting on its bottom right edge, its top
  // right corner on its neighbour.
  const pivot = right - BOOK_SIZE.height * Math.sin(LEAN)
  slots[0] = { at: pivot, left: pivot - BOOKS[0].thickness, right }
  return slots
}

/** A book of the row: the one shown slides out toward the room. */
function Pulled({ out, children }: { out: boolean; children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (!group.current) return
    const target = out ? BOOK_PULL : 0
    group.current.position.z += (target - group.current.position.z) * (1 - Math.exp(-delta * 12))
  })
  return <group ref={group}>{children}</group>
}

/**
 * The five Hunger Games in reading order, held on the right by a black
 * bookend; the first leans on its neighbour. x: the bookend's inner face.
 * Under the mouse, or tapped, a book comes out of its row and the page's
 * label names it; no camera move.
 */
function HungerGames({ x }: { x: number }) {
  const front = DEPTH / 2 - 0.002
  const slots = useMemo(() => bookSlots(x), [x])
  const { shownBook, showBook } = useBookshelf()
  const { focus } = useView()
  const hint = useHintTarget('books')
  const target = useRef<THREE.Mesh>(null)
  /** Whether the last press on the books was a finger's. */
  const touched = useRef(false)
  // The book at the pointer, where the ray crosses the spines' plane at rest:
  // the book out would hide its neighbours.
  const aim = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    const parent = target.current?.parent
    if (!parent) return null
    const origin = parent.worldToLocal(event.ray.origin.clone())
    const along = parent.worldToLocal(event.ray.origin.clone().add(event.ray.direction)).sub(origin)
    if (Math.abs(along.z) < 1e-6) return null
    const t = (front - origin.z) / along.z
    const at = origin.x + along.x * t
    // Off the spines (on the first book's side, seen from the right), the nearest book.
    const distance = (slot: (typeof slots)[number]) => Math.max(slot.left - at, at - slot.right, 0)
    const nearest = slots.reduce((best, slot, i) => (distance(slot) < distance(slots[best]) ? i : best), 0)
    return BOOKS[nearest].id
  }
  const left = slots[0].left
  const width = x - left
  return (
    <group>
      <Hint id="books">
        <Live>
          {BOOKS.map((book, index) => (
            <Pulled key={book.id} out={shownBook === book.id}>
              {index > 0 ? (
                <group position={[slots[index].at, 0, front]}>
                  <HardcoverBook book={book} index={index} />
                </group>
              ) : (
                <group position={[slots[0].at, 0, front]} rotation={[0, 0, -LEAN]}>
                  <group position={[-book.thickness / 2, 0, 0]}>
                    <HardcoverBook book={book} index={index} />
                  </group>
                </group>
              )}
            </Pulled>
          ))}
        </Live>
      </Hint>
      {/* The bookend: an upright and its foot, black steel. */}
      <group position={[x + 0.0015, 0, front - BOOK_SIZE.width / 2]}>
        <Part shape={{ box: [0.003, 0.15, 0.12], radius: 0.001 }} position={[0, 0.075, 0]} tint="black" />
        <Part shape={{ box: [0.04, 0.003, 0.12], radius: 0.001 }} position={[0.02, 0.0015, 0]} tint="black" />
      </group>
      {/* The pointer's target: the row of books, and the room a book comes out into. */}
      <mesh
        ref={target}
        position={[left + width / 2, BOOK_SIZE.height / 2, front - BOOK_SIZE.width / 2 + BOOK_PULL / 2]}
        onPointerOver={(event) => {
          event.stopPropagation()
          hint.over(event)
        }}
        onPointerMove={(event) => {
          if (focus !== 'room' || event.pointerType === 'touch') return
          event.stopPropagation()
          const id = aim(event)
          showBook(id)
          if (id) hint.used()
        }}
        onPointerOut={(event) => {
          hint.out()
          if (event.pointerType !== 'touch') showBook(null)
        }}
        onPointerDown={(event) => void (touched.current = event.pointerType === 'touch')}
        onClick={(event) => {
          if (focus !== 'room') return
          event.stopPropagation()
          // The mouse already shows the book it is over. On a touch screen,
          // a tap takes a book out, and a second puts it back.
          if (!touched.current) return
          const id = aim(event)
          showBook(id === shownBook ? null : id)
          if (id) hint.used()
        }}
        onPointerMissed={() => showBook(null)}
      >
        <boxGeometry args={[width, BOOK_SIZE.height, BOOK_SIZE.width + BOOK_PULL]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  )
}

/** One LEGO rose: a stem, three leaves, a red bloom of petals. */
function Rose({ lean, height }: { lean: number; height: number }) {
  return (
    <group rotation={[0, 0, lean]}>
      <Part shape={{ cylinder: [0.004, 0.004, height, 6] }} position={[0, height / 2, 0]} tint="#1f5a34" />
      {[0.45, 0.62, 0.8].map((at, i) => (
        <Part
          key={i}
          shape={{ box: [0.04, 0.003, 0.018], radius: 0.0012 }}
          position={[(i % 2 ? 1 : -1) * 0.02, height * at, 0]}
          rotation={[0, i * 0.9, (i % 2 ? -1 : 1) * 0.5]}
          tint="stem"
        />
      ))}
      <group position={[0, height + 0.03, 0]}>
        <Part shape={{ sphere: [0.034, 16] }} scale={[1, 0.85, 1]} tint="rose" />
        {Array.from({ length: 5 }, (_, i) => (
          <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
            <Part
              shape={{ box: [0.04, 0.04, 0.01], radius: 0.005 }}
              position={[0, 0.004, 0.032]}
              rotation={[-0.35, 0, 0]}
              tint="rose"
            />
          </group>
        ))}
      </group>
    </group>
  )
}

/**
 * LEGO roses in a smoky Coca-Cola glass and Tiplouf, kept to the left:
 * the badge's lanyard lies on the right end.
 */
function RosesTiplouf() {
  return (
    <group>
      {/* The contour glass. */}
      <group position={[-0.12, 0, 0]}>
        <Part shape={{ cylinder: [0.03, 0.032, 0.02, 20] }} position={[0, 0.01, 0]} tint="#7a6f8c" />
        <Part shape={{ cylinder: [0.04, 0.022, 0.15, 20] }} position={[0, 0.095, 0]} tint="#7a6f8c" />
        <group position={[0, 0.06, 0]}>
          <Rose lean={0.3} height={0.3} />
          <Rose lean={-0.34} height={0.27} />
        </group>
      </group>
      {/* Tiplouf in crochet, made by his girlfriend (scripts/models/tiplouf.py). */}
      <Model name="tiplouf" position={[0.01, 0, 0.005]} rotation={[0, -0.55, 0]} />
    </group>
  )
}

export function Shelves() {
  const c = DESK.centerX
  return (
    <group>
      {/* Lengthened to the left on 2026-12-10 for the Hunger Games, its right end kept. */}
      <Shelf x={c - 0.2} y={1.63} length={0.6}>
        <group position={[-0.13, 0, 0]}>
          <Porsche />
        </group>
        <HungerGames x={0.215} />
      </Shelf>
      <Shelf x={c + 0.72} y={1.72} length={0.44}>
        <RosesTiplouf />
        {/* The Three.js Conf badge, its lanyard laid over the board right of Tiplouf. */}
        <Badge x={0.15} depth={DEPTH} thick={THICK} />
      </Shelf>
    </group>
  )
}
