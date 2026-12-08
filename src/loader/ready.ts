import { useEffect, useSyncExternalStore } from 'react'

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
