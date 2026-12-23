// Turns a Pocket TTS checkpoint into the small files the voice page downloads.
//
//   node voice-engine/convert.mjs <folder with model.safetensors, tokenizer.json, voices/> <out folder>
//
// What it changes, and why:
//   - the voice encoder is left out: the page only speaks with ready-made voices, so it cannot clone one;
//   - the big matrices of the language model go from 32 to 8 bits a number (GGUF "Q8_0");
//   - the other weights and the voices go from 32 to 16 bits a number ("bfloat16").
import { mkdirSync, readdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const F32 = 0, Q8_0 = 8, BF16 = 30
const BLOCK = 32

/** The tensors of a .safetensors file: name → { dtype, shape, bytes }. */
export function readSafetensors(buffer) {
  const size = Number(buffer.readBigUInt64LE(0))
  const header = JSON.parse(buffer.subarray(8, 8 + size))
  delete header.__metadata__
  return new Map(Object.entries(header).map(([name, { dtype, shape, data_offsets: [from, to] }]) =>
    [name, { dtype, shape, bytes: buffer.subarray(8 + size + from, 8 + size + to) }]))
}

export function writeSafetensors(tensors) {
  const header = {}
  let offset = 0
  for (const [name, { dtype, shape, bytes }] of tensors) {
    header[name] = { dtype, shape, data_offsets: [offset, offset += bytes.length] }
  }
  let json = JSON.stringify(header)
  json += ' '.repeat((8 - json.length % 8) % 8)
  const size = Buffer.alloc(8)
  size.writeBigUInt64LE(BigInt(json.length))
  return Buffer.concat([size, Buffer.from(json), ...[...tensors.values()].map((t) => t.bytes)])
}

const floats = (bytes) => new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length))

/** The upper half of each 32-bit float, rounded to the nearest. */
export function toBf16(bytes) {
  const bits = new Uint32Array(floats(bytes).buffer)
  const out = Buffer.alloc(bits.length * 2)
  bits.forEach((b, i) => {
    const up = (b & 0xffff) > 0x8000 || ((b & 0xffff) === 0x8000 && (b & 0x10000)) ? 1 : 0
    out.writeUInt16LE(((b >>> 16) + up) & 0xffff, i * 2)
  })
  return out
}

/** A 32-bit float as a 16-bit one ("half"), for the scale of each block. */
export function toF16(value) {
  const bits = new Uint32Array(new Float32Array([value]).buffer)[0]
  const sign = (bits >>> 16) & 0x8000
  const exponent = ((bits >>> 23) & 0xff) - 112
  const fraction = bits & 0x7fffff
  if (exponent >= 31) return sign | 0x7c00
  if (exponent <= 0) {
    if (exponent < -10) return sign
    const full = fraction | 0x800000
    const shift = 14 - exponent
    return sign | ((full + (1 << (shift - 1))) >>> shift)
  }
  return sign | (((exponent << 10) | (fraction >>> 13)) + ((fraction & 0x1fff) > 0x1000 ? 1 : 0))
}

/** Blocks of 32 numbers: one 16-bit scale, then 32 whole numbers from -127 to 127. */
export function toQ8(bytes) {
  const values = floats(bytes)
  if (values.length % BLOCK) throw new Error('a quantized tensor needs a multiple of 32 numbers')
  const out = Buffer.alloc(values.length / BLOCK * (BLOCK + 2))
  for (let from = 0, at = 0; from < values.length; from += BLOCK, at += BLOCK + 2) {
    let largest = 0
    for (let i = 0; i < BLOCK; i++) largest = Math.max(largest, Math.abs(values[from + i]))
    const scale = largest / 127
    out.writeUInt16LE(toF16(scale), at)
    for (let i = 0; i < BLOCK; i++) out.writeInt8(scale ? Math.round(values[from + i] / scale) : 0, at + 2 + i)
  }
  return out
}

/** GGUF, version 3: https://github.com/ggml-org/ggml/blob/master/docs/gguf.md */
export function writeGguf(tensors) {
  const u32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v); return b }
  const u64 = (v) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(v)); return b }
  const padding = (size) => Buffer.alloc((32 - size % 32) % 32)
  const head = [Buffer.from('GGUF'), u32(3), u64(tensors.length), u64(0)]
  const body = []
  let offset = 0
  for (const { name, shape, type, bytes } of tensors) {
    head.push(u64(Buffer.byteLength(name)), Buffer.from(name), u32(shape.length), ...[...shape].reverse().map(u64), u32(type), u64(offset))
    const pad = padding(bytes.length)
    body.push(bytes, pad)
    offset += bytes.length + pad.length
  }
  const start = Buffer.concat(head)
  return Buffer.concat([start, padding(start.length), ...body])
}

const ENCODER = /^mimi\.(encoder|downsample|quantizer\.(?!output_proj))|^flow_lm\.bos_before_voice$/
const MATRIX = /^flow_lm\.transformer\.layers\..*(linear1|linear2|self_attn\.in_proj|self_attn\.out_proj)\.weight$/

export function convertModel(buffer) {
  const tensors = []
  for (const [name, { dtype, shape, bytes }] of readSafetensors(buffer)) {
    if (ENCODER.test(name)) continue
    if (dtype !== 'F32') throw new Error(`${name} is ${dtype}, expected F32`)
    if (MATRIX.test(name)) tensors.push({ name, shape, type: Q8_0, bytes: toQ8(bytes) })
    else if (bytes.length > 4096) tensors.push({ name, shape, type: BF16, bytes: toBf16(bytes) })
    else tensors.push({ name, shape, type: F32, bytes })
  }
  return writeGguf(tensors)
}

export function convertVoice(buffer) {
  const tensors = new Map()
  for (const [name, tensor] of readSafetensors(buffer)) {
    if (name.endsWith('/cache')) tensors.set(name, { dtype: 'BF16', shape: tensor.shape, bytes: toBf16(tensor.bytes) })
  }
  return writeSafetensors(tensors)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [from, to] = process.argv.slice(2)
  if (!from || !to) throw new Error('usage: node voice-engine/convert.mjs <folder> <out folder>')
  mkdirSync(join(to, 'voices'), { recursive: true })
  const save = (file, bytes) => {
    writeFileSync(join(to, file), bytes)
    console.log(`${file}  ${(bytes.length / 1e6).toFixed(1)} MB`)
  }
  save('model.gguf', convertModel(readFileSync(join(from, 'model.safetensors'))))
  copyFileSync(join(from, 'tokenizer.json'), join(to, 'tokenizer.json'))
  for (const file of readdirSync(join(from, 'voices')).filter((f) => f.endsWith('.safetensors'))) {
    save(`voices/${file}`, convertVoice(readFileSync(join(from, 'voices', file))))
  }
}
