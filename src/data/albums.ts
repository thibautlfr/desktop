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
