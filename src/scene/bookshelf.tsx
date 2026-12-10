import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { useView } from './view'

/**
 * The Hunger Games book shown, shared with the page's label: under the
 * mouse (or tapped), it comes out of its row toward the room, no camera
 * move (asked for by Thibaut on 2026-12-10).
 */
interface Bookshelf {
  shownBook: string | null
  showBook: (id: string | null) => void
}

const BookshelfContext = createContext<Bookshelf>({ shownBook: null, showBook: () => {} })

export function BookshelfProvider({ children }: { children: ReactNode }) {
  const [shownBook, setShownBook] = useState<string | null>(null)
  const { focus } = useView()
  // Away from the room, the book goes back in its row.
  const [lastFocus, setLastFocus] = useState(focus)
  if (focus !== lastFocus) {
    setLastFocus(focus)
    setShownBook(null)
  }
  const value = useMemo(() => ({ shownBook, showBook: setShownBook }), [shownBook])
  return <BookshelfContext.Provider value={value}>{children}</BookshelfContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBookshelf() {
  return useContext(BookshelfContext)
}
