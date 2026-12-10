import { BOOKS } from '../data/books'
import { useBookshelf } from '../scene/bookshelf'

/** The Hunger Games book out of its row: its author, its place, its title. */
export function BookLabel() {
  const { shownBook } = useBookshelf()
  const index = BOOKS.findIndex((book) => book.id === shownBook)
  if (index < 0) return null
  return (
    <section className="record record--playing" aria-label="The Hunger Games">
      <p className="record__label">
        Suzanne Collins · {index + 1}&nbsp;/&nbsp;{BOOKS.length}
      </p>
      <p className="record__title" aria-live="polite">
        {BOOKS[index].title}
      </p>
    </section>
  )
}
