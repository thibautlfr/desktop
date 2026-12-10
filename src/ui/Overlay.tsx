import { useBookshelf } from '../scene/bookshelf'
import { useView } from '../scene/view'
import { BookLabel } from './BookLabel'
import { GameBrowser } from './GameLabel'
import { GestureHint } from './GestureHint'
import { ModeSwitch } from './ModeSwitch'
import { NowPlaying } from './RecordLabel'
import { Settings, useSettingsShown } from './Settings'

function Labels() {
  const { focus } = useView()
  const { shownBook } = useBookshelf()
  if (focus === 'cabinet') return <GameBrowser />
  // Seated, the portfolio has the screen: the record's label waits until
  // the visitor stands up, while the record plays on.
  if (focus === 'desk') return null
  // A Hunger Games book out of its row takes the record's label a moment.
  return shownBook ? <BookLabel /> : <NowPlaying />
}

/**
 * The paper labels over the scene: the title with its day and night
 * switch, the way back to the room (or, zoomed in, to the whole room),
 * the settings, the label of what is shown (a record, a book under the
 * pointer, or a game in front of the cabinet), and on a touch screen the
 * gestures, once.
 */
export function Overlay() {
  const { focus, stand, zoomed, wholeRoom } = useView()
  const away = focus !== 'room'
  const [settingsShown, setSettingsShown] = useSettingsShown()
  return (
    <>
      {/* Away from the room, the title steps aside: it would cover the portfolio. */}
      <header className={away ? 'title title--away' : 'title'}>
        <h1 className="title__name">desktop</h1>
        <ModeSwitch />
      </header>
      {away ? (
        <button type="button" className="back" onClick={stand}>
          Back to the room
          <kbd className="back__key">Esc</kbd>
        </button>
      ) : (
        <>
          {zoomed && (
            // Over the settings' corner, the label goes to the top.
            <button
              type="button"
              className={settingsShown ? 'back back--room back--top' : 'back back--room'}
              onClick={wholeRoom}
            >
              Whole room
              <kbd className="back__key">Esc</kbd>
            </button>
          )}
          {settingsShown && <Settings onHide={() => setSettingsShown(false)} />}
        </>
      )}
      <GestureHint />
      {/* One label at a time: the game or the book shown takes the record's place, and seated there is none. */}
      <Labels />
    </>
  )
}
