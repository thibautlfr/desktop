import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { atLocalTime, daylightAt, localMinutes, parseTime, sunElevation, type Daylight } from './sun'

interface DaylightState {
  daylight: Daylight
  /** Minutes since midnight in La Rochelle, as the room shows it. */
  minutes: number
  /** The hour forced by ?time= or the settings, or null to follow the clock. */
  forced: number | null
  setForced: (minutes: number | null) => void
}

const DaylightContext = createContext<DaylightState | null>(null)

/** The room follows the clock: checked every minute while the page is open. */
const TICK = 60_000

/**
 * The time of day in La Rochelle, read on load and followed while the page
 * stays open. ?time=22:00 holds the room at that hour (today's sun).
 */
export function DaylightProvider({ children }: { children: ReactNode }) {
  const [forced, setForcedState] = useState<number | null>(() =>
    parseTime(new URLSearchParams(window.location.search).get('time')),
  )
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), TICK)
    // Back on a tab left in the background: catch up at once.
    const wake = () => document.visibilityState === 'visible' && setNow(new Date())
    document.addEventListener('visibilitychange', wake)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])

  const setForced = useCallback((minutes: number | null) => {
    setForcedState(minutes)
    const url = new URL(window.location.href)
    if (minutes === null) url.searchParams.delete('time')
    else {
      const m = Math.round(minutes) % 1440
      url.searchParams.set('time', `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`)
    }
    window.history.replaceState(null, '', url)
  }, [])

  const value = useMemo(() => {
    const instant = forced === null ? now : atLocalTime(forced, now)
    return {
      daylight: daylightAt(sunElevation(instant)),
      minutes: forced ?? localMinutes(now),
      forced,
      setForced,
    }
  }, [forced, now, setForced])

  return <DaylightContext.Provider value={value}>{children}</DaylightContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDaylight(): DaylightState {
  const state = useContext(DaylightContext)
  if (!state) throw new Error('useDaylight must be used inside DaylightProvider')
  return state
}
