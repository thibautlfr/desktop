import { useView } from '../scene/view'
import { GameBrowser } from './GameLabel'
import { ModeSwitch } from './ModeSwitch'
import { NowPlaying } from './RecordLabel'
import { Settings, useSettingsShown } from './Settings'

function Labels() {
  const { focus } = useView()
  return focus === 'cabinet' ? <GameBrowser /> : <NowPlaying />
}

/**
 * The paper labels over the scene: the title with its day and night
 * switch, the way back to the room, the settings, and the label of what
 * is shown (a record, or a game in front of the cabinet).
 */
export function Overlay() {
  const { focus, stand } = useView()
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
          Revenir à la pièce
          <kbd className="back__key">Échap</kbd>
        </button>
      ) : (
        settingsShown && <Settings onHide={() => setSettingsShown(false)} />
      )}
      {/* In front of the cabinet, the game shown takes the record's label. */}
      <Labels />
    </>
  )
}
