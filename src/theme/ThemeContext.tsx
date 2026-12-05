import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { isStyleName, themes, type StyleName, type Theme } from './themes'

interface ThemeState {
  theme: Theme
  setStyle: (style: StyleName) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

function readStyleFromUrl(): StyleName {
  const value = new URLSearchParams(window.location.search).get('style')
  return isStyleName(value) ? value : 'identity'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [style, setStyleState] = useState<StyleName>(readStyleFromUrl)

  const setStyle = useCallback((next: StyleName) => {
    setStyleState(next)
    const url = new URL(window.location.href)
    url.searchParams.set('style', next)
    window.history.replaceState(null, '', url)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.style = style
    document.documentElement.style.setProperty('--scene-background', themes[style].palette.background)
  }, [style])

  return <ThemeContext.Provider value={{ theme: themes[style], setStyle }}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeState {
  const state = useContext(ThemeContext)
  if (!state) throw new Error('useTheme must be used inside ThemeProvider')
  return state
}
