/**
 * Albums, by their Deezer ids. Their covers are in public/covers, fetched
 * from Deezer's image CDN by `pnpm images`.
 */
export interface Album {
  artist: string
  title: string
  /** Deezer album id: https://www.deezer.com/album/<id> */
  deezer: number
  /** Deezer image id of the cover, for `pnpm images`. */
  cover: string
}

export function coverUrl(album: Album) {
  return `/covers/${album.deezer}.webp`
}
