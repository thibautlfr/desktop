import { SETTINGS_AVAILABLE } from '../params'

/**
 * How the turntable sounds: its volume, and how much of a record it sounds
 * like (0: the preview as Deezer sends it, 1: the full effect, up to 1.5).
 * The settings panel changes it live, to try by ear; online, it is fixed:
 * volume 0.3 and vinyl 0.8, chosen by Thibaut on 2026-12-09.
 */
export interface Mix {
  volume: number
  vintage: number
}

export const DEFAULT_MIX: Mix = { volume: 0.3, vintage: 0.8 }

export const MIX_RANGE = {
  volume: { min: 0, max: 1, step: 0.05 },
  vintage: { min: 0, max: 1.5, step: 0.05 },
} as const

/** Where the settings panel remembers the mix being tried. */
const STORED = 'desktop:turntable-mix'

function stored(): Mix {
  if (!SETTINGS_AVAILABLE) return DEFAULT_MIX
  try {
    return { ...DEFAULT_MIX, ...(JSON.parse(localStorage.getItem(STORED) ?? '{}') as Partial<Mix>) }
  } catch {
    return DEFAULT_MIX
  }
}

let current = stored()
const listeners = new Set<(mix: Mix) => void>()

export const getMix = () => current

export function setMix(change: Partial<Mix>) {
  current = { ...current, ...change }
  try {
    localStorage.setItem(STORED, JSON.stringify(current))
  } catch {
    // Private browsing: the mix holds until the reload.
  }
  listeners.forEach((listener) => listener(current))
}

export function onMix(listener: (mix: Mix) => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
