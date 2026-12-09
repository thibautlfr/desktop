import { useProgress } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import { useSceneReady } from './ready'
import './loader.css'

/**
 * The loader is the title label sticking itself together: index.html draws
 * it empty, its letters dotted, before any script runs; this drives it.
 * Each letter of "desktop" sticks on as the room comes in, the tape across
 * its top unrolls with the percentage, then the label flies to its corner
 * and becomes the page's title while the room rises in behind it.
 *
 * The <html> element carries two classes from index.html until then:
 * is-room-hidden (the canvas waits, transparent) and is-loading (the real
 * title and the other labels wait).
 */

/** Before the scene mounts, its images are unknown: the room's files fill this much. */
const ROOM_SHARE = 70
/** How far past the files counted the label may creep while waiting. */
const CREEP = 12
/** Never stuck on a hung image: once the scene is up, leave after this long. */
const IMAGES_TIMEOUT = 15_000
/** How long the label takes to fly to its corner (loader.css). */
const FLIGHT = 820
/** How long the real title takes to fade in under it (index.css). */
const TITLE_FADE = 320

const root = document.documentElement

function reveal() {
  root.classList.remove('is-room-hidden', 'is-loading')
}

export function Loader() {
  const { progress, active, loaded, total } = useProgress()
  const ready = useSceneReady()

  // What the label aims for. The room's files fill it to ROOM_SHARE; once
  // the scene is up, the images it asked for fill the rest. It only ever
  // moves forward, though the count of files grows on the way.
  const target = useRef(0)
  const loadedAtReady = useRef<number | null>(null)
  useEffect(() => {
    let goal = (progress * ROOM_SHARE) / 100
    if (ready) {
      loadedAtReady.current ??= loaded
      const left = total - loadedAtReady.current
      goal = !active || left <= 0 ? 100 : ROOM_SHARE + ((100 - ROOM_SHARE) * (loaded - loadedAtReady.current)) / left
    }
    target.current = Math.max(target.current, goal)
  }, [ready, progress, active, loaded, total])

  // Images that never answer: give up on them a while after the scene is up.
  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => (target.current = 100), IMAGES_TIMEOUT)
    return () => clearTimeout(timer)
  }, [ready])

  useEffect(() => {
    const label = document.getElementById('loader')
    if (!label) {
      // No label to drive (it was taken out): just show the room when it is there.
      return
    }
    const letters = [...label.querySelectorAll<HTMLElement>('.loader__letters span')]
    const percent = label.querySelector<HTMLElement>('.loader__pct')
    const timers: number[] = []
    let frame = 0
    let shown = 0
    let last = performance.now()
    let fullSince = 0

    const paint = (value: number) => {
      const whole = Math.floor(value)
      label.style.setProperty('--p', String(value / 100))
      label.setAttribute('aria-valuenow', String(whole))
      if (percent) percent.textContent = String(whole)
      letters.forEach((letter, i) => letter.classList.toggle('on', value / 100 >= (i + 1) / (letters.length + 1)))
    }

    const leave = () => {
      label.classList.add('loader--leaving')
      label.classList.remove('loader--loading')
      root.classList.remove('is-room-hidden')
      timers.push(
        window.setTimeout(() => {
          // The real title fades in under the label, then the label peels off.
          root.classList.remove('is-loading')
          timers.push(
            window.setTimeout(() => {
              label.classList.add('loader--gone')
              timers.push(window.setTimeout(() => label.remove(), 300))
            }, TITLE_FADE),
          )
        }, FLIGHT),
      )
    }

    const tick = (now: number) => {
      const dt = Math.min(0.5, (now - last) / 1000)
      last = now
      const aim = target.current
      // Ease toward the files loaded. Files are counted, not weighed: while
      // a big one is on its way, creep on, slower and slower, a little past
      // the count, so the label never looks frozen.
      if (aim > shown) shown += (aim - shown) * (1 - Math.exp(-dt * (aim >= 100 ? 10 : 4)))
      if (aim < 100) {
        const ceiling = Math.min(aim + CREEP, 99)
        if (shown < ceiling) shown += (ceiling - shown) * (1 - Math.exp(-dt / 6))
      }
      if (aim >= 100 && shown > 99.5) {
        paint(100)
        fullSince ||= now
        // A beat on the full word before it flies off.
        if (now - fullSince > 260) return leave()
      } else {
        paint(shown)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      timers.forEach(clearTimeout)
      reveal()
      label.remove()
    }
  }, [])

  // Without the label, the page still waits for the room.
  useEffect(() => {
    if (!document.getElementById('loader') && ready && !active) reveal()
  }, [ready, active])

  return null
}
