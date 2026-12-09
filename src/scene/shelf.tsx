import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { SHELF_ORDER } from '../data/games'
import { useView } from './view'

/**
 * The game box shown in the cabinet, shared with the page's label: in
 * front of the cabinet, the one out of the row. The arrows go through the
 * boxes in their order on the shelf.
 */
interface Shelf {
  shown: string | null
  show: (id: string) => void
  step: (direction: 1 | -1) => void
}

const ShelfContext = createContext<Shelf>({ shown: null, show: () => {}, step: () => {} })

export function ShelfProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<string | null>(null)
  const { focus } = useView()
  // Back in the room, every box goes back in its row.
  const [lastFocus, setLastFocus] = useState(focus)
  if (focus !== lastFocus) {
    setLastFocus(focus)
    if (focus !== 'cabinet') setShown(null)
  }
  const step = useCallback((direction: 1 | -1) => {
    setShown((current) => {
      const index = current === null ? -1 : SHELF_ORDER.indexOf(current)
      const next = current === null && direction < 0 ? SHELF_ORDER.length - 1 : index + direction
      return SHELF_ORDER[(next + SHELF_ORDER.length) % SHELF_ORDER.length]
    })
  }, [])
  const value = useMemo(() => ({ shown, show: setShown, step }), [shown, step])
  return <ShelfContext.Provider value={value}>{children}</ShelfContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShelf() {
  return useContext(ShelfContext)
}
