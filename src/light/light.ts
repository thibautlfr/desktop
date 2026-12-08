/**
 * Day or night, and the two lamps a visitor can switch.
 *
 * The room's light is baked in four layers on the same UVs
 * (scripts/bake.py): the sun and the sky through an implied window; the
 * desk (the screen, the LED strips behind it, in the game cabinet and over the painting); the lightbar; the VARMBLIXT
 * on the right wall. The page adds them up with the weights below.
 */
import * as THREE from 'three'

export type Mode = 'day' | 'night'

export interface Switches {
  lightbar: boolean
  lamp: boolean
}

/** What each layer weighs: the sun layer as a tint, the others as a factor. */
export interface LightMix {
  sun: THREE.Color
  desk: number
  lightbar: number
  lamp: number
  /** 0 by day, 1 at night: for the few live lights that follow it. */
  night: number
}

/** By day the sun does the work and the lamps barely show. */
const LAMPS_BY_DAY = 0.3
const LAMPS_AT_NIGHT = 1.3
/** At night the sun layer becomes a faint blue moonlight. */
const MOON = '#5068b4'
const MOON_STRENGTH = 0.2

export function mixFor(mode: Mode, switches: Switches): LightMix {
  const night = mode === 'night'
  const lamps = night ? LAMPS_AT_NIGHT : LAMPS_BY_DAY
  return {
    sun: night ? new THREE.Color(MOON).multiplyScalar(MOON_STRENGTH) : new THREE.Color(1, 1, 1),
    desk: lamps,
    lightbar: switches.lightbar ? lamps : 0,
    lamp: switches.lamp ? lamps : 0,
    night: night ? 1 : 0,
  }
}

/** How bright a glowing part is: the lightbar's strip goes dark when switched off. */
export function glowWeight(tint: string, mix: LightMix) {
  if (tint === 'lightbarGlow') return mix.lightbar > 0 ? 1 : 0.08
  if (tint === 'ledGlow' || tint === 'nicheGlow' || tint === 'paintingGlow') return Math.min(mix.desk, 1)
  return 1
}

/** A glowing part's colour under this mix. */
export function glowColor(tint: string, color: string, mix: LightMix) {
  const weight = glowWeight(tint, mix)
  if (weight === 1) return color
  return `#${new THREE.Color(color).multiplyScalar(weight).getHexString()}`
}

export function isMode(value: string | null): value is Mode {
  return value === 'day' || value === 'night'
}
