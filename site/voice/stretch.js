// Faster or slower speech at the same pitch, while it is still being made. No dependencies, no page needed.
//
// Sound is cut in short overlapping windows that are laid closer together or further apart. Each window may shift a little, to where
// it best continues the one before it: that is what keeps a voice from fluttering.
export class Stretch {
  #store = new Float32Array(1 << 16); #length = 0; #place = 0; #last = null; #ended = false

  constructor(sampleRate) {
    this.hop = Math.round(sampleRate * 0.014)
    this.reach = Math.round(sampleRate * 0.009)
    this.sampleRate = sampleRate
  }

  push(samples) {
    if (this.#length + samples.length > this.#store.length) {
      const more = new Float32Array(Math.max(this.#store.length * 2, this.#length + samples.length))
      more.set(this.#store.subarray(0, this.#length))
      this.#store = more
    }
    this.#store.set(samples, this.#length)
    this.#length += samples.length
  }

  end() { this.#ended = true }

  /** How far it is, in seconds of the sound as it was made. */
  get position() { return Math.min(this.#place, this.#length) / this.sampleRate }
  /** Everything has been handed out. */
  get finished() { return this.#ended && this.#place >= this.#length }

  #at(i) { return i >= 0 && i < this.#length ? this.#store[i] : 0 }

  #best(goal, wanted) {
    if (Math.abs(wanted - goal) <= 1) return wanted
    let best = goal, score = -Infinity
    const try1 = (start) => {
      if (start < 0) return
      let sum = 0, power = 1e-6
      for (let i = 0; i < this.hop; i += 3) { const a = this.#at(start + i); sum += a * this.#at(wanted + i); power += a * a }
      const s = sum / Math.sqrt(power)
      if (s > score) { score = s; best = start }
    }
    for (let shift = -this.reach; shift <= this.reach; shift += 4) try1(goal + shift)
    const near = best
    for (let shift = -3; shift <= 3; shift++) try1(near + shift)
    return best
  }

  /** The next piece at this speed. null: nothing to give yet, or nothing left (see `finished`). */
  pull(speed = 1) {
    const { hop, reach } = this
    if (this.finished) return null
    if (!this.#ended && Math.max(this.#place + reach, (this.#last ?? 0) + hop) + hop * 2 > this.#length) return null
    const goal = Math.round(this.#place), out = new Float32Array(hop)
    if (this.#last === null) {
      for (let i = 0; i < hop; i++) out[i] = this.#at(goal + i)
      this.#last = goal
    } else {
      const wanted = this.#last + hop, start = this.#best(goal, wanted)
      for (let i = 0; i < hop; i++) { const k = (i + 0.5) / hop; out[i] = this.#at(wanted + i) * (1 - k) + this.#at(start + i) * k }
      this.#last = start
    }
    this.#place += hop * speed
    return out
  }
}

/** A whole recording at another speed. */
export function stretched(samples, sampleRate, speed) {
  if (speed === 1) return samples
  const stretch = new Stretch(sampleRate), parts = []
  stretch.push(samples)
  stretch.end()
  for (let part; (part = stretch.pull(speed));) parts.push(part)
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0))
  parts.reduce((n, p) => { out.set(p, n); return n + p.length }, 0)
  return out
}
