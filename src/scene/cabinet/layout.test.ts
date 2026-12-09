import { describe, expect, it } from 'vitest'
import { GAMES } from '../../data/games'
import { CABINET } from './dims'
import { boxAt, NICHE } from './layout'

describe('the niche', () => {
  it('holds every game once', () => {
    const placed = NICHE.map((box) => box.id).sort()
    expect(placed).toEqual(GAMES.map((game) => game.id).sort())
  })

  it('lets the pointer reach every box', () => {
    // Sweep the opening of the niche, millimetre by millimetre.
    const reached = new Set<string>()
    const start = CABINET.z - CABINET.length / 2
    for (let z = start; z <= start + CABINET.length; z += 0.001)
      for (let y = 0; y <= CABINET.niche; y += 0.001) {
        const id = boxAt(z, y)
        if (id) reached.add(id)
      }
    expect([...reached].sort()).toEqual(GAMES.map((game) => game.id).sort())
  })

  it('shows no box away from the niche', () => {
    expect(boxAt(CABINET.z, -0.1)).toBeNull()
    expect(boxAt(CABINET.z, CABINET.niche + 0.1)).toBeNull()
  })
})
