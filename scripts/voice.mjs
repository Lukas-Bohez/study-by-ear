// Records every lesson whose text changed: one MP3 per lesson and the start time of each spoken chunk.
//   npm run voice                 record what is missing
//   npm run voice -- css react    only lessons whose path contains one of these words, such as "nl/"
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname, join } from 'node:path'
import { LANGUAGES, loadCourses, recording, root } from './lessons.mjs'
import { startPocket } from './pocket.mjs'

const RATE = 24_000
const PAUSE = { title: 0.9, heading: 0.75, question: 1.3, answer: 0.7, paragraph: 0.6, list: 0.45 }
const wanted = process.argv.slice(2)
const lessons = Object.keys(LANGUAGES).flatMap((language) => loadCourses(language)).flatMap((c) => c.lessons)
  .filter((l) => !recording(l) && (!wanted.length || wanted.some((w) => `${LANGUAGES[l.language].folder}${l.path}`.includes(w))))
if (!lessons.length) { console.log('Every recording is up to date.'); process.exit() }

const cache = join(root, '.cache', 'voice')
mkdirSync(cache, { recursive: true })
const clip = ({ model, voice }, text) => join(cache, `${createHash('sha256').update(`${model}|${voice}|${text}`).digest('hex').slice(0, 24)}.pcm`)

// Languages take turns, because each worker keeps a whole model in memory.
for (const [language, settings] of Object.entries(LANGUAGES)) {
  const mine = lessons.filter((l) => l.language === language)
  const queue = [...new Set(mine.flatMap((l) => l.script.map((c) => c.say)))].filter((text) => !existsSync(clip(settings, text)))
  const total = queue.length
  const count = Math.min(Number(process.env.VOICE_WORKERS) || Math.max(1, Math.floor(availableParallelism() / 4)), total)
  if (!mine.length) continue
  console.log(`${settings.name}: ${mine.length} lessons, ${total} new clips, ${count} workers`)

  // The first worker may have to download the model. The others then find it ready.
  const workers = count ? [await startPocket(language)] : []
  workers.push(...await Promise.all(Array.from({ length: count - workers.length }, () => startPocket(language))))
  try {
    let done = 0
    await Promise.all(workers.map(async (worker) => {
      for (let text; (text = queue.shift());) {
        writeFileSync(clip(settings, text), await worker.say(text))
        if (++done % 50 === 0 || done === total) console.log(`${done}/${total}`)
      }
    }))
  } finally { workers.forEach((w) => w.stop()) }
}

// FFMPEG may be a command with arguments, such as "wsl ffmpeg".
const [ffmpeg, ...prefix] = (process.env.FFMPEG ?? 'ffmpeg').split(' ')
function toMp3(pcm) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpeg, [...prefix, '-hide_banner', '-loglevel', 'error', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', 'pipe:0', '-af', 'loudnorm=I=-18:TP=-2:LRA=9', '-ar', String(RATE), '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', 'pipe:1'], { stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true })
    const out = []
    child.stdout.on('data', (d) => out.push(d))
    child.once('error', () => reject(new Error('ffmpeg is needed to make MP3 files. Install it or set FFMPEG.')))
    child.once('close', (code) => code ? reject(new Error(`ffmpeg stopped with ${code}`)) : resolve(Buffer.concat(out)))
    child.stdin.on('error', () => {})
    child.stdin.end(pcm)
  })
}

for (const lesson of lessons) {
  const parts = [], cues = [], settings = LANGUAGES[lesson.language]
  let bytes = 0
  const add = (part) => { parts.push(part); bytes += part.length }
  for (const chunk of lesson.script) {
    cues.push(Number((bytes / 2 / RATE).toFixed(2)))
    add(readFileSync(clip(settings, chunk.say)))
    const pause = chunk.last === false ? 0.28 : PAUSE[chunk.kind]
    add(Buffer.alloc(Math.round(pause * RATE) * 2))
  }
  const base = join(root, lesson.audioBase)
  mkdirSync(dirname(base), { recursive: true })
  writeFileSync(`${base}.mp3`, await toMp3(Buffer.concat(parts)))
  writeFileSync(`${base}.json`, `${JSON.stringify({ hash: lesson.hash, voice: settings.voice, model: settings.model, duration: Number((bytes / 2 / RATE).toFixed(2)), cues })}\n`)
  console.log(`${settings.folder}${lesson.path} ${Math.round(bytes / 2 / RATE)}s`)
}
