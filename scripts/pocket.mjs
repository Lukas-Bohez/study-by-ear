// Runs Pocket TTS on this computer. Text goes in, 24 kHz mono PCM comes out, nothing leaves the machine.
import { spawn } from 'node:child_process'
import { constants, setPriority } from 'node:os'
import { LANGUAGES } from './lessons.mjs'

const RATE = 24_000
const words = (text) => text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0

function launch([command, ...prefix], { model, voice }, threads) {
  const child = spawn(command, [...prefix, 'serve', '--host', '127.0.0.1', '--port', '0', '--language', model, '--default-voice', voice], {
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, RAYON_NUM_THREADS: String(threads) },
  })
  // Recording takes a while. The rest of the computer should not notice it.
  try { setPriority(child.pid, constants.priority.PRIORITY_BELOW_NORMAL) } catch {}
  const url = new Promise((resolve, reject) => {
    let log = ''
    const read = (data) => {
      log = (log + data).slice(-4000)
      const ready = log.match(/http:\/\/127\.0\.0\.1:\d+/)
      if (ready) resolve(ready[0])
    }
    child.stdout.on('data', read)
    child.stderr.on('data', read)
    child.once('error', reject)
    child.once('exit', () => reject(new Error(`Pocket TTS stopped: ${log.trim().split('\n').at(-1)}`)))
  })
  return { child, url }
}

// POCKET_TTS can point at the program. Otherwise try an installed copy, then uv, which downloads it.
const candidates = process.env.POCKET_TTS ? [[process.env.POCKET_TTS]] : [['pocket-tts'], ['uvx', 'pocket-tts']]

export async function startPocket(settings = LANGUAGES.en, threads = 3) {
  let reason
  for (const candidate of candidates) {
    const { child, url } = launch(candidate, settings, threads)
    try {
      const upstream = await url
      return { say: (text, signal) => say(upstream, settings.voice, text, signal), stop: () => child.kill() }
    } catch (error) { reason = error }
  }
  throw new Error(`Pocket TTS is not available (${reason.message}). See "Voice" in the README.`)
}

export function pcmFrom(wav) {
  if (wav.toString('ascii', 0, 4) !== 'RIFF') throw new Error('Pocket TTS did not return a WAV file')
  for (let at = 12; at + 8 <= wav.length;) {
    const id = wav.toString('ascii', at, at + 4), size = wav.readUInt32LE(at + 4)
    if (id === 'data') return wav.subarray(at + 8, Math.min(wav.length, at + 8 + size))
    at += 8 + size + (size % 2)
  }
  throw new Error('The WAV file has no sound')
}

export function wavFrom(pcm) {
  const head = Buffer.alloc(44)
  head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22)
  head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34)
  head.write('data', 36); head.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([head, pcm])
}

// Remove the silence around a clip. The recorder adds its own pauses.
export function trim(pcm, keep = 0.06) {
  const samples = new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.length - (pcm.length % 2)))
  const loud = (i) => Math.abs(samples[i]) > 350
  let start = 0, end = samples.length - 1
  while (start < end && !loud(start)) start++
  while (end > start && !loud(end)) end--
  const margin = Math.round(keep * RATE)
  return pcm.subarray(Math.max(0, start - margin) * 2, Math.min(samples.length, end + margin * 2) * 2)
}

// A clip that is far too short or too long lost words or started to babble.
export function plausible(text, pcm) {
  // "What do you want to know?" is six words and less than a second, so little words count by their letters.
  const seconds = pcm.length / 2 / RATE, count = words(text), letters = text.match(/[\p{L}\p{N}]/gu)?.length ?? 0
  return seconds > Math.min(count * 0.17, letters * 0.035) && seconds < 3 + count * 0.85
}

async function say(upstream, voice, text, signal = AbortSignal.timeout(600_000)) {
  let pcm
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(`${upstream}/tts`, { method: 'POST', body: new URLSearchParams({ text, voice_url: voice }), signal })
    if (!response.ok) throw new Error(`Pocket TTS answered ${response.status}`)
    pcm = trim(pcmFrom(Buffer.from(await response.arrayBuffer())))
    if (plausible(text, pcm)) return pcm
  }
  throw new Error(`Pocket TTS could not say (${(pcm.length / 2 / RATE).toFixed(1)} s): ${text}`)
}
