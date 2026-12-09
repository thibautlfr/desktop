import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { Hint, useHintTarget } from './hints'
import { Live, Part } from './Part'

/**
 * Thibaut's badge from the Three.js Conf (Paris 2026): an A6 card of
 * stiff plastic, rounded at the corners, a slot punched at the top for
 * its split ring. The faces are the real badge, cut out and set straight
 * from photos (public/badge-front.webp, badge-back.webp, 724 × 1020):
 * THREE CONF .JS, the iridescent ball with a bear's face, his name and
 * ARKO in front; DON'T STAY FLAT on the back.
 */
const CARD = { width: 0.105, height: 0.148, radius: 0.0035, gap: 0.0008 }
/** The lilac lanyard, printed THREE.JS CONF · PARIS 2026 (textures/badge.ts). */
const RIBBON = { width: 0.02, tint: '#ac9bef' } as const
/** Half the gap between the two strands where they leave the shelf, and where they meet. */
const SPREAD = 0.013
const JOIN = 0.004
/** From under the shelf's edge down to the sewn tab. */
const DROP = 0.11
const TAB = 0.026
const HOOK = 0.018
const RING = { radius: 0.009, tube: 0.0011 }

/**
 * The lanyard laid over a shelf, its loop on the board, the badge hanging
 * from the front edge, swaying a little. A click turns it round. The card
 * glints like the room's other objects that answer a click (hints.tsx).
 * Placed in the shelf's frame: y = 0 on the board, z = 0 down its middle.
 */
export function Badge({ x, depth, thick }: { x: number; depth: number; thick: number }) {
  const swing = useRef<THREE.Group>(null)
  const card = useRef<THREE.Group>(null)
  const [turned, setTurned] = useState(false)
  const hint = useHintTarget('badge')

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    if (swing.current) {
      swing.current.rotation.z = 0.03 * Math.sin(t * 1.2)
      // Only ever away from the shelf, never into it.
      swing.current.rotation.x = 0.03 + 0.015 * Math.sin(t * 0.8 + 1)
    }
    if (card.current) {
      const target = (turned ? Math.PI : 0) + 0.12 * Math.sin(t * 0.55)
      card.current.rotation.y = THREE.MathUtils.damp(card.current.rotation.y, target, 5, delta)
    }
  })

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    hint.used()
    setTurned((was) => !was)
  }

  const top = depth - 0.016
  const front = depth / 2
  const lean = Math.atan2(SPREAD - JOIN, DROP)
  const strand = Math.hypot(SPREAD - JOIN, DROP)
  const tabTop = -thick - DROP
  const ringCenter = tabTop - TAB - HOOK - RING.radius
  const cardTop = ringCenter + 0.002
  const hanging = front + 0.01

  return (
    <Live>
      <group position={[x, 0, 0]}>
        {/* The loop, lying on the board from the wall to the front edge. */}
        {[-1, 1].map((side) => (
          <Part
            key={side}
            shape={{ plane: [RIBBON.width, top] }}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[side * SPREAD, 0.0006, front - top / 2]}
            tint="#ffffff"
            map="lanyard"
          />
        ))}
        <Part
          shape={{ box: [2 * SPREAD + RIBBON.width, 0.0012, RIBBON.width], radius: 0.0005 }}
          position={[0, 0.0006, front - top + RIBBON.width / 2 - 0.004]}
          tint={RIBBON.tint}
        />
        {/* Over the front edge. */}
        {[-1, 1].map((side) => (
          <Part
            key={side}
            shape={{ box: [RIBBON.width, thick + 0.0024, 0.0012], radius: 0.0005 }}
            position={[side * SPREAD, -thick / 2, front + 0.0008]}
            tint={RIBBON.tint}
          />
        ))}

        {/* Everything below the edge sways from it. */}
        <group ref={swing} position={[0, -thick, front]}>
          <group position={[0, thick, -front]}>
            {[-1, 1].map((side) => (
              <Part
                key={side}
                shape={{ plane: [RIBBON.width, strand] }}
                rotation={[0, 0, -side * lean]}
                position={[(side * (SPREAD + JOIN)) / 2, -thick - DROP / 2, front + 0.004]}
                tint="#ffffff"
                map="lanyard"
              />
            ))}
            {/* The sewn tab, the swivel hook, the split ring through the slot. */}
            <Part
              shape={{ box: [0.022, TAB, 0.003], radius: 0.001 }}
              position={[0, tabTop - TAB / 2, hanging - 0.003]}
              tint={RIBBON.tint}
            />
            <Part
              shape={{ cylinder: [0.0022, 0.0028, HOOK, 12] }}
              position={[0, tabTop - TAB - HOOK / 2, hanging]}
              tint="chrome"
            />
            <Part
              shape={{ torus: [RING.radius, RING.tube, Math.PI * 2, 8, 28] }}
              rotation={[0, Math.PI / 2, 0]}
              position={[0, ringCenter, hanging]}
              tint="chrome"
            />

            <group
              ref={card}
              position={[0, cardTop - CARD.height / 2, hanging]}
              onClick={onClick}
              onPointerOver={(event) => {
                event.stopPropagation()
                hint.over(event)
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => {
                hint.out()
                document.body.style.cursor = ''
              }}
            >
              <Hint id="badge">
                <Part
                  shape={{ card: [CARD.width, CARD.height, CARD.radius] }}
                  position={[0, 0, CARD.gap / 2]}
                  tint="#ffffff"
                  map="badgeFront"
                />
                <Part
                  shape={{ card: [CARD.width, CARD.height, CARD.radius] }}
                  rotation={[0, Math.PI, 0]}
                  position={[0, 0, -CARD.gap / 2]}
                  tint="#ffffff"
                  map="badgeBack"
                />
              </Hint>
            </group>
          </group>
        </group>
      </group>
    </Live>
  )
}
