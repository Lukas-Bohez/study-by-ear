// Louder than the sound was made. Past 100% a limiter holds the peaks, so it gets fuller instead of crackling.
export const LOUDEST = 8

/** Returns { input, volume }: connect a source to `input`, set `volume` from 0 to LOUDEST at any time. */
export function louder(context, volume = 1) {
  const gain = context.createGain(), limit = context.createDynamicsCompressor()
  limit.threshold.value = -3
  limit.knee.value = 3
  limit.ratio.value = 20
  limit.attack.value = 0.002
  limit.release.value = 0.12
  // What still slips past the limiter is rounded off just under the edge.
  const round = context.createWaveShaper(), trim = context.createGain()
  trim.gain.value = 0.92
  round.curve = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 512 - 1, a = Math.abs(x); return Math.sign(x) * (a < 0.72 ? a : 0.72 + 0.26 * Math.tanh((a - 0.72) / 0.26)) })
  limit.connect(trim).connect(round)
  gain.gain.value = volume
  let through = null
  const disconnectSafe = (node) => { try { node.disconnect() } catch {} }
  const route = (loud) => {
    if (through === loud) return
    through = loud
    disconnectSafe(gain)
    // Up to 100% nothing touches the sound.
    if (loud) { disconnectSafe(round); gain.connect(limit); round.connect(context.destination) }
    else gain.connect(context.destination)
  }
  route(volume > 1)
  return {
    input: gain,
    set volume(value) {
      route(value > 1)
      const now = context.currentTime
      if (typeof gain.gain.cancelScheduledValues === 'function') gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(value, now, 0.015)
    },
  }
}
