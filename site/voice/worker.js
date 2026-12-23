// Runs the model outside the page, so the page keeps reacting while it speaks.
import init, { Model } from './engine.js'

const FILES = ['model/model.gguf', 'model/tokenizer.json', 'model/config.json']
const CACHE = 'voice-model-1' // Raise the number when the model files change.
const stopped = new Set()
const voices = new Map()
let model

const post = (message, move = []) => self.postMessage(message, move)

// The smallest module that uses a "relaxed SIMD" instruction. Safari refuses it and gets the plain build.
const RELAXED = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 15, 1, 13, 0, 65, 1, 253, 15, 65, 2, 253, 15, 253, 128, 2, 11])

const progress = new Map()
async function download(path) {
  const url = new URL(path, import.meta.url).href
  const cache = await self.caches?.open(CACHE).catch(() => null)
  const kept = await cache?.match(url)
  if (kept) return new Uint8Array(await kept.arrayBuffer())
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${path} did not load (${response.status})`)
  const total = Number(response.headers.get('content-length')) || 0
  const parts = []
  let loaded = 0
  for (const reader = response.body.getReader(); ;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    loaded += value.length
    progress.set(path, [loaded, Math.max(total, loaded)])
    const sum = (n) => [...progress.values()].reduce((all, p) => all + p[n], 0)
    post({ type: 'progress', loaded: sum(0), total: sum(1) })
  }
  const bytes = new Uint8Array(await new Blob(parts).arrayBuffer())
  // Without room to keep it, the voice still works. It is downloaded again next time.
  await cache?.put(url, new Response(bytes)).catch(() => {})
  return bytes
}

/** Voices are stored with 16-bit numbers to halve the download. The engine wants 32 bits. */
export function widen(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const size = Number(view.getBigUint64(0, true))
  const header = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + size)))
  for (const tensor of Object.values(header)) {
    tensor.dtype = 'F32'
    tensor.data_offsets = tensor.data_offsets.map((n) => n * 2)
  }
  let json = JSON.stringify(header)
  json += ' '.repeat((8 - json.length % 8) % 8)
  const start = 8 + json.length, count = (bytes.length - 8 - size) / 2
  const out = new Uint8Array(start + count * 4), to = new DataView(out.buffer)
  to.setBigUint64(0, BigInt(json.length), true)
  out.set(new TextEncoder().encode(json), 8)
  for (let i = 0; i < count; i++) to.setUint16(start + i * 4 + 2, view.getUint16(8 + size + i * 2, true), true)
  return out
}

function voiceIndex(name) {
  if (!/^\w+$/.test(name)) throw new Error('Unknown voice')
  if (!voices.has(name)) {
    const loading = download(`model/voices/${name}.safetensors`).then((bytes) => model.add_voice(widen(bytes)))
    loading.catch(() => voices.delete(name))
    voices.set(name, loading)
  }
  return voices.get(name)
}

async function load() {
  const engine = WebAssembly.validate(RELAXED) ? 'engine_bg.wasm' : 'engine_simd_bg.wasm'
  const [[weights, tokenizer, config]] = await Promise.all([
    Promise.all(FILES.map(download)),
    init({ module_or_path: new URL(engine, import.meta.url) }),
  ])
  model = await Model.load(weights, tokenizer, config, 'q8', 'en', undefined, undefined, 'cpu')
  await voiceIndex('george')
  post({ type: 'ready', sampleRate: model.sample_rate() })
}

// Gives a "stop" message the chance to arrive between two pieces of sound.
const channel = new MessageChannel(), waiting = []
channel.port1.onmessage = () => waiting.shift()()
const breathe = () => new Promise((done) => { waiting.push(done); channel.port2.postMessage(0) })

// Characters the model never saw in training.
const known = (text) => text.replace(/[’‘]/g, "'").replace(/[–—]/g, ',').replace(/[“”]/g, '"')

async function speak({ id, text, voice }) {
  const index = await voiceIndex(voice)
  if (stopped.has(id)) return
  model.start_generation(index, known(text), 0.3, BigInt(Math.floor(Math.random() * 2 ** 48)))
  while (model.next_chunk() !== undefined) {
    for (;;) {
      const samples = await model.generation_step()
      if (!samples) break
      post({ type: 'part', id, samples }, [samples.buffer])
      await breathe()
      if (stopped.has(id)) return model.stop_generation()
    }
  }
}

// One text at a time: the engine holds a single conversation.
let line = Promise.resolve()
self.onmessage = ({ data }) => {
  if (data.type === 'load') load().catch((error) => post({ type: 'broken', message: error.message }))
  if (data.type === 'stop') stopped.add(data.id)
  if (data.type === 'speak') {
    line = line.then(async () => {
      try { if (!stopped.has(data.id)) await speak(data); post({ type: 'done', id: data.id }) }
      catch (error) { post({ type: 'error', id: data.id, message: error.message }) }
      stopped.delete(data.id)
    })
  }
}
