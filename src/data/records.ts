import type { Album } from './albums'

/**
 * A record in the crate by the turntable: one of Thibaut's favourite
 * albums, and the track whose 30 s Deezer preview plays when it is put
 * on the turntable.
 */
export interface Vinyl extends Album {
  /** Deezer track id: https://www.deezer.com/track/<id> */
  track: number
  trackTitle: string
}

/**
 * Thibaut's favourite albums (2026-12-08), front of the crate first.
 * For now each plays its most popular track on Deezer: ask Thibaut for his
 * favourite track of each album and put it here instead.
 */
export const RECORDS: Vinyl[] = [
  {
    artist: 'Laylow',
    title: 'Intense',
    deezer: 1160911501,
    cover: '308e016ff8f9312659433341ed9340d2',
    track: 4453499341,
    trackTitle: 'EGLISE & GRILLZ',
  },
  {
    artist: 'Luther',
    title: 'GARÇON + AMI',
    deezer: 545958282,
    cover: '47a8466b5b4359c212f55cc4c7db1c78',
    track: 2656400482,
    trackTitle: 'uet',
  },
  {
    // The album's own cover, not the singles' one printed on the wall.
    artist: 'Josman',
    title: 'M.A.N (Black Roses & Lost Feelings)',
    deezer: 302453847,
    cover: '33d8a68b8680e01ee521c34398cde5c5',
    track: 1684004267,
    trackTitle: 'Intro',
  },
  {
    artist: 'Rounhaa',
    title: 'JAAFAR',
    deezer: 535121012,
    cover: '0102da678500e3eda5872ed7a29ca3fe',
    track: 2620831452,
    trackTitle: 'LOVE DEATH ROBOTS',
  },
  {
    artist: 'Bigflo & Oli',
    title: 'Karma',
    deezer: 933704401,
    cover: '27dd9967c309a40804387fd620394abb',
    track: 3884482901,
    trackTitle: 'Picasso',
  },
  {
    artist: 'Orelsan',
    title: 'La fête est finie',
    deezer: 49458742,
    cover: 'a73297e3ab7ccacfba29d7b958a28fe6',
    track: 414838122,
    trackTitle: 'Basique',
  },
  {
    artist: 'Luidji',
    title: 'Saison 00',
    deezer: 454001305,
    cover: 'ced2fd43c866c02f35e1aae17ef20261',
    track: 2330156145,
    trackTitle: 'Monde',
  },
  {
    artist: 'Rilès',
    title: 'SURVIVAL MODE',
    deezer: 686114201,
    cover: '2668cc72a63c70bc6bbec0ae19590873',
    track: 3150301071,
    trackTitle: 'OBVIOUS',
  },
  {
    artist: 'Columbine',
    title: 'Adieu, au revoir',
    deezer: 93656722,
    cover: '37173ad9f3eae939b1bc5344a8a158e6',
    track: 665396732,
    trackTitle: 'La reine du bal',
  },
  {
    artist: 'Yvnnis',
    title: 'NOVAE',
    deezer: 391217747,
    cover: '035780d59d2966017581e205a50bb701',
    track: 2088271897,
    trackTitle: 'HÉROS',
  },
]
