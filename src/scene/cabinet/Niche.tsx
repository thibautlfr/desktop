import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import type * as THREE from 'three'
import { CASES, GAMES, type Game } from '../../data/games'
import { Part } from '../Part'
import { useShelf } from '../shelf'
import { useView } from '../view'
import { CABINET } from './dims'
import { byId, NICHE, spineX } from './layout'

/**
 * A game box, centred in its own frame: height along y, the front cover
 * facing +z, the spine on the -x side.
 */
function GameBox({ game }: { game: Game }) {
  const index = GAMES.indexOf(game)
  const { size, plastic } = CASES[game.console]
  const [height, width, thickness] = size
  return (
    <group>
      <Part shape={{ box: [width, height, thickness], radius: 0.0015 }} tint={plastic as `#${string}`} />
      {/* The insert under the clear sleeve, a rim of plastic round it. */}
      <Part
        shape={{ plane: [width - 0.005, height - 0.004] }}
        position={[0.0015, 0, thickness / 2 + 0.0003]}
        tint="#ffffff"
        map={`game${index}`}
      />
      <Part
        shape={{ plane: [thickness - 0.0016, height - 0.003] }}
        position={[-width / 2 - 0.0003, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        tint="#ffffff"
        map={`spine${index}`}
      />
    </group>
  )
}

/** How far the box shown comes out toward the room. */
export const PULL = 0.065

/** A box of the niche: the one shown comes out of its row toward the room. */
function Pullable({ game, children }: { game: Game; children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const { shown } = useShelf()
  const { focus } = useView()
  const out = focus === 'cabinet' && shown === game.id
  useFrame((_, delta) => {
    if (!group.current) return
    const target = out ? -PULL : 0
    group.current.position.x += (target - group.current.position.x) * (1 - Math.exp(-delta * 12))
  })
  return <group ref={group}>{children}</group>
}

/** The game boxes in the niche, by console, a little untidy. */
export function Niche() {
  return (
    <group position={[0, CABINET.shelf, 0]}>
      {NICHE.map((placed) => {
        const game = byId(placed.id)
        const [height, width, thickness] = CASES[game.console].size
        return (
          <Pullable key={placed.id} game={game}>
            {placed.standing ? (
              <group position={[spineX(width, placed.nudge), 0, placed.z]} rotation={[-placed.lean, 0, 0]}>
                <group position={[0, height / 2, thickness / 2]}>
                  <GameBox game={game} />
                </group>
              </group>
            ) : (
              <group
                position={[spineX(width, 0.003), placed.y + thickness / 2, placed.z + height / 2]}
                rotation={[0, placed.yaw, 0]}
              >
                <group rotation={[-Math.PI / 2, 0, 0]}>
                  <GameBox game={game} />
                </group>
              </group>
            )}
          </Pullable>
        )
      })}
    </group>
  )
}
