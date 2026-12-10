import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { track } from '../analytics'

/**
 * Where the visitor is: looking at the room, seated at the desk with the
 * portfolio on the monitor under the mouse, on a touch screen close to
 * the record crate to flip through it, or in front of the game cabinet.
 */
export type Focus = 'room' | 'desk' | 'crate' | 'cabinet'

interface ViewState {
  focus: Focus
  /** At the desk: the portfolio takes the pointer. */
  seated: boolean
  /** How far the camera is from the room (0) to the seat (1), every frame. */
  progress: RefObject<number>
  sit: () => void
  /** Close to the record crate (touch screens). */
  browse: () => void
  /** In front of the game cabinet, to go through its boxes. */
  browseGames: () => void
  stand: () => void
  /** In the room and zoomed in: the way back to the whole room shows. */
  zoomed: boolean
  setZoomed: (zoomed: boolean) => void
  /** Back to the room shot, from wherever the visitor zoomed to. */
  wholeRoom: () => void
  /** How many times wholeRoom was asked for: the camera hears it change. */
  wholeRoomCalls: number
}

const ViewContext = createContext<ViewState | null>(null)

/** The portfolio on the monitor, and what it sends when Escape is pressed in it. */
export const PORTFOLIO_ORIGIN = 'https://thibaut-lefrancois.com'
const STAND_MESSAGE = 'desktop:stand'

export function ViewProvider({ children }: { children: ReactNode }) {
  const [focus, setFocus] = useState<Focus>('room')
  const seated = focus === 'desk'
  const progress = useRef(0)
  const [zoomed, setZoomed] = useState(false)
  const [wholeRoomCalls, setWholeRoomCalls] = useState(0)

  // Escape goes back to the room. Inside the portfolio's frame the keys
  // stay in the frame: the portfolio passes Escape on as a message, and the
  // monitor hands the keyboard back as soon as the mouse leaves the panel.
  useEffect(() => {
    if (focus === 'room') {
      // Zoomed in, Escape goes back to the whole room.
      if (!zoomed) return
      const onKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setWholeRoomCalls((calls) => calls + 1)
      }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }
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
  }, [focus, zoomed])

  const value = useMemo(
    () => ({
      focus,
      seated,
      progress,
      sit: () => {
        setFocus('desk')
        track('desktop:screen')
      },
      browse: () => setFocus('crate'),
      browseGames: () => {
        setFocus('cabinet')
        track('desktop:cabinet')
      },
      stand: () => setFocus('room'),
      zoomed,
      setZoomed,
      wholeRoom: () => setWholeRoomCalls((calls) => calls + 1),
      wholeRoomCalls,
    }),
    [focus, seated, zoomed, wholeRoomCalls],
  )
  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>
}

export function useView() {
  const view = useContext(ViewContext)
  if (!view) throw new Error('useView outside ViewProvider')
  return view
}
