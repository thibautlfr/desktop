import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isFinish, isPaletteName, makeTheme, type Finish, type PaletteName, type Theme } from './themes'

interface ThemeState {
  theme: Theme
  setPalette: (palette: PaletteName) => void
  setFinish: (finish: Finish) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

function readParam<T extends string>(name: string, check: (v: string | null) => v is T, fallback: T): T {
  const value = new URLSearchParams(window.location.search).get(name)
  return check(value) ? value : fallback
}

function writeParam(name: string, value: string) {
  const url = new URL(window.location.href)
  url.searchParams.set(name, value)
  window.history.replaceState(null, '', url)
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [palette, setPaletteState] = useState<PaletteName>(() => readParam('palette', isPaletteName, 'shader'))
  const [finish, setFinishState] = useState<Finish>(() => readParam('finish', isFinish, 'baked'))
  const theme = useMemo(() => makeTheme(palette, finish), [palette, finish])

  const setPalette = useCallback((next: PaletteName) => {
    setPaletteState(next)
    writeParam('palette', next)
  }, [])

  const setFinish = useCallback((next: Finish) => {
    setFinishState(next)
    writeParam('finish', next)
  }, [])

  useEffect(() => {
    document.documentElement.style.setProperty('--scene-background', theme.palette.background)
  }, [theme.palette.background])

  return <ThemeContext.Provider value={{ theme, setPalette, setFinish }}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeState {
  const state = useContext(ThemeContext)
  if (!state) throw new Error('useTheme must be used inside ThemeProvider')
  return state
}
