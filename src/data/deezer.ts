/**
 * Deezer's public API, from a static page. It sends no
 * Access-Control-Allow-Origin header, so fetch() is refused; it answers in
 * JSONP instead (output=jsonp), which needs no proxy. The preview URLs it
 * gives are signed and expire, so they are asked for when a record is put
 * on, never stored. The MP3 itself plays in an <audio> element, which
 * needs no CORS either.
 */
let calls = 0

function jsonp<T>(path: string, timeout = 8000): Promise<T> {
  return new Promise((resolve, reject) => {
    const name = `__deezer${++calls}`
    const script = document.createElement('script')
    const callbacks = window as unknown as Record<string, unknown>
    const done = () => {
      window.clearTimeout(timer)
      delete callbacks[name]
      script.remove()
    }
    const timer = window.setTimeout(() => {
      done()
      reject(new Error(`Deezer did not answer ${path}`))
    }, timeout)
    callbacks[name] = (data: T) => {
      done()
      resolve(data)
    }
    script.onerror = () => {
      done()
      reject(new Error(`Deezer refused ${path}`))
    }
    const separator = path.includes('?') ? '&' : '?'
    script.src = `https://api.deezer.com${path}${separator}output=jsonp&callback=${name}`
    document.head.append(script)
  })
}

/** The 30 s preview of a track, freshly signed. */
export async function previewUrl(track: number): Promise<string> {
  const data = await jsonp<{ preview?: string; error?: { message: string } }>(`/track/${track}`)
  if (!data.preview) throw new Error(data.error?.message ?? `No preview for track ${track}`)
  return data.preview
}
