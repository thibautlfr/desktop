import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'

/**
 * Where the visitor is: looking at the room, or seated at the desk with
 * the portfolio on the monitor under the mouse.
 */
interface ViewState {
  seated: boolean
  /** How far the camera is from the room (0) to the seat (1), every frame. */
  progress: RefObject<number>
  sit: () => void
  stand: () => void
}

const ViewContext = createContext<ViewState | null>(null)

export function ViewProvider({ children }: { children: ReactNode }) {
  const [seated, setSeated] = useState(false)
  const progress = useRef(0)

  // Escape stands up, unless the focus is inside the portfolio's frame:
  // its keys stay in the frame, hence the button too.
  useEffect(() => {
    if (!seated) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSeated(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [seated])

  const value = useMemo(
    () => ({ seated, progress, sit: () => setSeated(true), stand: () => setSeated(false) }),
    [seated],
  )
  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>
}

export function useView() {
  const view = useContext(ViewContext)
  if (!view) throw new Error('useView outside ViewProvider')
  return view
}
