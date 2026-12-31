// Records every lesson whose text changed: one MP3 per lesson and the start time of each spoken chunk.
//   npm run voice                 record what is missing
//   npm run voice -- css react    only lessons whose path contains one of these words, such as "nl/"
//   npm run voice -- css -nl/     and none whose path contains a word with a minus in front
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname, join } from 'node:path'
import { SLOW, startKokoro } from './kokoro.mjs'
import { GUESTS, LANGUAGES, loadCourses, recording, root } from './lessons.mjs'
import { tongues } from './markdown.mjs'
import { startPocket } from './pocket.mjs'

const RATE = 24_000
const PAUSE = { title: 0.9, heading: 0.75, question: 1.3, answer: 0.7, paragraph: 0.6, list: 0.45, phrase: 0.15 }
const wanted = process.argv.slice(2).filter((w) => !w.startsWith('-'))
const unwanted = process.argv.slice(2).filter((w) => w.startsWith('-')).map((w) => w.slice(1))
const path = (l) => `${LANGUAGES[l.language].folder}${l.path}`
const lessons = Object.keys(LANGUAGES).flatMap((language) => loadCourses(language)).flatMap((c) => c.lessons)
  .filter((l) => !recording(l) && (!wanted.length || wanted.some((w) => path(l).includes(w))) && !unwanted.some((w) => path(l).includes(w)))
if (!lessons.length) { console.log('Every recording is up to date.'); process.exit() }

const cache = join(root, '.cache', 'voice')
mkdirSync(cache, { recursive: true })
// A sentence may hold a second language. That part goes to somebody who speaks it, and a phrase is said slowly the first time.
function parts(chunk) {
  let foreign = 0
  return tongues(chunk.say).map(({ tongue, text }) => tongue
    ? { tongue, text, tempo: chunk.kind === 'phrase' && foreign++ === 0 ? SLOW : 1 }
    : { text: text.replace(/^[\s.,:;?!]+/, '').trim() }).filter(({ text }) => /[\p{L}\p{N}]/u.test(text))
}
const phrase = ({ tongue, text, tempo }) => join(cache, `${createHash('sha256').update(`kokoro|${GUESTS[tongue].made}|${tempo}|${text}`).digest('hex').slice(0, 24)}.pcm`)

for (const [tongue, { voice }] of Object.entries(GUESTS)) {
  const foreign = new Map(lessons.flatMap((l) => l.script.flatMap(parts)).filter((p) => p.tongue === tongue && !existsSync(phrase(p))).map((p) => [phrase(p), p]))
  if (!foreign.size) continue
  console.log(`${voice}: ${foreign.size} new clips`)
  const guest = startKokoro(tongue)
  try {
    for (const [file, part] of foreign) {
      const { pcm, said } = await guest.say(part.text, part.tempo)
      writeFileSync(file, pcm)
      if (part.text !== said && !part.text.includes('(')) console.log(`${part.text} read as ${said}`)
    }
  } finally { guest.stop() }
}

const clip = ({ model, voice }, text) => join(cache, `${createHash('sha256').update(`${model}|${voice}|${text}`).digest('hex').slice(0, 24)}.pcm`)

// Languages take turns, because each worker keeps a whole model in memory.
for (const [language, settings] of Object.entries(LANGUAGES)) {
  const mine = lessons.filter((l) => l.language === language)
  const queue = [...new Set(mine.flatMap((l) => l.script.flatMap(parts)).filter((p) => !p.tongue).map((p) => p.text))].filter((text) => !existsSync(clip(settings, text)))
  const total = queue.length
  const count = Math.min(Number(process.env.VOICE_WORKERS) || Math.max(1, Math.floor(availableParallelism() / 4)), total)
  if (!total) continue
  console.log(`${settings.name}: ${total} new clips, ${count} workers`)

  // The first worker may have to download the model. The others then find it ready.
  const workers = count ? [await startPocket(settings)] : []
  workers.push(...await Promise.all(Array.from({ length: count - workers.length }, () => startPocket(settings))))
  try {
    let done = 0; const failed = []
    await Promise.all(workers.map(async (worker) => {
      for (let text; (text = queue.shift());) {
        // One line that will not come out right does not keep the others waiting. A voice that has stopped does.
        try { writeFileSync(clip(settings, text), await worker.say(text)) } catch (error) { if (!/could not say/.test(error.message)) throw error; failed.push(error.message); continue }
        if (++done % 50 === 0 || done === total) console.log(`${done}/${total}`)
      }
    }))
    if (failed.length) throw new Error(failed.join('\n'))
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
  const sound = [], cues = [], phrases = {}, settings = LANGUAGES[lesson.language]
  let bytes = 0
  const silence = (seconds) => Buffer.alloc(Math.round(seconds * RATE) * 2)
  const add = (part) => { sound.push(part); bytes += part.length }
  const now = () => Number((bytes / 2 / RATE).toFixed(2))
  for (const [i, chunk] of lesson.script.entries()) {
    cues.push(now())
    const all = parts(chunk)
    for (const [n, part] of all.entries()) {
      const pcm = readFileSync(part.tongue ? phrase(part) : clip(settings, part.text))
      const start = now()
      add(pcm)
      // The phrase list plays only the phrase: slowly from the first time to the second, then as people say it.
      if (part.tongue && chunk.kind === 'phrase') (phrases[i] ??= []).push(start, now())
      // After a phrase there is time to say it back, as long as the phrase itself. Elsewhere the voices follow each other.
      if (part.tongue && chunk.kind === 'phrase') add(silence(0.7 + pcm.length / 2 / RATE))
      else if (n + 1 < all.length) add(silence(chunk.kind === 'phrase' ? 0.45 : 0.16))
    }
    const pause = chunk.last === false ? 0.28 : PAUSE[chunk.kind]
    add(silence(pause))
  }
  const base = join(root, lesson.audioBase)
  mkdirSync(dirname(base), { recursive: true })
  writeFileSync(`${base}.mp3`, await toMp3(Buffer.concat(sound)))
  writeFileSync(`${base}.json`, `${JSON.stringify({ hash: lesson.hash, voice: settings.voice, model: settings.model, duration: now(), cues, ...Object.keys(phrases).length ? { phrases } : {} })}\n`)
  console.log(`${settings.folder}${lesson.path} ${Math.round(bytes / 2 / RATE)}s`)
}
