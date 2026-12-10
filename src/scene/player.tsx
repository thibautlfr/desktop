import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { track as trackEvent } from '../analytics'
import { TurntableSound } from '../audio/turntable'
import { previewUrl } from '../data/deezer'
import { RECORDS, type Track } from '../data/records'

/**
 * The turntable and its crate: which record the visitor asked for, and the
 * sound. The scene moves the record onto the turntable and tells the
 * player when the stylus is down; the preview starts then.
 */
type Status = 'idle' | 'loading' | 'playing' | 'error'

interface PlayerState {
  /** The record asked for, or null to put it back in the crate. */
  chosen: number | null
  /** The track drawn on the chosen record. */
  track: Track | null
  /** The record under the pointer in the crate. */
  hovered: number | null
  status: Status
  toggle: (index: number) => void
  stop: () => void
  hover: (index: number | null) => void
  /**
   * Flips through the crate by steps (touch screens, close to it), from the
   * record shown, skipping the one on the turntable. 0 shows one.
   */
  flip: (step: number) => void
  /** The scene: the stylus of this record is down (or lifted, with null). */
  stylus: (index: number | null) => void
}

const PlayerContext = createContext<PlayerState | null>(null)

/** Deezer's previews last 30 s: a record Deezer gave no sound for turns as long. */
const PREVIEW_SECONDS = 30

/** Seconds the music takes to fade when the record is put away, and at the end of the preview. */
const FADE_STOP = 0.8
const FADE_END = 3

/** A short silent WAV, played within the click so Safari lets the preview play later. */
function silence() {
  const samples = 800
  const buffer = new ArrayBuffer(44 + samples * 2)
  const view = new DataView(buffer)
  const text = (offset: number, value: string) =>
    [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)))
  text(0, 'RIFF')
  view.setUint32(4, 36 + samples * 2, true)
  text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, 8000, true)
  view.setUint32(28, 16000, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, samples * 2, true)
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }))
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<number | null>(null)
  const [track, setTrack] = useState<Track | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const audio = useRef<HTMLAudioElement | null>(null)
  /** The record player the preview sounds through, and its noises. */
  const sound = useRef<TurntableSound | null>(null)
  /** The preview waiting for the lead-in groove. */
  const pending = useRef<number | undefined>(undefined)
  /** The preview fading out, paused once silent. */
  const fading = useRef<number | undefined>(undefined)
  const silent = useRef<string | null>(null)
  /** The preview of the chosen record, once Deezer has signed it. */
  const preview = useRef<{ index: number; url: string } | null>(null)
  const down = useRef<number | null>(null)
  const chosenRef = useRef<number | null>(null)
  /** The last track drawn on each record, not to draw it twice in a row. */
  const last = useRef(new Map<number, number>())
  /** The record Deezer gave no sound for. */
  const failed = useRef<number | null>(null)
  /** That record, once its stylus is down: it turns in silence. */
  const [mute, setMute] = useState<number | null>(null)

  const element = useCallback(() => {
    if (!audio.current) {
      audio.current = new Audio()
      audio.current.preload = 'auto'
      sound.current = new TurntableSound(audio.current)
    }
    return audio.current
  }, [])

  /** Fades the preview out, then pauses it, unless another one has started meanwhile. */
  const fadeOut = useCallback(
    (seconds: number) => {
      const player = element()
      const wait = sound.current?.fadeOut(seconds) ?? 0
      window.clearTimeout(fading.current)
      if (!wait) return player.pause()
      const url = player.src
      fading.current = window.setTimeout(() => {
        if (player.src === url) player.pause()
      }, wait * 1000)
    },
    [element],
  )

  /**
   * Starts the preview when both the stylus is down and Deezer has answered.
   * Without Deezer, the record turns as long as a preview anyway, silent.
   */
  const start = useCallback(() => {
    const index = chosenRef.current
    if (index === null || down.current !== index) return
    if (failed.current === index) {
      setMute(index)
      return
    }
    if (preview.current?.index !== index) return
    const url = preview.current.url
    // The stylus has just landed: the lead-in groove crackles a moment first.
    const wait = sound.current?.leadIn() ?? 0
    if (wait > 0) {
      window.clearTimeout(pending.current)
      pending.current = window.setTimeout(start, wait * 1000)
      return
    }
    const player = element()
    window.clearTimeout(fading.current)
    player.src = url
    player.currentTime = 0
    sound.current?.fadeIn()
    player.play().then(
      () => chosenRef.current === index && setStatus('playing'),
      () => {
        if (chosenRef.current !== index) return
        failed.current = index
        setStatus('error')
        setMute(index)
      },
    )
  }, [element])

  const choose = useCallback(
    (index: number | null) => {
      const player = element()
      // A preview playing fades out; the element, started in an earlier click, needs no new one.
      const playing = !player.paused && player.src !== silent.current
      if (playing) fadeOut(FADE_STOP)
      else player.pause()
      window.clearTimeout(pending.current)
      chosenRef.current = index
      preview.current = null
      failed.current = null
      setMute(null)
      setChosen(index)
      if (index === null) {
        setTrack(null)
        setStatus('idle')
        sound.current?.rest()
        return
      }
      // Within the click: browsers only let the sound start there.
      sound.current?.wake()
      const { title, tracks } = RECORDS[index]
      trackEvent('desktop:record', { album: title })
      const fresh = tracks.length > 1 ? tracks.filter((t) => t.id !== last.current.get(index)) : tracks
      const drawn = fresh[Math.floor(Math.random() * fresh.length)]
      last.current.set(index, drawn.id)
      setTrack(drawn)
      setStatus('loading')
      // Within the click: Safari only lets a page play sound it started there.
      if (!playing) {
        silent.current ??= silence()
        player.src = silent.current
        player.play().catch(() => {})
      }
      previewUrl(drawn.id).then(
        (url) => {
          if (chosenRef.current !== index) return
          preview.current = { index, url }
          start()
        },
        () => {
          if (chosenRef.current !== index) return
          failed.current = index
          setStatus('error')
          start()
        },
      )
    },
    [element, start, fadeOut],
  )

  // A silent record goes back to the crate after a preview's length.
  useEffect(() => {
    if (mute === null) return
    const timer = window.setTimeout(() => choose(null), PREVIEW_SECONDS * 1000)
    return () => window.clearTimeout(timer)
  }, [mute, choose])

  const stylus = useCallback(
    (index: number | null) => {
      down.current = index
      if (index === null) sound.current?.stylusUp()
      else sound.current?.stylusDown()
      start()
    },
    [start],
  )

  // The preview is over, or the visitor left the page: back in the crate.
  useEffect(() => {
    const player = element()
    const ended = () => {
      if (player.src !== silent.current) choose(null)
    }
    // The last seconds of the preview fade out, rather than stop dead.
    let ending = false
    const time = () => {
      if (player.src === silent.current || player.paused) return
      const left = player.duration - player.currentTime
      if (!(left <= FADE_END)) {
        ending = false
        return
      }
      if (ending) return
      ending = true
      sound.current?.fadeOut(left)
    }
    player.addEventListener('timeupdate', time)
    const hidden = () => {
      if (!document.hidden) return
      sound.current?.sleep()
      if (chosenRef.current !== null) choose(null)
    }
    player.addEventListener('ended', ended)
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', hidden)
    return () => {
      player.removeEventListener('ended', ended)
      player.removeEventListener('timeupdate', time)
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', hidden)
    }
  }, [element, choose])

  const value = useMemo<PlayerState>(
    () => ({
      chosen,
      track,
      hovered,
      status,
      toggle: (index) => choose(chosenRef.current === index ? null : index),
      stop: () => choose(null),
      hover: setHovered,
      flip: (step) => {
        const n = RECORDS.length
        let index = hovered ?? (step < 0 ? 0 : n - 1)
        do index = (((index + (step || 1)) % n) + n) % n
        while (index === chosenRef.current)
        if (step === 0 && hovered !== null && hovered !== chosenRef.current) index = hovered
        setHovered(index)
      },
      stylus,
    }),
    [chosen, track, hovered, status, choose, stylus],
  )
  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

export function usePlayer() {
  const player = useContext(PlayerContext)
  if (!player) throw new Error('usePlayer outside PlayerProvider')
  return player
}
