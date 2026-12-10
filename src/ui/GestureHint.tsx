import { useEffect, useState } from 'react'
import { useRoomShown } from '../loader/ready'
import { EXPORTING, param } from '../params'
import { useView } from '../scene/view'

/**
 * On a touch screen, once per visitor: a label taped at the bottom says
 * how to move about the room. It peels off at the first zoom, when the
 * visitor leaves the room, or after a while. The one instruction on the
 * page, approved by Thibaut on 2026-12-10: at first the gestures took
 * guessing, and a double tap seemed to break the room.
 */

/** Where it is remembered as seen. ?hints-reset forgets it, with the glints. */
const SEEN = 'desktop:gestures'
/** After the room appears, it waits this long, then stays this long. */
const DELAY = 1200
const SHOWN = 7000
/** How long it takes to peel off (index.css). */
const PEEL = 320

function firstVisitOnTouch() {
  if (EXPORTING || !window.matchMedia('(hover: none)').matches) return false
  try {
    if (param('hints-reset') !== null) localStorage.removeItem(SEEN)
    return localStorage.getItem(SEEN) !== '1'
  } catch {
    return false
  }
}

export function GestureHint() {
  const [wanted] = useState(firstVisitOnTouch)
  const [stage, setStage] = useState<'waiting' | 'shown' | 'peeling' | 'gone'>(wanted ? 'waiting' : 'gone')
  const roomShown = useRoomShown()
  const { focus, zoomed } = useView()

  useEffect(() => {
    if (stage !== 'waiting' || !roomShown) return
    const timer = setTimeout(() => setStage('shown'), DELAY)
    return () => clearTimeout(timer)
  }, [stage, roomShown])

  // It peels off after a while, or at once when done with: zoomed in, or off to an object.
  useEffect(() => {
    if (stage !== 'shown') return
    const done = zoomed || focus !== 'room'
    const timer = setTimeout(() => setStage('peeling'), done ? 0 : SHOWN)
    return () => clearTimeout(timer)
  }, [stage, zoomed, focus])

  useEffect(() => {
    if (stage !== 'peeling') return
    try {
      localStorage.setItem(SEEN, '1')
    } catch {
      // Private browsing: it will show again next time.
    }
    const timer = setTimeout(() => setStage('gone'), PEEL)
    return () => clearTimeout(timer)
  }, [stage])

  if (stage !== 'shown' && stage !== 'peeling') return null
  return (
    <p className={stage === 'peeling' ? 'gestures gestures--peeling' : 'gestures'} role="status">
      Pinch to zoom · drag to look around
    </p>
  )
}
