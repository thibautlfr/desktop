import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { coverUrl } from './albums'
import { DECKS, deckGraphicUrl } from './decks'
import { FAVOURITES, GAMES, SHELF_ORDER, gameCoverUrl } from './games'
import { RECORDS } from './records'

/** A URL of the page as a file of public/, where `pnpm images` puts it. */
const inPublic = (url: string) => fileURLToPath(new URL(`../../public${url}`, import.meta.url))

describe('the games', () => {
  const ids = GAMES.map((game) => game.id)

  it('have one id each', () => {
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('all come up once with the arrows', () => {
    expect([...SHELF_ORDER].sort()).toEqual([...ids].sort())
  })

  it('have favourites among them', () => {
    for (const id of FAVOURITES) expect(ids).toContain(id)
  })

  it('each have their cover in public/games', () => {
    for (const game of GAMES) expect(existsSync(inPublic(gameCoverUrl(game))), game.id).toBe(true)
  })
})

describe('the records', () => {
  it('each have a track to play', () => {
    for (const record of RECORDS) expect(record.tracks.length, record.title).toBeGreaterThan(0)
  })

  it('each have their cover in public/covers', () => {
    for (const record of RECORDS) expect(existsSync(inPublic(coverUrl(record))), record.title).toBe(true)
  })
})

describe('the skate decks', () => {
  it('each have their graphic in public/decks', () => {
    for (const deck of DECKS) expect(existsSync(inPublic(deckGraphicUrl(deck))), deck.model).toBe(true)
  })
})
