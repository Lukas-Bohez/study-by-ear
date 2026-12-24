// Louder than the sound was made. Past 100% a limiter holds the peaks, so it gets fuller instead of crackling.
export const LOUDEST = 8

/** Returns { input, volume }: connect a source to `input`, set `volume` from 0 to LOUDEST at any time. */
export function louder(context, volume = 1) {
  const gain = context.createGain(), limit = context.createDynamicsCompressor()
  limit.threshold.value = -4
  limit.knee.value = 3
  limit.ratio.value = 20
  limit.attack.value = 0.002
  limit.release.value = 0.12
  // What still slips past the limiter is rounded off just under the edge.
  const round = context.createWaveShaper(), trim = context.createGain()
  trim.gain.value = 0.8
  round.curve = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 512 - 1, a = Math.abs(x); return Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)) })
  limit.connect(trim).connect(round)
  gain.gain.value = volume
  let through = null
  const route = (loud) => {
    if (through === loud) return
    through = loud
    gain.disconnect()
    // Up to 100% nothing touches the sound.
    if (loud) { round.disconnect(); gain.connect(limit); round.connect(context.destination) }
    else gain.connect(context.destination)
  }
  route(volume > 1)
  return {
    input: gain,
    set volume(value) { route(value > 1); gain.gain.setTargetAtTime(value, context.currentTime, 0.02) },
  }
}
