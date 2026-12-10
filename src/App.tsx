import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { BakeExporter } from './bake/BakeExporter'
import { LightProvider } from './light/LightContext'
import { Loader } from './loader/Loader'
import { SceneReady } from './loader/ready'
import { EXPORTING } from './params'
import { Experience } from './scene/Experience'
import { FlatScreen } from './scene/flatScreen'
import { HintsProvider } from './scene/hints'
import { PlayerProvider } from './scene/player'
import { BookshelfProvider } from './scene/bookshelf'
import { ShelfProvider } from './scene/shelf'
import { useView, ViewProvider } from './scene/view'
import { ThemeProvider } from './theme/ThemeContext'
import { Overlay } from './ui/Overlay'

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
          {EXPORTING && <BakeExporter />}
          <SceneReady />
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
            <ShelfProvider>
              <BookshelfProvider>
                <HintsProvider>
                  <Stage />
                  <FlatScreen />
                  <Overlay />
                  <Loader />
                </HintsProvider>
              </BookshelfProvider>
            </ShelfProvider>
          </PlayerProvider>
        </ViewProvider>
      </LightProvider>
    </ThemeProvider>
  )
}
