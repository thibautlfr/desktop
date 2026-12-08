import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect } from 'react'
import { BakeExporter } from './bake/BakeExporter'
import { RECORDS } from './data/records'
import { LightProvider, useLight } from './light/LightContext'
import { Experience } from './scene/Experience'
import { PlayerProvider, usePlayer } from './scene/player'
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
    </section>
  )
}

/**
 * Close to the crate (touch screens): the record shown, arrows to flip
 * through the crate, and a button to play it.
 */
function Browser() {
  const { hovered, flip, toggle } = usePlayer()
  const { stand } = useView()
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') flip(-1)
      if (event.key === 'ArrowRight') flip(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flip])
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
function NowPlaying() {
  const { chosen, track, hovered, status, stop } = usePlayer()
  const { focus } = useView()
  if (focus === 'crate') return <Browser />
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

/** Day or night, a two-way switch on the title label. */
function ModeSwitch() {
  const { mode, setMode } = useLight()
  return (
    <div className="mode" role="group" aria-label="Lumière de la pièce">
      {(['day', 'night'] as const).map((name) => (
        <button
          key={name}
          type="button"
          className="mode__option"
          aria-pressed={mode === name}
          onClick={() => setMode(name)}
        >
          <span aria-hidden="true">{name === 'day' ? '☀' : '☾'}</span>
          {name === 'day' ? 'Jour' : 'Nuit'}
        </button>
      ))}
    </div>
  )
}

function Overlay() {
  const { focus, stand } = useView()
  const away = focus !== 'room'
  return (
    <>
      {/* Away from the room, the title steps aside: it would cover the portfolio. */}
      <header className={away ? 'title title--away' : 'title'}>
        <h1 className="title__name">desktop</h1>
        <p className="title__line">Le bureau de Thibaut Lefrançois, en 3D</p>
        <ModeSwitch />
      </header>
      {away ? (
        <button type="button" className="back" onClick={stand}>
          Revenir à la pièce
          <kbd className="back__key">Échap</kbd>
        </button>
      ) : (
        showSettings && <Settings />
      )}
      <NowPlaying />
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
      <LightProvider>
        <ViewProvider>
          <PlayerProvider>
            <Stage />
            <Overlay />
          </PlayerProvider>
        </ViewProvider>
      </LightProvider>
    </ThemeProvider>
  )
}
