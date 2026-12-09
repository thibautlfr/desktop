import { RECORDS } from '../data/records'
import { usePlayer } from '../scene/player'
import { useView } from '../scene/view'
import { useArrowKeys } from './useArrowKeys'

/**
 * Close to the crate (touch screens): the record shown, arrows to flip
 * through the crate, and a button to play it.
 */
function CrateBrowser() {
  const { hovered, flip, toggle } = usePlayer()
  const { stand } = useView()
  useArrowKeys(flip)
  if (hovered === null) return null
  const record = RECORDS[hovered]
  return (
    <section className="record record--playing" aria-label="The record crate">
      <p className="record__label">
        In the crate · {hovered + 1}&nbsp;/&nbsp;{RECORDS.length}
      </p>
      <div className="record__flip">
        <button type="button" className="record__arrow" aria-label="Previous record" onClick={() => flip(-1)}>
          ‹
        </button>
        <div aria-live="polite">
          <p className="record__title">{record.title}</p>
          <p className="record__artist">{record.artist}</p>
        </div>
        <button type="button" className="record__arrow" aria-label="Next record" onClick={() => flip(1)}>
          ›
        </button>
      </div>
      <button
        type="button"
        className="record__stop"
        onClick={() => {
          toggle(hovered)
          stand()
        }}
      >
        Put it on the turntable
      </button>
    </section>
  )
}

/** What is on the turntable, or the record under the pointer in the crate. */
export function NowPlaying() {
  const { chosen, track, hovered, status, stop } = usePlayer()
  const { focus } = useView()
  if (focus === 'crate') return <CrateBrowser />
  const index = chosen ?? (focus === 'desk' ? null : hovered)
  if (index === null) return null
  const record = RECORDS[index]
  const playing = chosen !== null
  const line = !playing
    ? 'Click to listen'
    : status === 'error'
      ? `${track?.title}, no sound: Deezer isn’t answering`
      : status === 'loading'
        ? 'The needle drops…'
        : `♪ ${track?.title}, 30 s preview`
  return (
    <section className={playing ? 'record record--playing' : 'record'} aria-live="polite">
      <p className="record__label">{playing ? 'On the turntable' : 'In the crate'}</p>
      <p className="record__title">{record.title}</p>
      <p className="record__artist">{record.artist}</p>
      <p className="record__line">{line}</p>
      {playing && (
        <button type="button" className="record__stop" onClick={stop}>
          Put the record away
        </button>
      )}
    </section>
  )
}
