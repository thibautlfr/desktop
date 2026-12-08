import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'

/**
 * Where the visitor is: looking at the room, seated at the desk with the
 * portfolio on the monitor under the mouse, or, on a touch screen, close
 * to the record crate to flip through it.
 */
export type Focus = 'room' | 'desk' | 'crate'

interface ViewState {
  focus: Focus
  /** At the desk: the portfolio takes the pointer. */
  seated: boolean
  /** How far the camera is from the room (0) to the seat (1), every frame. */
  progress: RefObject<number>
  sit: () => void
  /** Close to the record crate (touch screens). */
  browse: () => void
  stand: () => void
}

const ViewContext = createContext<ViewState | null>(null)

/** The portfolio on the monitor, and what it sends when Escape is pressed in it. */
export const PORTFOLIO_ORIGIN = 'https://thibaut-lefrancois.com'
const STAND_MESSAGE = 'desktop:stand'

export function ViewProvider({ children }: { children: ReactNode }) {
  const [focus, setFocus] = useState<Focus>('room')
  const seated = focus === 'desk'
  const progress = useRef(0)

  // Escape goes back to the room. Inside the portfolio's frame the keys
  // stay in the frame: the portfolio passes Escape on as a message, and the
  // monitor hands the keyboard back as soon as the mouse leaves the panel.
  useEffect(() => {
    if (focus === 'room') return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFocus('room')
    }
    const onMessage = (event: MessageEvent) => {
      if (event.origin === PORTFOLIO_ORIGIN && event.data === STAND_MESSAGE) setFocus('room')
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('message', onMessage)
    }
  }, [focus])

  const value = useMemo(
    () => ({
      focus,
      seated,
      progress,
      sit: () => setFocus('desk'),
      browse: () => setFocus('crate'),
      stand: () => setFocus('room'),
    }),
    [focus, seated],
  )
  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>
}

export function useView() {
  const view = useContext(ViewContext)
  if (!view) throw new Error('useView outside ViewProvider')
  return view
}
