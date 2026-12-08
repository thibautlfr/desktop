import { DefaultLoadingManager } from 'three'

/**
 * Counts an image in the loading progress (drei's useProgress), like the
 * files three's own loaders fetch: the covers, game boxes and deck
 * graphics are drawn from plain images, and would otherwise pop in one by
 * one after the room. Call it before setting the image's src.
 */
export function trackImage(image: HTMLImageElement, url: string) {
  DefaultLoadingManager.itemStart(url)
  const done = () => {
    image.removeEventListener('load', done)
    image.removeEventListener('error', failed)
    DefaultLoadingManager.itemEnd(url)
  }
  const failed = () => {
    DefaultLoadingManager.itemError(url)
    done()
  }
  image.addEventListener('load', done)
  image.addEventListener('error', failed)
}
