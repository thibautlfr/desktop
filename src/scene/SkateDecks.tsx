import { DECKS } from '../data/decks'
import { BACK, DESK } from './dims'
import { Model } from './Model'
import { Part } from './Part'

/**
 * Skate decks hung on the desk wall, above the PC tower, side by side, nose
 * up, the graphic to the room (src/data/decks.ts). Each rests on two black
 * pegs at its trucks, far enough off the wall for its kicks, which bend
 * back to it. They swapped places with the uncle's painting, now over the
 * radiator.
 */
export function SkateDecks() {
  /** The graphic side's middle, off the wall: the kicks need 6 cm. */
  const z = BACK + 0.066
  const y = 1.72
  /** Where the painting hung, 28 cm apart. */
  const middle = DESK.centerX - 0.95
  const pitch = 0.28
  return (
    <group>
      {DECKS.map((deck, i) => (
        <group key={deck.model} position={[middle + (i - (DECKS.length - 1) / 2) * pitch, y, z]}>
          <Model name={deck.model} maps={{ graphic: `deck${i}` }} />
          {[-0.19, 0.19].map((along) => (
            <Part
              key={along}
              shape={{ cylinder: [0.008, 0.008, 0.056, 12] }}
              rotation={[Math.PI / 2, 0, 0]}
              position={[0, along, -0.011 - 0.028]}
              tint="black"
            />
          ))}
        </group>
      ))}
    </group>
  )
}
