/**
 * Albums, by their Deezer ids. The covers are not in the repository: the
 * page loads them from Deezer's image CDN, which allows it (CORS).
 */
export interface Album {
  artist: string
  title: string
  /** Deezer album id: https://www.deezer.com/album/<id> */
  deezer: number
  /** Deezer image id of the cover. */
  cover: string
}

export function coverUrl(album: Album, size = 500) {
  return `https://cdn-images.dzcdn.net/images/cover/${album.cover}/${size}x${size}-000000-80-0-0.jpg`
}

/**
 * The three prints above the radiator: top left, bottom left, right.
 * Josman's print is the album's other cover, the one of its singles (the
 * man in the fog with the roses), not the "12:12" one.
 */
export const WALL_COVERS: Album[] = [
  {
    artist: 'Josman',
    title: 'M.A.N (Black Roses & Lost Feelings)',
    deezer: 302453847,
    cover: '41fe7a990953eac384075e15be2dd945',
  },
  { artist: 'Laylow', title: 'TRINITY', deezer: 132530842, cover: '6cebb13caf6dae96d49f35d856a34226' },
  { artist: 'Rounhaa', title: 'MÖBIUS', deezer: 313513677, cover: '639d951fd5f1721eea37803191e9d55c' },
]
