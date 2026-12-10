import { useView } from '../scene/view'
import { GameBrowser } from './GameLabel'
import { GestureHint } from './GestureHint'
import { ModeSwitch } from './ModeSwitch'
import { NowPlaying } from './RecordLabel'
import { Settings, useSettingsShown } from './Settings'

function Labels() {
  const { focus } = useView()
  return focus === 'cabinet' ? <GameBrowser /> : <NowPlaying />
}

/**
 * The paper labels over the scene: the title with its day and night
 * switch, the way back to the room (or, zoomed in, to the whole room),
 * the settings, the label of what is shown (a record, or a game in front
 * of the cabinet), and on a touch screen the gestures, once.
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
      {/* In front of the cabinet, the game shown takes the record's label. */}
      <Labels />
    </>
  )
}
