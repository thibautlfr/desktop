import type { Album } from './albums'

export interface Track {
  /** Deezer track id: https://www.deezer.com/track/<id> */
  id: number
  title: string
}

/**
 * A record in the crate by the turntable: one of Thibaut's favourite
 * albums, and his favourite tracks on it. Put on the turntable, it plays
 * the 30 s Deezer preview of one of them, drawn at random.
 */
export interface Vinyl extends Album {
  tracks: Track[]
}

/** Thibaut's favourite albums and tracks (2026-12-08), front of the crate first. */
export const RECORDS: Vinyl[] = [
  {
    artist: 'Laylow',
    title: 'Intense',
    deezer: 1160911501,
    cover: '308e016ff8f9312659433341ed9340d2',
    tracks: [{ id: 4453499551, title: 'SURF' }],
  },
  {
    artist: 'Luther',
    title: 'EXIT',
    deezer: 543014082,
    cover: '2e6b894f0ef640e4031620faced6e2ab',
    tracks: [{ id: 2647066962, title: 'ALED' }],
  },
  {
    // The album's own cover, not the singles' one (the man with the roses).
    artist: 'Josman',
    title: 'M.A.N (Black Roses & Lost Feelings)',
    deezer: 302453847,
    cover: '33d8a68b8680e01ee521c34398cde5c5',
    tracks: [{ id: 1684004267, title: 'Intro' }],
  },
  {
    artist: 'Tame Impala',
    title: 'Deadbeat',
    deezer: 837961612,
    cover: '23b006b2e956536d97612847bbd7a3b7',
    tracks: [{ id: 3602329322, title: 'Dracula' }],
  },
  {
    artist: 'Bigflo & Oli',
    title: 'Karma',
    deezer: 933704401,
    cover: '27dd9967c309a40804387fd620394abb',
    tracks: [
      { id: 3884482891, title: 'Le goût du sel' },
      { id: 3884482931, title: 'tumemanques' },
    ],
  },
  {
    artist: 'Orelsan',
    title: 'La fête est finie',
    deezer: 49458742,
    cover: 'a73297e3ab7ccacfba29d7b958a28fe6',
    tracks: [{ id: 414838102, title: 'San' }],
  },
  {
    artist: 'Luidji',
    title: 'Saison 00',
    deezer: 454001305,
    cover: 'ced2fd43c866c02f35e1aae17ef20261',
    tracks: [{ id: 2330156145, title: 'Monde' }],
  },
  {
    artist: 'Rilès',
    title: 'SURVIVAL MODE',
    deezer: 686114201,
    cover: '2668cc72a63c70bc6bbec0ae19590873',
    tracks: [
      { id: 3150301061, title: 'DEAD OR ALIVE' },
      { id: 3150301091, title: 'SAVE MY MIND' },
    ],
  },
  {
    artist: 'Columbine',
    title: 'Adieu, au revoir',
    deezer: 93656722,
    cover: '37173ad9f3eae939b1bc5344a8a158e6',
    tracks: [{ id: 665396692, title: "C'est pas grave" }],
  },
  {
    artist: 'Yvnnis',
    title: 'NOVAE',
    deezer: 391217747,
    cover: '035780d59d2966017581e205a50bb701',
    tracks: [{ id: 2088271897, title: 'HÉROS' }],
  },
]
