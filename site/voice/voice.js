// A voice that runs in the visitor's own browser. Use it on any page:
//
//   import { Voice } from './voice/voice.js'
//   const voice = new Voice()
//   await voice.speak('Hello from your own browser.').finished
//
// The first use downloads the model (about 28 MB). It is kept, so later visits work without a connection.
// The text never leaves the device.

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
   * Returns { finished, stop }. `finished` gives { wav, seconds } or, after `stop`, null.
   */
  speak(text, { voice = 'george', onStart = () => {}, play = true } = {}) {
    this.#current?.()
    // Made now, during the click: browsers only allow sound that follows an action.
    const context = play ? new AudioContext() : null
    const id = ++this.#count
    const parts = []
    let stop
    const stopped = new Promise((done) => {
      stop = () => {
        this.#worker?.postMessage({ type: 'stop', id })
        if (context && context.state !== 'closed') context.close()
        done(null)
      }
    })
    this.#current = stop

    const run = async () => {
      await this.load()
      const rate = this.sampleRate
      const expected = text.length / 14
      const began = performance.now()
      let made = 0, queued = 0, at = 0, last
      const flush = () => {
        for (; queued < parts.length; queued++) {
          const buffer = context.createBuffer(1, parts[queued].length, rate)
          buffer.copyToChannel(parts[queued], 0)
          last = context.createBufferSource()
          last.buffer = buffer
          last.connect(context.destination)
          at = Math.max(at, context.currentTime + 0.05)
          last.start(at)
          at += buffer.duration
        }
      }
      await new Promise((done, failed) => {
        this.#jobs.set(id, (message) => {
          if (message.type === 'error') return failed(new Error(message.message))
          if (message.type === 'done') return done()
          parts.push(message.samples)
          made += message.samples.length / rate
          if (!context || context.state === 'closed') return
          const speed = made / Math.max(0.001, (performance.now() - began) / 1000)
          if (queued || made >= headStart({ made, expected, rate: speed })) {
            if (!queued) onStart()
            flush()
          }
        })
        this.#worker.postMessage({ type: 'speak', id, text, voice })
      }).finally(() => this.#jobs.delete(id))

      const samples = new Float32Array(parts.reduce((n, p) => n + p.length, 0))
      parts.reduce((n, p) => { samples.set(p, n); return n + p.length }, 0)
      if (context && context.state !== 'closed') {
        if (!queued) onStart()
        flush()
        await new Promise((done) => { if (last) last.onended = done; else done() })
        context.close()
      }
      return { wav: toWav(samples, rate), seconds: samples.length / rate }
    }
    return { finished: Promise.race([run(), stopped]).finally(() => { if (context && context.state !== 'closed') context.close() }), stop }
  }
}
