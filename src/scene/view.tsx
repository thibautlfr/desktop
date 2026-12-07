import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

/**
 * Where the visitor is: looking at the room, or seated at the desk with
 * the portfolio on the monitor under the mouse.
 */
interface ViewState {
  seated: boolean
  sit: () => void
  stand: () => void
}

const ViewContext = createContext<ViewState | null>(null)

export function ViewProvider({ children }: { children: ReactNode }) {
  const [seated, setSeated] = useState(false)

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

  const value = useMemo(() => ({ seated, sit: () => setSeated(true), stand: () => setSeated(false) }), [seated])
  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>
}

export function useView() {
  const view = useContext(ViewContext)
  if (!view) throw new Error('useView outside ViewProvider')
  return view
}
