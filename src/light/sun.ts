/**
 * Where the sun stands over La Rochelle, and the light it gives the room.
 *
 * The room's light is baked in two layers (scripts/bake.py): the sun and
 * the sky through an implied window, and the lamps (lightbar, screen, the
 * LED strip behind the desk, the VARMBLIXT on the right wall). The page
 * adds them up, each with a weight and a tint that follow the sun.
 */
import * as THREE from 'three'

/** La Rochelle. */
const LATITUDE = 46.16
const LONGITUDE = -1.15
export const TIME_ZONE = 'Europe/Paris'

const RAD = Math.PI / 180

/**
 * The sun's elevation above the horizon in degrees, at a given instant.
 * A low-precision solar position (about 0.01°): plenty for a lamp.
 */
export function sunElevation(date: Date, latitude = LATITUDE, longitude = LONGITUDE) {
  // Days since J2000.0 (2000-01-01 12:00 UTC).
  const d = date.getTime() / 86_400_000 - 10_957.5
  const g = (357.529 + 0.98560028 * d) * RAD
  const q = 280.459 + 0.98564736 * d
  const lambda = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD
  const epsilon = (23.439 - 0.00000036 * d) * RAD
  const ascension = Math.atan2(Math.cos(epsilon) * Math.sin(lambda), Math.cos(lambda))
  const declination = Math.asin(Math.sin(epsilon) * Math.sin(lambda))
  const sidereal = ((18.697374558 + 24.06570982441908 * d) * 15 + longitude) * RAD
  const hourAngle = sidereal - ascension
  const lat = latitude * RAD
  return (
    Math.asin(
      Math.sin(lat) * Math.sin(declination) + Math.cos(lat) * Math.cos(declination) * Math.cos(hourAngle),
    ) / RAD
  )
}

/** Minutes since midnight on La Rochelle's clock. */
export function localMinutes(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
  return hour * 60 + minute
}

/** Today at this time on La Rochelle's clock (minutes since midnight). */
export function atLocalTime(minutes: number, now = new Date()) {
  return new Date(now.getTime() + (minutes - localMinutes(now)) * 60_000)
}

/** "22:00" or "7h30" as minutes since midnight, or null. */
export function parseTime(value: string | null): number | null {
  const match = value?.match(/^(\d{1,2})(?:[:h](\d{2})?)?$/)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2] ?? 0)
  if (hour > 24 || minute > 59) return null
  return (hour * 60 + minute) % 1440
}

export function formatTime(minutes: number) {
  const m = Math.round(minutes) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export interface Daylight {
  /** The sun's elevation, degrees. */
  elevation: number
  /** The sun layer's tint and weight together (linear). */
  sun: THREE.Color
  /** The lamp layer's weight: full at night, softer by day. */
  lamps: number
  /** 0 by day, 1 at night: for the few live lights that follow it. */
  night: number
}

/**
 * The sun layer along the sun's elevation: white noon, golden low sun,
 * a pink dusk, the blue hour, then a faint blue moonlight.
 */
const SUN_KEYS: [elevation: number, color: string, strength: number][] = [
  [-14, '#5068b4', 0.2],
  [-8, '#5878c6', 0.24],
  [-4, '#c49cc0', 0.3],
  [0, '#ffb487', 0.6],
  [6, '#ffdcb6', 0.88],
  [20, '#ffffff', 1],
]

const smooth = (t: number) => t * t * (3 - 2 * t)

export function daylightAt(elevation: number): Daylight {
  const sun = new THREE.Color()
  const first = SUN_KEYS[0]
  const last = SUN_KEYS[SUN_KEYS.length - 1]
  if (elevation <= first[0]) sun.set(first[1]).multiplyScalar(first[2])
  else if (elevation >= last[0]) sun.set(last[1]).multiplyScalar(last[2])
  else {
    const i = SUN_KEYS.findIndex(([e]) => e > elevation)
    const [e0, c0, s0] = SUN_KEYS[i - 1]
    const [e1, c1, s1] = SUN_KEYS[i]
    const t = smooth((elevation - e0) / (e1 - e0))
    const a = new THREE.Color(c0).multiplyScalar(s0)
    const b = new THREE.Color(c1).multiplyScalar(s1)
    sun.copy(a).lerp(b, t)
  }
  // Dusk to dark: from the sun on the horizon to the end of civil twilight.
  const night = smooth(THREE.MathUtils.clamp((2 - elevation) / 8, 0, 1))
  return { elevation, sun, lamps: THREE.MathUtils.lerp(0.3, 1.3, night), night }
}

/** The glowing parts that dim by day: the lamps someone switches on at night. */
export const NIGHT_GLOWS = new Set(['lampGlow', 'ledGlow'])

/** A glowing part's colour at this hour: the night lamps dim by day. */
export function glowColor(tint: string, color: string, daylight: Daylight) {
  if (!NIGHT_GLOWS.has(tint)) return color
  return `#${new THREE.Color(color).multiplyScalar(daylight.lamps).getHexString()}`
}
