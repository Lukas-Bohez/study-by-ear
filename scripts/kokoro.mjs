// The voices for the other language in a lesson: Kokoro, in Python, on this computer. Text goes in, 24 kHz mono PCM comes out.
import { spawn, spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { GUESTS } from './lessons.mjs'
import { reading, written } from './markdown.mjs'
import { trim } from './pocket.mjs'

export const SLOW = 0.78

// Asked to speak slowly, the model adds sounds that are not there. So it speaks normally and ffmpeg stretches the time.
const NATURAL = 0.9
const [ffmpeg, ...prefix] = (process.env.FFMPEG ?? 'ffmpeg').split(' ')
function stretch(pcm, tempo) {
  const raw = ['-f', 's16le', '-ar', '24000', '-ac', '1']
  const { status, stdout, stderr } = spawnSync(ffmpeg, [...prefix, '-v', 'error', ...raw, '-i', 'pipe:0', '-af', `atempo=${tempo}`, ...raw, 'pipe:1'], { input: pcm, maxBuffer: 1 << 26, windowsHide: true })
  if (status !== 0) throw new Error(`ffmpeg could not slow the phrase down: ${stderr}`)
  return stdout
}

// Both voices are heard in one lesson, so one may not be louder than the other.
function level(pcm, wanted = 0.09) {
  const samples = new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.length))
  let sum = 0, count = 0, peak = 1
  for (const s of samples) { const v = Math.abs(s / 32768); if (v > 0.01) { sum += v * v; count++ } peak = Math.max(peak, Math.abs(s)) }
  const gain = Math.min(wanted / Math.sqrt(sum / Math.max(1, count)), 30_000 / peak)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.round(samples[i] * gain)
  return Buffer.from(samples.buffer)
}

/** KOKORO_PYTHON points at a Python with kokoro-onnx (and misaki[ja] for Japanese), KOKORO at the folder with the model. */
export function startKokoro(tongue) {
  const { KOKORO_PYTHON, KOKORO } = process.env, { voice, program } = GUESTS[tongue]
  if (!KOKORO_PYTHON || !KOKORO) throw new Error('Set KOKORO_PYTHON and KOKORO to record French or Japanese. See "Voice" in the README.')
  const child = spawn(KOKORO_PYTHON, [fileURLToPath(new URL(program, import.meta.url)), `${KOKORO}/kokoro-v1.0.onnx`, `${KOKORO}/voices-v1.0.bin`, voice], { stdio: ['pipe', 'pipe', 'inherit'] })
  const waiting = [], made = new Map()
  let stopped = false
  createInterface({ input: child.stdout }).on('line', (line) => waiting.shift()?.resolve(JSON.parse(line)))
  child.once('error', (error) => waiting.splice(0).forEach((w) => w.reject(error)))
  child.once('exit', () => { stopped = true; waiting.splice(0).forEach((w) => w.reject(new Error('The voice stopped'))) })
  const at = (tempo, { sound, said }) => ({ pcm: level(tempo === 1 ? sound : stretch(sound, tempo)), said })
  return {
    async say(phrase, tempo) {
      if (stopped) throw new Error('The voice stopped')
      if (made.has(phrase)) return at(tempo, made.get(phrase))
      const answer = new Promise((resolve, reject) => waiting.push({ resolve, reject }))
      child.stdin.write(`${JSON.stringify({ text: written(phrase), reading: reading(phrase), speed: NATURAL })}\n`)
      const { pcm, said } = await answer
      made.set(phrase, { sound: trim(Buffer.from(pcm, 'base64'), 0.08), said })
      return at(tempo, made.get(phrase))
    },
    stop: () => child.kill(),
  }
}
