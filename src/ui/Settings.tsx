import { useEffect, useState, useSyncExternalStore } from 'react'
import { MIX_RANGE, getMix, onMix, setMix, type Mix } from '../audio/mix'
import { SETTINGS_AVAILABLE } from '../params'
import { useTheme } from '../theme/ThemeContext'
import { finishes, palettes, type Finish, type PaletteName } from '../theme/themes'

/** Where the settings panel remembers it was hidden. */
const SETTINGS_HIDDEN = 'desktop:settings-hidden'

/**
 * The settings panel, unless hidden: its × hides it, the S key shows or
 * hides it again, and the choice survives a reload.
 */
export function useSettingsShown() {
  const [shown, setShown] = useState(() => localStorage.getItem(SETTINGS_HIDDEN) !== '1')
  useEffect(() => {
    if (!SETTINGS_AVAILABLE) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 's' || event.metaKey || event.ctrlKey || event.altKey) return
      setShown((value) => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    if (shown) localStorage.removeItem(SETTINGS_HIDDEN)
    else localStorage.setItem(SETTINGS_HIDDEN, '1')
  }, [shown])
  return [SETTINGS_AVAILABLE && shown, setShown] as const
}

/** The turntable's mix, to try by ear while a record plays. */
function MixSlider({ name, label }: { name: keyof Mix; label: string }) {
  const mix = useSyncExternalStore(onMix, getMix)
  const id = `mix-${name}`
  return (
    <label className="settings__slider" htmlFor={id}>
      {label}
      <input
        id={id}
        type="range"
        {...MIX_RANGE[name]}
        value={mix[name]}
        onChange={(event) => setMix({ [name]: Number(event.target.value) })}
      />
      <output htmlFor={id}>{mix[name].toFixed(2)}</output>
    </label>
  )
}

export function Settings({ onHide }: { onHide: () => void }) {
  const { theme, setPalette, setFinish } = useTheme()
  return (
    <section className="settings" aria-label="Scene settings">
      <button
        type="button"
        className="settings__hide"
        aria-label="Hide the settings (S shows them again)"
        title="Hide the settings (S shows them again)"
        onClick={onHide}
      >
        ×
      </button>
      <div className="settings__row">
        <span className="settings__label" id="palette-label">
          Palette
        </span>
        <div className="switch" role="group" aria-labelledby="palette-label">
          {(Object.keys(palettes) as PaletteName[]).map((name) => (
            <button
              key={name}
              type="button"
              className="switch__option"
              aria-pressed={theme.paletteName === name}
              title={palettes[name].note}
              onClick={() => setPalette(name)}
            >
              <span className="switch__swatch" aria-hidden="true">
                <i style={{ background: palettes[name].palette.wallBack }} />
                <i style={{ background: palettes[name].palette.wallRight }} />
                <i style={{ background: palettes[name].palette.background }} />
              </span>
              {palettes[name].label}
            </button>
          ))}
        </div>
      </div>
      <div className="settings__row">
        <span className="settings__label" id="finish-label">
          Render
        </span>
        <div className="switch" role="group" aria-labelledby="finish-label">
          {(Object.keys(finishes) as Finish[]).map((name) => (
            <button
              key={name}
              type="button"
              className="switch__option"
              aria-pressed={theme.finish === name}
              onClick={() => setFinish(name)}
            >
              {finishes[name].label}
            </button>
          ))}
        </div>
      </div>
      <div className="settings__row">
        <span className="settings__label">Turntable</span>
        <div className="settings__sliders">
          <MixSlider name="volume" label="Volume" />
          <MixSlider name="vintage" label="Vinyl" />
        </div>
      </div>
    </section>
  )
}
