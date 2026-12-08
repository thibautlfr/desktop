import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { BakeExporter } from './bake/BakeExporter'
import { DaylightProvider, useDaylight } from './light/DaylightContext'
import { formatTime } from './light/sun'
import { Experience } from './scene/Experience'
import { useView, ViewProvider } from './scene/view'
import { ThemeProvider, useTheme } from './theme/ThemeContext'
import { finishes, palettes, type Finish, type PaletteName } from './theme/themes'

/** `pnpm bake` opens the page with ?bake=export to hand the room to Blender. */
const params = new URLSearchParams(window.location.search)
const exporting = params.get('bake') === 'export'
/** The palette and finish switches are a work tool: in dev, or with ?settings. */
const showSettings = import.meta.env.DEV || params.has('settings')

function Settings() {
  const { theme, setPalette, setFinish } = useTheme()
  const { minutes, forced, setForced } = useDaylight()
  return (
    <section className="settings" aria-label="Réglages de la scène">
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
          Rendu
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
        <label className="settings__label" htmlFor="time">
          Heure
        </label>
        <input
          id="time"
          className="settings__range"
          type="range"
          min={0}
          max={1439}
          step={5}
          value={minutes}
          onChange={(event) => setForced(Number(event.target.value))}
        />
        <button
          type="button"
          className="switch__option"
          aria-pressed={forced === null}
          title="Suivre l’heure de La Rochelle"
          onClick={() => setForced(null)}
        >
          {forced === null ? `Auto · ${formatTime(minutes)}` : formatTime(minutes)}
        </button>
      </div>
    </section>
  )
}

function Overlay() {
  const { seated, stand } = useView()
  return (
    <>
      {/* Seated, the title steps aside: it would cover the portfolio. */}
      <header className={seated ? 'title title--away' : 'title'}>
        <h1 className="title__name">desktop</h1>
        <p className="title__line">Le bureau de Thibaut Lefrançois, en 3D</p>
        <p className="title__hint">
          <span aria-hidden="true">→ </span>Clique sur l'écran pour t'asseoir
        </p>
      </header>
      {seated ? (
        <button type="button" className="back" onClick={stand}>
          Revenir à la pièce
          <kbd className="back__key">Échap</kbd>
        </button>
      ) : (
        showSettings && <Settings />
      )}
    </>
  )
}

function Stage() {
  const { seated } = useView()
  return (
    <div className={seated ? 'stage stage--seated' : 'stage'}>
      <Canvas
        shadows
        flat
        dpr={[1, 2]}
        camera={{ position: [-6, 5.4, 6], fov: 12, near: 0.05, far: 80 }}
        gl={{ antialias: false, alpha: true, stencil: false }}
      >
        <Suspense fallback={null}>
          <Experience />
          {exporting && <BakeExporter />}
        </Suspense>
      </Canvas>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <DaylightProvider>
        <ViewProvider>
          <Stage />
          <Overlay />
        </ViewProvider>
      </DaylightProvider>
    </ThemeProvider>
  )
}
