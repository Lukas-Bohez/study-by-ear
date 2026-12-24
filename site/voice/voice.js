// A voice that runs in the visitor's own browser. Use it on any page:
//
//   import { Voice } from './voice/voice.js'
//   const voice = new Voice()
//   await voice.speak('Hello from your own browser.').finished
//
// The first use downloads the model (about 28 MB). It is kept, so later visits work without a connection.
// The text never leaves the device.

import { Stretch } from './stretch.js'

export const VOICES = [
  { id: 'george', name: 'George', credit: 'VCTK p315, CC BY 4.0' },
  { id: 'vera', name: 'Vera', credit: 'VCTK p229, CC BY 4.0' },
  { id: 'alba', name: 'Alba', credit: 'Alba MacKenna, CC BY 4.0' },
  { id: 'bill_boerst', name: 'Bill', credit: 'Voice-Zero, CC0' },
  { id: 'caro_davy', name: 'Caro', credit: 'Voice-Zero, CC0' },
]

/**
 * How many seconds of audio to have ready before playing, so a slow device does not stutter.
 * `rate` is how many seconds of audio it makes per second.
 */
export function headStart({ made, expected, rate }) {
  if (rate >= 1.15) return 0.25
  const left = Math.max(0, expected - made)
  return Math.max(0.5, left * (1 / Math.max(rate, 0.05) - 1) * 1.1)
}

/** Mono samples from -1 to 1 as a 16-bit WAV file. */
export function toWav(samples, rate) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const text = (at, value) => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  text(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
  text(36, 'data'); view.setUint32(40, samples.length * 2, true)
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, s)) * 32767), true))
  return new Blob([view.buffer], { type: 'audio/wav' })
}

/**
 * Plays sound that may still be growing. `speed` and `volume` can change at any moment and are heard at once.
 * push(samples) adds sound, end() says that was all, `finished` resolves when it is over or stopped.
 */
export class Player {
  #context; #gain; #stretch; #at = 0; #timer; #done; #playing = false; #speed; #tick = () => this.#fill()

  constructor(sampleRate, { speed = 1, volume = 1, context = new AudioContext() } = {}) {
    this.#context = context
    this.#gain = context.createGain()
    this.#gain.connect(context.destination)
    this.#gain.gain.value = volume
    this.#speed = speed
    if (sampleRate) this.sampleRate = sampleRate
    this.finished = new Promise((done) => { this.#done = done })
  }

  set sampleRate(rate) { this.#stretch ??= new Stretch(rate) }
  set speed(value) { this.#speed = value }
  get speed() { return this.#speed }
  set volume(value) { this.#gain.gain.setTargetAtTime(value, this.#context.currentTime, 0.02) }

  push(samples) { this.#stretch.push(samples) }
  end() { this.#stretch?.end(); if (!this.#playing) this.start() }

  start() {
    if (this.#playing || this.#context.state === 'closed') return
    this.#playing = true
    // Resumed for browsers that hold a new context back until it is asked for.
    this.#context.resume?.().catch(() => {})
    this.#timer = setInterval(this.#tick, 50)
    globalThis.document?.addEventListener('visibilitychange', this.#tick)
    this.#fill()
  }

  #fill() {
    if (this.#context.state === 'closed' || !this.#stretch) return
    // Only a moment ahead, so a new speed is heard at once. A hidden tab wakes up once a second, so there it needs more.
    const ahead = globalThis.document?.hidden ? 2.5 : 0.22
    while (this.#at < this.#context.currentTime + ahead) {
      const parts = []
      for (let part; parts.length < 6 && (part = this.#stretch.pull(this.#speed));) parts.push(part)
      if (!parts.length) break
      const size = parts[0].length, buffer = this.#context.createBuffer(1, size * parts.length, this.#stretch.sampleRate)
      parts.forEach((part, i) => buffer.copyToChannel(part, 0, i * size))
      const source = this.#context.createBufferSource()
      source.buffer = buffer
      source.connect(this.#gain)
      this.#at = Math.max(this.#at, this.#context.currentTime + 0.04)
      source.start(this.#at)
      this.#at += buffer.duration
    }
    if (this.#stretch.finished && this.#context.currentTime >= this.#at) this.stop(true)
  }

  stop(over = false) {
    clearInterval(this.#timer)
    globalThis.document?.removeEventListener('visibilitychange', this.#tick)
    if (this.#context.state !== 'closed') this.#context.close()
    this.#done(over)
  }
}

export class Voice {
  #worker; #ready; #jobs = new Map(); #count = 0; #current

  /** `onProgress` hears { loaded, total } in bytes during the first download. */
  constructor({ onProgress = () => {} } = {}) { this.onProgress = onProgress }

  load() {
    return this.#ready ??= new Promise((done, failed) => {
      this.#worker = new Worker(new URL('worker.js', import.meta.url), { type: 'module' })
      this.#worker.onerror = (event) => failed(new Error(event.message || 'The voice could not start'))
      this.#worker.onmessage = ({ data }) => {
        if (data.type === 'progress') this.onProgress(data)
        else if (data.type === 'ready') { this.sampleRate = data.sampleRate; done() }
        else if (data.type === 'broken') failed(new Error(data.message))
        else this.#jobs.get(data.id)?.(data)
      }
      this.#worker.postMessage({ type: 'load' })
    }).catch((error) => {
      // A failed download may succeed the next time.
      this.#worker.terminate()
      this.#ready = undefined
      throw error
    })
  }

  /**
   * Says a text. Playing starts while the rest is still being made.
   * Returns { finished, stop, speed, volume }. Set `speed` or `volume` at any time. `finished` gives
   * { samples, sampleRate, wav, seconds } at normal speed or, after `stop`, null.
   */
  speak(text, { voice = 'george', speed = 1, volume = 1, onStart = () => {}, play = true } = {}) {
    this.#current?.()
    // Made now, during the click: browsers only allow sound that follows an action.
    const player = play ? new Player(0, { speed, volume }) : null
    const id = ++this.#count
    const parts = []
    let stop
    const stopped = new Promise((done) => {
      stop = () => {
        this.#worker?.postMessage({ type: 'stop', id })
        player?.stop()
        done(null)
      }
    })
    this.#current = stop

    const run = async () => {
      await this.load()
      const rate = this.sampleRate
      const expected = text.length / 14
      const began = performance.now()
      let made = 0, started = false
      if (player) player.sampleRate = rate
      const start = () => { if (!started) { started = true; onStart(); player?.start() } }
      await new Promise((done, failed) => {
        this.#jobs.set(id, (message) => {
          if (message.type === 'error') return failed(new Error(message.message))
          if (message.type === 'done') return done()
          parts.push(message.samples)
          made += message.samples.length / rate
          if (!player) return
          player.push(message.samples)
          // Speech that is played faster has to be made faster.
          const pace = made / Math.max(0.001, (performance.now() - began) / 1000) / player.speed
          if (made >= headStart({ made, expected, rate: pace })) start()
        })
        this.#worker.postMessage({ type: 'speak', id, text, voice })
      }).finally(() => this.#jobs.delete(id))

      const samples = new Float32Array(parts.reduce((n, p) => n + p.length, 0))
      parts.reduce((n, p) => { samples.set(p, n); return n + p.length }, 0)
      if (player) { start(); player.end(); await player.finished }
      return { samples, sampleRate: rate, wav: toWav(samples, rate), seconds: samples.length / rate }
    }
    return {
      finished: Promise.race([run(), stopped]).finally(() => player?.stop()), stop,
      get speed() { return player?.speed ?? 1 }, set speed(value) { if (player) player.speed = value },
      set volume(value) { if (player) player.volume = value },
    }
  }
}
