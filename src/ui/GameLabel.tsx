import { CASES, FAVOURITES, GAMES, SHELF_ORDER } from '../data/games'
import { useShelf } from '../scene/shelf'
import { useArrowKeys } from './useArrowKeys'

/**
 * In front of the game cabinet: the box out of its row, its console and
 * title, a line of Thibaut's when there is one, and arrows (or the
 * keyboard's) to go from box to box.
 */
export function GameBrowser() {
  const { shown, step } = useShelf()
  useArrowKeys(step)
  const game = GAMES.find((entry) => entry.id === shown)
  if (!game) return null
  const platform = game.platform ?? CASES[game.console].name
  const favourite = FAVOURITES.includes(game.id)
  return (
    <section className="record record--playing" aria-label="Le meuble de jeux">
      <p className="record__label">
        {favourite ? `Un favori · ${platform}` : platform} · {SHELF_ORDER.indexOf(game.id) + 1} / {SHELF_ORDER.length}
      </p>
      <div className="record__flip">
        <button type="button" className="record__arrow" aria-label="Jeu précédent" onClick={() => step(-1)}>
          ‹
        </button>
        <div aria-live="polite">
          <p className="record__title">{game.title}</p>
          {game.note && <p className="record__line">{game.note}</p>}
        </div>
        <button type="button" className="record__arrow" aria-label="Jeu suivant" onClick={() => step(1)}>
          ›
        </button>
      </div>
    </section>
  )
}
