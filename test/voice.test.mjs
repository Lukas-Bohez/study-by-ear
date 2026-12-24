import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { headStart, toWav, VOICES } from '../site/voice/voice.js'
import { Stretch, stretched } from '../site/voice/stretch.js'
import { convertModel, convertVoice, readSafetensors, toBf16, toF16, toQ8, writeSafetensors } from '../voice-engine/convert.mjs'

const bytes = (...numbers) => Buffer.from(new Float32Array(numbers).buffer)
const f16 = (bits) => {
  const exponent = (bits >> 10) & 31, fraction = bits & 1023, sign = bits >> 15 ? -1 : 1
  return sign * (exponent ? 2 ** (exponent - 15) * (1 + fraction / 1024) : 2 ** -14 * (fraction / 1024))
}

test('a fast device starts at once, a slow one waits until it can keep up', () => {
  assert.ok(headStart({ made: 0, expected: 10, rate: 2 }) < 0.5)
  const wait = headStart({ made: 0, expected: 10, rate: 0.5 })
  // Making the other seconds takes no longer than playing what is ready plus what is still being made.
  assert.ok(wait >= 10, `${wait} seconds`)
  assert.ok(headStart({ made: 9, expected: 10, rate: 0.5 }) < 2)
})

test('the sound is a valid 16-bit WAV file and loud peaks are clipped', async () => {
  const wav = Buffer.from(await toWav(new Float32Array([0, 1, -1, 2]), 24000).arrayBuffer())
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  assert.equal(wav.readUInt32LE(24), 24000)
  assert.deepEqual([0, 1, 2, 3].map((i) => wav.readInt16LE(44 + i * 2)), [0, 32767, -32767, 32767])
})

test('16-bit floats keep about three digits', () => {
  for (const value of [0, 1, -2.5, 0.0123, 65504, 3e-5]) assert.ok(Math.abs(f16(toF16(value)) - value) <= Math.abs(value) * 0.002 + 1e-7, String(value))
})

test('8-bit blocks stay within half a step of the original', () => {
  const values = Array.from({ length: 64 }, (_, i) => Math.sin(i) * (i < 32 ? 1 : 0.01))
  const packed = toQ8(bytes(...values))
  assert.equal(packed.length, 2 * 34)
  values.forEach((value, i) => {
    const at = Math.floor(i / 32) * 34, scale = f16(packed.readUInt16LE(at))
    assert.ok(Math.abs(packed.readInt8(at + 2 + i % 32) * scale - value) <= scale * 0.6)
  })
})

test('the converter drops the voice encoder and keeps the rest', () => {
  const matrix = { dtype: 'F32', shape: [32, 32], bytes: bytes(...Array(1024).fill(0.5)) }
  const small = { dtype: 'F32', shape: [1], bytes: bytes(1) }
  const file = convertModel(writeSafetensors(new Map([
    ['flow_lm.transformer.layers.0.linear1.weight', matrix],
    ['mimi.encoder.model.0.conv.weight', matrix],
    ['flow_lm.out_eos.bias', small],
  ])))
  assert.equal(file.toString('ascii', 0, 4), 'GGUF')
  assert.equal(file.readBigUInt64LE(8), 2n)
  assert.ok(!file.includes('encoder'))
})

test('the voices on the page exist, and half their size loses almost nothing', () => {
  for (const { id, credit } of VOICES) {
    assert.match(credit, /CC BY 4\.0|CC0/)
    const voice = readSafetensors(readFileSync(new URL(`../site/voice/model/voices/${id}.safetensors`, import.meta.url)))
    assert.equal(voice.size, 8)
  }
  const small = readSafetensors(convertVoice(writeSafetensors(new Map([['a/cache', { dtype: 'F32', shape: [2], bytes: bytes(1.234, -0.5) }]]))))
  const bits = small.get('a/cache').bytes
  const back = new Float32Array(new Uint32Array([bits.readUInt16LE(0) << 16, bits.readUInt16LE(2) << 16]).buffer)
  assert.ok(Math.abs(back[0] - 1.234) < 0.005)
  assert.equal(back[1], -0.5)
  assert.equal(toBf16(bytes(1)).length, 2)
})

const tone = (hz, seconds, rate = 24000) => Float32Array.from({ length: seconds * rate }, (_, i) => Math.sin(i / rate * hz * 2 * Math.PI) * 0.5)
const crossings = (s) => { let n = 0; for (let i = 1; i < s.length; i++) if (s[i - 1] < 0 && s[i] >= 0) n++; return n }

test('another speed changes how long it takes and not how high it sounds', () => {
  const sound = tone(180, 3)
  assert.equal(stretched(sound, 24000, 1), sound)
  for (const speed of [0.75, 1.3, 2]) {
    const out = stretched(sound, 24000, speed)
    assert.ok(Math.abs(out.length / 24000 - 3 / speed) < 0.05, `${speed}: ${out.length / 24000} seconds`)
    const hz = crossings(out) / (out.length / 24000)
    assert.ok(Math.abs(hz - 180) < 5, `${speed}: ${hz} Hz`)
    let loudest = 0, step = 0
    for (let i = 1; i < out.length - 1000; i++) { loudest = Math.max(loudest, Math.abs(out[i])); step = Math.max(step, Math.abs(out[i] - out[i - 1])) }
    assert.ok(loudest > 0.45 && loudest < 0.52, `${speed}: peak ${loudest}`)
    assert.ok(step < 0.06, `${speed}: a click of ${step}`)
  }
})

test('at normal speed the sound passes through untouched, also while it is still being made', () => {
  const sound = tone(210, 1), stretch = new Stretch(24000), out = []
  for (let i = 0; i < sound.length; i += 1920) { stretch.push(sound.subarray(i, i + 1920)); for (let part; (part = stretch.pull(1));) out.push(...part) }
  assert.ok(!stretch.finished && out.length < sound.length, 'it waits for more')
  stretch.end()
  for (let part; (part = stretch.pull(1));) out.push(...part)
  assert.ok(stretch.finished)
  for (let i = 0; i < sound.length; i++) assert.ok(Math.abs(out[i] - sound[i]) < 1e-6, `sample ${i}`)
})
