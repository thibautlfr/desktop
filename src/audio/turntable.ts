import { getMix, onMix, type Mix } from './mix'
import { REVOLUTION, needleDrop, needleLift, surface } from './surface'

/**
 * The turntable's sound, in Web Audio. The preview's <audio> goes through a
 * record player: a narrower band (high-pass, low-pass, a little warmth), a
 * touch of saturation, a narrower stereo image, a slight wow and flutter.
 * Over it, the surface noise while the stylus is down, and the stylus
 * landing and lifting. The volume is a GainNode: on iOS Safari,
 * HTMLMediaElement.volume is read-only, a gain is not.
 *
 * Deezer's preview CDN (cdnt-preview.dzcdn.net) sends
 * Access-Control-Allow-Origin: *, checked on 2026-12-09, so the element can
 * be read with crossOrigin = 'anonymous'. Should it stop, the preview fails
 * to load and the record turns silent with its crackles, as when Deezer
 * does not answer.
 */

/** Seconds of lead-in groove between the stylus landing and the music. */
const LEAD_IN = 0.9

/** Seconds the music takes to rise once it starts. */
const FADE_IN = 1.5

/** A soft-clipping curve, unity gain for quiet sounds: tanh(k x) / k. */
function saturation(k = 2.5, samples = 2048) {
  const curve = new Float32Array(samples)
  for (let i = 0; i < samples; i++) {
    const x = (i / (samples - 1)) * 2 - 1
    curve[i] = Math.tanh(k * x) / k
  }
  return curve
}

function buffer(ctx: AudioContext, channels: Float32Array[]) {
  const out = ctx.createBuffer(channels.length, channels[0].length, ctx.sampleRate)
  channels.forEach((data, i) => out.copyToChannel(data as Float32Array<ArrayBuffer>, i))
  return out
}

interface Graph {
  ctx: AudioContext
  master: GainNode
  /** The music alone, for its fades: the crackles go on under it. */
  music: GainNode
  bed: GainNode
  noises: GainNode
  highpass: BiquadFilterNode
  warmth: BiquadFilterNode
  lowpass: BiquadFilterNode
  dry: GainNode
  wet: GainNode
  straight: [GainNode, GainNode]
  crossed: [GainNode, GainNode]
  wow: GainNode
  flutter: GainNode
  surface: AudioBuffer
  drop: AudioBuffer
  lift: AudioBuffer
}

export class TurntableSound {
  private graph: Graph | null = null
  private failed = false
  private down = false
  private landed = 0
  private bedSource: AudioBufferSourceNode | null = null
  private resting: number | undefined

  private readonly element: HTMLAudioElement

  constructor(element: HTMLAudioElement) {
    this.element = element
    // Read by Web Audio: the CDN's CORS header is needed, the request must ask for it.
    element.crossOrigin = 'anonymous'
    element.volume = 1
    onMix((mix) => this.apply(mix))
  }

  /** Within a click or tap: builds or resumes the sound, which browsers only allow there. */
  wake() {
    window.clearTimeout(this.resting)
    // iOS: sound like a media player, even with the silent switch on, as the <audio> did.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    if (session) session.type = 'playback'
    if (!this.graph && !this.failed) {
      try {
        this.graph = this.build()
      } catch {
        // No Web Audio: the preview plays as it is, only quieter.
        this.failed = true
      }
      this.apply(getMix())
    }
    if (this.graph && this.graph.ctx.state !== 'running') void this.graph.ctx.resume()
  }

  /** Nothing to play any more: the context sleeps once the stylus is up and quiet. */
  rest() {
    window.clearTimeout(this.resting)
    this.resting = window.setTimeout(() => {
      if (!this.down) void this.graph?.ctx.suspend()
    }, 2000)
  }

  /** The page is hidden: silence at once. */
  sleep() {
    window.clearTimeout(this.resting)
    void this.graph?.ctx.suspend()
  }

  private running() {
    return this.graph && this.graph.ctx.state === 'running' ? this.graph : null
  }

  /** The stylus lands: its sound, then the surface noise. */
  stylusDown() {
    this.down = true
    const graph = this.running()
    if (!graph) return
    const { ctx } = graph
    const now = ctx.currentTime
    this.landed = now
    this.play(graph.drop, now)
    this.bedSource?.stop()
    const source = new AudioBufferSourceNode(ctx, { buffer: graph.surface, loop: true })
    source.connect(graph.bed)
    source.start(now + 0.02, Math.random() * graph.surface.duration)
    this.bedSource = source
    graph.bed.gain.cancelScheduledValues(now)
    graph.bed.gain.setTargetAtTime(this.bedLevel(getMix()), now + 0.02, 0.04)
  }

  /** The stylus lifts: its sound, and the surface noise stops. */
  stylusUp() {
    this.down = false
    const graph = this.running()
    if (!graph) return
    const now = graph.ctx.currentTime
    this.play(graph.lift, now)
    graph.bed.gain.cancelScheduledValues(now)
    graph.bed.gain.setTargetAtTime(0, now + 0.04, 0.03)
    this.bedSource?.stop(now + 0.4)
    this.bedSource = null
  }

  /** Seconds left before the music may start: the lead-in groove after the stylus lands. */
  leadIn() {
    const graph = this.running()
    if (!graph || getMix().vintage === 0) return 0
    return Math.max(0, this.landed + LEAD_IN - graph.ctx.currentTime)
  }

  /** The music rises from silence, as it starts. */
  fadeIn(seconds = FADE_IN) {
    this.fade(1, seconds)
  }

  /** The music fades away; returns the seconds it takes, 0 without Web Audio (pause at once). */
  fadeOut(seconds: number) {
    return this.fade(0, seconds) ? seconds : 0
  }

  private fade(to: number, seconds: number) {
    const graph = this.running()
    if (!graph) return false
    const { gain } = graph.music
    const now = graph.ctx.currentTime
    const from = gain.value
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(from, now)
    gain.linearRampToValueAtTime(to, now + seconds)
    return true
  }

  private play(sound: AudioBuffer, at: number) {
    const graph = this.graph
    if (!graph) return
    const source = new AudioBufferSourceNode(graph.ctx, { buffer: sound })
    source.connect(graph.noises)
    source.start(at)
  }

  private bedLevel(mix: Mix) {
    return this.down ? mix.vintage : 0
  }

  private build(): Graph {
    const ctx = new AudioContext()
    const source = ctx.createMediaElementSource(this.element)
    const highpass = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 20, Q: 0.6 })
    const warmth = new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: 180, gain: 0 })
    const lowpass = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 20000, Q: 0.7 })
    source.connect(highpass).connect(warmth).connect(lowpass)

    // Saturation, mixed in parallel with the clean sound.
    const dry = new GainNode(ctx)
    const wet = new GainNode(ctx, { gain: 0 })
    const shaper = new WaveShaperNode(ctx, { curve: saturation(), oversample: '2x' })
    lowpass.connect(dry)
    lowpass.connect(shaper).connect(wet)
    // Stereo even from a mono preview, then each side gets a little of the other.
    const sum = new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit', channelInterpretation: 'speakers' })
    dry.connect(sum)
    wet.connect(sum)
    const split = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 })
    const merge = new ChannelMergerNode(ctx, { numberOfInputs: 2 })
    sum.connect(split)
    const straight: [GainNode, GainNode] = [new GainNode(ctx), new GainNode(ctx)]
    const crossed: [GainNode, GainNode] = [new GainNode(ctx, { gain: 0 }), new GainNode(ctx, { gain: 0 })]
    for (const side of [0, 1]) {
      split.connect(straight[side], side).connect(merge, 0, side)
      split.connect(crossed[side], side).connect(merge, 0, 1 - side)
    }

    // Wow (once a turn, an off-centre record) and flutter: a delay that breathes.
    const delay = new DelayNode(ctx, { maxDelayTime: 0.05, delayTime: 0.01 })
    merge.connect(delay)
    const wow = new GainNode(ctx, { gain: 0 })
    const flutter = new GainNode(ctx, { gain: 0 })
    const wowRate = new OscillatorNode(ctx, { frequency: 1 / REVOLUTION })
    const flutterRate = new OscillatorNode(ctx, { frequency: 6.3 })
    wowRate.connect(wow).connect(delay.delayTime)
    flutterRate.connect(flutter).connect(delay.delayTime)
    wowRate.start()
    flutterRate.start()

    const music = new GainNode(ctx, { gain: 0 })
    const master = new GainNode(ctx, { gain: 0 })
    delay.connect(music).connect(master)
    const bed = new GainNode(ctx, { gain: 0 })
    const noises = new GainNode(ctx, { gain: 0 })
    bed.connect(master)
    noises.connect(master)
    master.connect(ctx.destination)

    const rate = ctx.sampleRate
    return {
      ctx,
      master,
      music,
      bed,
      noises,
      highpass,
      warmth,
      lowpass,
      dry,
      wet,
      straight,
      crossed,
      wow,
      flutter,
      surface: buffer(ctx, surface(rate)),
      drop: buffer(ctx, [needleDrop(rate)]),
      lift: buffer(ctx, [needleLift(rate)]),
    }
  }

  /** The mix, eased in so a slider makes no clicks. */
  private apply(mix: Mix) {
    const graph = this.graph
    if (!graph) {
      // Without Web Audio, the volume is all there is (and iOS ignores it).
      if (this.failed) this.element.volume = mix.volume
      return
    }
    const v = mix.vintage
    const full = Math.min(1, v)
    const set = (param: AudioParam, value: number) => param.setTargetAtTime(value, graph.ctx.currentTime, 0.03)
    set(graph.master.gain, mix.volume)
    // The band narrows: 20 Hz–20 kHz clean, 140 Hz–6 kHz for the full effect.
    set(graph.highpass.frequency, 20 + 120 * v)
    set(graph.lowpass.frequency, 20000 * Math.pow(6000 / 20000, v))
    set(graph.warmth.gain, 3 * full)
    set(graph.wet.gain, 0.3 * full)
    set(graph.dry.gain, 1 - 0.3 * full)
    // Width 1 clean, 0.65 for the full effect.
    const width = Math.max(0, 1 - 0.35 * v)
    for (const side of [0, 1]) {
      set(graph.straight[side].gain, (1 + width) / 2)
      set(graph.crossed[side].gain, (1 - width) / 2)
    }
    // About 0.15 % of wow and 0.03 % of flutter for the full effect.
    set(graph.wow.gain, 0.0015 / (2 * Math.PI / REVOLUTION) * v)
    set(graph.flutter.gain, 0.0003 / (2 * Math.PI * 6.3) * v)
    set(graph.noises.gain, full)
    set(graph.bed.gain, this.bedLevel(mix))
  }
}
