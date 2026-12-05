import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { Experience } from './scene/Experience'
import { ThemeProvider, useTheme } from './theme/ThemeContext'
import { themes, type StyleName } from './theme/themes'

function StyleSwitch() {
  const { theme, setStyle } = useTheme()
  return (
    <div className="switch" role="group" aria-label="Style">
      {(Object.keys(themes) as StyleName[]).map((name) => (
        <button
          key={name}
          type="button"
          className="switch__option"
          aria-pressed={theme.name === name}
          onClick={() => setStyle(name)}
        >
          {themes[name].label}
        </button>
      ))}
    </div>
  )
}

function Overlay() {
  return (
    <>
      <header className="title">
        <h1 className="title__name">desktop</h1>
        <p className="title__line">Le bureau de Thibaut Lefrançois, en 3D</p>
      </header>
      <StyleSwitch />
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="stage">
        <Canvas
          orthographic
          shadows
          flat
          dpr={[1, 2]}
          camera={{ position: [-6, 5.4, 6], zoom: 150, near: 0.1, far: 40 }}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Canvas>
      </div>
      <Overlay />
    </ThemeProvider>
  )
}
