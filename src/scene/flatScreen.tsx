import { useSyncExternalStore } from 'react'
import { usePortfolioFrame } from './portfolioFrame'
import { PORTFOLIO_ORIGIN, useView } from './view'

/**
 * Phones and tablets: no mouse, or a screen too narrow for the portfolio's
 * desktop layout. There the page on the monitor would be a 1280 px wide
 * page shrunk to a third of the screen, inside a CSS 3D transform where
 * mobile browsers scroll and zoom it badly. Seated, these visitors get the
 * portfolio as a flat page instead, at their own width.
 */
const FLAT = '(hover: none), (max-width: 820px)'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(FLAT)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export function useFlatScreen() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FLAT).matches,
    () => false,
  )
}

/**
 * The portfolio as a plain page, framed like the monitor, once the camera
 * has reached the seat. Loaded with the room so it opens at once.
 */
export function FlatScreen() {
  const flat = useFlatScreen()
  const { seated } = useView()
  const frame = usePortfolioFrame(seated)
  if (!flat) return null
  return (
    <div className={seated ? 'flatscreen flatscreen--open' : 'flatscreen'} aria-hidden={!seated}>
      <iframe
        {...frame}
        className="flatscreen__frame"
        src={PORTFOLIO_ORIGIN}
        title="Thibaut Lefrançois’s portfolio"
        loading="eager"
        tabIndex={seated ? 0 : -1}
      />
    </div>
  )
}
