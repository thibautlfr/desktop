import type * as THREE from 'three'
import { BOOKS } from '../../data/books'
import { DECKS } from '../../data/decks'
import { GAMES } from '../../data/games'
import { RECORDS } from '../../data/records'
import type { Palette } from '../../theme/themes'
import {
  binderTexture,
  CARDS,
  cardTexture,
  dofusTexture,
  gameboyScreenTexture,
  grassSideTexture,
  grassTopTexture,
} from './cabinetTop'
import { lanyardTexture } from './badge'
import { floorTexture } from './floor'
import { coverTexture, deckTexture, gameCoverTexture, imageTexture, paintingTexture } from './images'
import { laptopTexture } from './laptop'
import { CANS, canTexture, notebookTexture } from './setAside'
import { bookSpineTexture, gameSpineTexture } from './spines'
import { vinylTexture } from './vinyl'

/*
 * The scene's textures: canvas textures drawn at load (no image files to
 * ship, and each palette redraws them in its own colours), and the image
 * files of the covers, decks, painting, flag, posters, badge, mat and worktop.
 */

/**
 * Textures by name, so a part can say which one it wears and the baked
 * room, loaded from a file, can dress the same part again.
 */
export type TextureKey =
  | 'floor'
  | 'mat'
  | 'worktop'
  | 'laptop'
  | 'notebook'
  | 'vinyl'
  | `record${number}`
  | `deck${number}`
  | 'painting'
  | 'flag'
  | `poster${number}`
  | 'badgeFront'
  | 'badgeBack'
  | 'lanyard'
  | `game${number}`
  | 'grassSide'
  | 'grassTop'
  | 'dofus'
  | 'gameboyScreen'
  | 'binder'
  | `pokecard${number}`
  | `spine${number}`
  | `bookSpine${number}`
  | `can${number}`

const cache = new Map<string, THREE.Texture>()

export function sceneTexture(key: TextureKey, palette: Palette): THREE.Texture {
  let id: string = key
  let make: () => THREE.Texture
  if (key === 'floor') {
    id = `floor:${palette.floor}:${palette.floorSeam}`
    make = () => floorTexture(palette.floor, palette.floorSeam)
  } else if (key === 'mat') {
    make = () => imageTexture('/mat.webp', palette.mat)
  } else if (key === 'worktop') {
    make = () => imageTexture('/worktop.webp', palette.worktop)
  } else if (key === 'laptop') {
    make = laptopTexture
  } else if (key === 'notebook') {
    make = notebookTexture
  } else if (key === 'vinyl') {
    make = vinylTexture
  } else if (key === 'painting') {
    make = paintingTexture
  } else if (key === 'flag') {
    make = () => imageTexture('/flag.webp', '#e8e4de')
  } else if (key.startsWith('poster')) {
    make = () => imageTexture(`/posters/${key.slice(6)}.webp`, '#c9c2b4')
  } else if (key === 'badgeFront') {
    make = () => imageTexture('/badge-front.webp', '#a99af0')
  } else if (key === 'badgeBack') {
    make = () => imageTexture('/badge-back.webp', '#a99af0')
  } else if (key === 'lanyard') {
    make = lanyardTexture
  } else if (key === 'grassSide') {
    make = grassSideTexture
  } else if (key === 'grassTop') {
    make = grassTopTexture
  } else if (key === 'dofus') {
    make = dofusTexture
  } else if (key === 'gameboyScreen') {
    make = gameboyScreenTexture
  } else if (key === 'binder') {
    make = binderTexture
  } else if (key.startsWith('pokecard')) {
    make = () => cardTexture(CARDS[Number(key.slice(8))])
  } else if (key.startsWith('record')) {
    make = () => coverTexture(RECORDS[Number(key.slice(6))])
  } else if (key.startsWith('game')) {
    make = () => gameCoverTexture(GAMES[Number(key.slice(4))])
  } else if (key.startsWith('bookSpine')) {
    make = () => bookSpineTexture(BOOKS[Number(key.slice(9))])
  } else if (key.startsWith('spine')) {
    make = () => gameSpineTexture(GAMES[Number(key.slice(5))])
  } else if (key.startsWith('deck')) {
    make = () => deckTexture(DECKS[Number(key.slice(4))])
  } else {
    make = () => canTexture(CANS[Number(key.slice(3))])
  }
  let texture = cache.get(id)
  if (!texture) {
    texture = make()
    cache.set(id, texture)
  }
  return texture
}
