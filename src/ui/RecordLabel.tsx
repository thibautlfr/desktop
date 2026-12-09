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
    <section className="record record--playing" aria-label="Le bac de vinyles">
      <p className="record__label">
        Dans le bac · {hovered + 1} / {RECORDS.length}
      </p>
      <div className="record__flip">
        <button type="button" className="record__arrow" aria-label="Disque précédent" onClick={() => flip(-1)}>
          ‹
        </button>
        <div aria-live="polite">
          <p className="record__title">{record.title}</p>
          <p className="record__artist">{record.artist}</p>
        </div>
        <button type="button" className="record__arrow" aria-label="Disque suivant" onClick={() => flip(1)}>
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
        Le poser sur la platine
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
    ? 'Clique pour l’écouter'
    : status === 'error'
      ? `${track?.title}, sans le son : Deezer ne répond pas`
      : status === 'loading'
        ? 'Le diamant se pose…'
        : `♪ ${track?.title}, extrait de 30 s`
  return (
    <section className={playing ? 'record record--playing' : 'record'} aria-live="polite">
      <p className="record__label">{playing ? 'Sur la platine' : 'Dans le bac'}</p>
      <p className="record__title">{record.title}</p>
      <p className="record__artist">{record.artist}</p>
      <p className="record__line">{line}</p>
      {playing && (
        <button type="button" className="record__stop" onClick={stop}>
          Ranger le disque
        </button>
      )}
    </section>
  )
}
