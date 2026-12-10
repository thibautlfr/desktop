import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * Whether the scene has mounted. Until then, its images are not asked for
 * yet and the progress only knows the room's own files.
 */
let ready = false
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSceneReady() {
  return useSyncExternalStore(subscribe, () => ready)
}

/** Put last inside the scene's Suspense: mounts once everything above it has. */
export function SceneReady() {
  useEffect(() => {
    ready = true
    listeners.forEach((listener) => listener())
  }, [])
  return null
}

/** Whether the room is on screen: the loader has handed over. */
export function useRoomShown() {
  const [shown, setShown] = useState(() => !document.documentElement.classList.contains('is-room-hidden'))
  useEffect(() => {
    if (shown) return
    const root = document.documentElement
    const observer = new MutationObserver(() => {
      if (!root.classList.contains('is-room-hidden')) setShown(true)
    })
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [shown])
  return shown
}
