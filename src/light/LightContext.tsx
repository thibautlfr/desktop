import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTheme } from '../theme/ThemeContext'
import { isMode, mixFor, type LightMix, type Mode, type Switches } from './light'

interface LightState {
  mode: Mode
  mix: LightMix
  switches: Switches
  /** Day or night, chosen by the visitor: the system's theme no longer decides. */
  setMode: (mode: Mode) => void
  toggle: (lamp: keyof Switches) => void
}

const LightContext = createContext<LightState | null>(null)

const DARK = '(prefers-color-scheme: dark)'

function systemMode(): Mode {
  return window.matchMedia?.(DARK).matches ? 'night' : 'day'
}

/**
 * Day or night. It follows the visitor's system theme (dark is night)
 * until they pick one with the switch in the title. ?light=day or
 * ?light=night forces one (the link preview, checks).
 */
export function LightProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<Mode | null>(() => {
    const value = new URLSearchParams(window.location.search).get('light')
    return isMode(value) ? value : null
  })
  const [system, setSystem] = useState<Mode>(systemMode)
  const [switches, setSwitches] = useState<Switches>({ lightbar: true, lamp: true })

  useEffect(() => {
    const query = window.matchMedia?.(DARK)
    if (!query) return
    const change = () => setSystem(systemMode())
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])

  const toggle = useCallback(
    (lamp: keyof Switches) => setSwitches((current) => ({ ...current, [lamp]: !current[lamp] })),
    [],
  )

  // The page around the room follows the light: the palette's day or night ground.
  const { theme } = useTheme()
  const mode = chosen ?? system
  const background = mode === 'night' ? theme.palette.backgroundNight : theme.palette.background
  useEffect(() => {
    document.documentElement.style.setProperty('--scene-background', background)
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => (meta.content = background))
  }, [background])

  const value = useMemo(() => {
    return { mode, mix: mixFor(mode, switches), switches, setMode: setChosen, toggle }
  }, [mode, switches, toggle])

  return <LightContext.Provider value={value}>{children}</LightContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLight(): LightState {
  const state = useContext(LightContext)
  if (!state) throw new Error('useLight must be used inside LightProvider')
  return state
}
