// Builds the static site in dist/. Every path is relative, so it works in any folder of any host.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { LANGUAGES, loadCourses, recording, root } from './lessons.mjs'
import { escapeHtml, inlineHtml, plain, slugify } from './markdown.mjs'

const NAME = 'Study by Ear'
const REPO = 'https://github.com/Lukas-Bohez/study-by-ear'
const strict = process.argv.includes('--strict')
const dist = join(root, 'dist')
const app = join(root, 'examples', 'studyhub')
const appBuilt = existsSync(join(app, 'dist', 'index.html'))
const examples = JSON.parse(readFileSync(join(root, 'content', 'examples.json'), 'utf8'))
const strings = JSON.parse(readFileSync(join(root, 'content', 'strings.json'), 'utf8'))
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key])
const minutes = (seconds) => Math.max(1, Math.round(seconds / 60))
// Without a recording, assume the pace of the recorded voice: about 150 words a minute.
const length = (lesson) => lesson.audio?.duration ?? lesson.script.reduce((n, c) => n + c.say.split(' ').length, 0) / 2.5

const assets = ['app.js', 'style.css', 'voice/page.js', 'voice/voice.js', 'voice/stretch.js', 'voice/louder.js', 'voice/worker.js', 'voice/engine.js']
const version = createHash('sha256').update(assets.map((f) => readFileSync(join(root, 'site', f))).join('')).digest('hex').slice(0, 8)

// `base` leads to the pages of this language, `top` to the root of the site with the files every language shares.
// `here` is the address of the page itself, so the language switch can point to its twin.
function page({ language = 'en', title, description, base, here = '', body, attributes = '', translated = true }) {
  const t = strings[language], top = base + '../'.repeat(language === 'en' ? 0 : 1)
  const others = translated ? Object.keys(LANGUAGES).filter((id) => id !== language) : []
  const link = (id) => `${top}${LANGUAGES[id].folder}${here}`
  return `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta name="theme-color" content="#24553f">
<link rel="icon" href="${top}icon.svg" type="image/svg+xml">
<link rel="manifest" href="${top}manifest.webmanifest">
<link rel="stylesheet" href="${top}style.css?${version}">
<script>try{const t=localStorage.getItem('sbe:theme');if(t)document.documentElement.dataset.theme=t}catch{}</script>
<script type="application/json" id="strings">${JSON.stringify(t.app).replace(/</g, '\\u003c')}</script>
<script type="module" src="${top}app.js?${version}"></script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top">
<a class="brand" href="${base}"><img src="${top}icon.svg" alt="" width="28" height="28">${NAME}</a>
<nav aria-label="${t.main}">
<span id="languages">${others.map((id) => `<a href="${link(id)}" lang="${id}" hreflang="${id}">${LANGUAGES[id].name}</a>`).join('')}</span>
<a href="${top}voice/">${t.voicePage}</a>
<button type="button" id="open-search" aria-haspopup="dialog">${t.search}</button>
<button type="button" id="theme">${t.app.dark}</button>
<a href="${REPO}">${t.source}</a>
</nav>
</header>
<main id="main" tabindex="-1" data-base="${base}" data-top="${top}"${attributes}>
${body}
</main>
<footer class="foot"><p>${fill(t.foot, { ccby: '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>', author: '<a href="https://quizthespire.com/LukasBohez/">Lukas Bohez</a>', pocket: '<a href="https://github.com/kyutai-labs/pocket-tts">Pocket TTS</a>', kokoro: '<a href="https://huggingface.co/hexgrad/Kokoro-82M">Kokoro</a>' })}</p></footer>
</body>
</html>
`
}

function lessonBody(lesson, index, lessons) {
  const t = strings[lesson.language]
  let at = 0
  const cue = lesson.audio?.cues
  const take = () => {
    const chunk = lesson.script[at]
    const say = chunk.say === chunk.text ? '' : ` data-say="${escapeHtml(chunk.say)}"`
    return `<span class="say" data-i="${at}"${cue ? ` data-t="${cue[at++]}"` : (at++, '')}${say}>${inlineHtml(chunk.text)}</span>`
  }
  const run = (more) => { let html = take(); while (more()) html += ` ${take()}`; return html }
  const chunk = () => lesson.script[at]
  const rest = () => chunk()?.first === false
  const title = take()
  const summary = lesson.summary ? run(() => chunk()?.kind === 'paragraph' && chunk().first === undefined) : ''
  const blocks = lesson.blocks.map((block) => {
    if (block.type === 'code') return `<figure class="code"><figcaption>${escapeHtml(block.lang || 'text')}</figcaption><pre tabindex="0"><code>${escapeHtml(block.code)}</code></pre></figure>`
    if (block.type === 'heading') return `<h2 id="${slugify(block.text)}">${take()}</h2>`
    if (block.type === 'phrases') return `<ul class="phrases">${block.items.map(() => `<li>${take()}</li>`).join('')}</ul>`
    if (block.type === 'list') {
      const tag = block.ordered ? 'ol' : 'ul'
      return `<${tag}>${block.items.map(() => `<li>${run(rest)}</li>`).join('')}</${tag}>`
    }
    return `<p class="${block.type}">${run(rest)}</p>`
  }).join('\n')
  const previous = lessons[index - 1], next = lessons[(index + 1) % lessons.length]
  const base = '../../', top = base + '../'.repeat(lesson.language === 'en' ? 0 : 1)
  const quiz = lesson.quiz.length
    ? `<section class="quiz" aria-labelledby="quiz-title"><h2 id="quiz-title">${t.quizTitle}</h2><div id="quiz"></div><script type="application/json" id="quiz-data">${JSON.stringify(lesson.quiz.map((q) => ({ question: inlineHtml(q.question), options: q.options.map(inlineHtml), why: inlineHtml(q.why) }))).replace(/</g, '\\u003c')}</script><noscript>${t.noVoice}</noscript></section>`
    : ''
  const example = examples[lesson.path]
  const tryIt = example
    ? `<aside class="try"><h2>${t.tryTitle}</h2><p>${escapeHtml(example[lesson.language] ?? example.try)}</p><p class="actions">${appBuilt ? `<a href="${top}studyhub/${example.page}" target="_blank">${t.openApp}</a>` : ''}<a href="${REPO}/blob/main/examples/studyhub/${example.code}">${t.readCode}</a></p></aside>`
    : ''
  return `<article class="lesson">
<p class="crumb"><a href="${base}#${lesson.course}">${escapeHtml(lesson.courseTitle)}</a> · ${minutes(length(lesson))} min</p>
<h1>${title}</h1>
<p class="summary">${summary}</p>
<div class="actions"><button type="button" class="primary" data-play disabled>${t.app.listen}</button><button type="button" id="answer-first" aria-pressed="false" disabled>${t.app.answerFirst}</button></div>
${blocks}
${tryIt}
${quiz}
<nav class="turn" aria-label="${t.lessonsNav}">${previous ? `<a href="${base}${previous.path}" rel="prev"><small>${t.previous}</small>${escapeHtml(previous.title)}</a>` : '<span></span>'}<a href="${base}${next.path}" rel="next"><small>${index + 1 === lessons.length ? t.again : t.next}</small>${escapeHtml(next.title)}</a></nav>
</article>`
}

rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })
cpSync(join(root, 'site'), dist, { recursive: true })

if (appBuilt) cpSync(join(app, 'dist'), join(dist, 'studyhub'), { recursive: true })

const size = ['engine_bg.wasm', 'model/model.gguf', 'model/tokenizer.json', 'model/voices/george.safetensors'].reduce((sum, f) => sum + statSync(join(root, 'site', 'voice', f)).size, 0)
writeFileSync(join(dist, 'voice', 'index.html'), page({
  title: `Type it, hear it · ${NAME}`,
  description: 'A free English voice that runs in your own browser. Type a text, listen to it and save the sound.',
  base: '../',
  here: 'voice/',
  translated: false,
  body: readFileSync(join(root, 'content', 'voice.html'), 'utf8').replace('{{size}}', Math.round(size / 1e6)),
}))

const everything = []
let contentHash = ''
for (const [language, { folder }] of Object.entries(LANGUAGES)) {
  const t = strings[language], courses = loadCourses(language)
  const lessons = courses.flatMap((course) => course.lessons.map((lesson) => ({ ...lesson, courseTitle: course.title, audio: recording(lesson) })))
  everything.push(...lessons)
  const out = join(dist, folder)

  for (const [index, lesson] of lessons.entries()) {
    if (lesson.audio) {
      const target = join(dist, `${lesson.audioBase}.mp3`)
      mkdirSync(dirname(target), { recursive: true })
      cpSync(lesson.audio.file, target)
    }
    mkdirSync(join(out, lesson.path), { recursive: true })
    writeFileSync(join(out, lesson.path, 'index.html'), page({
      language,
      title: `${lesson.title} · ${NAME}`,
      description: lesson.script.filter((c) => c.kind === 'paragraph' && c.first === undefined).map((c) => plain(c.text)).join(' '),
      base: '../../',
      here: lesson.path,
      body: lessonBody(lesson, index, lessons),
      attributes: ` data-lesson="${lesson.path}" data-course="${escapeHtml(lesson.courseTitle)}"${lesson.audio ? ` data-audio="${folder ? '../' : ''}../../${lesson.audioBase}.mp3?${lesson.hash}"` : ''}`,
    }))
  }

  const total = lessons.reduce((sum, lesson) => sum + length(lesson), 0)
  const home = readFileSync(join(root, 'content', folder, 'home.html'), 'utf8')
    .replace('{{lessons}}', lessons.length)
    .replace('{{time}}', fill(t.time, { hours: Math.floor(total / 3600), minutes: Math.round((total % 3600) / 60) }))
    .replaceAll('{{first}}', lessons[0].path)
    .replaceAll('{{root}}', folder ? '../' : './')
    .replace('{{courses}}', courses.map((course) => `<section class="course" id="${course.id}">
<h2>${escapeHtml(course.title)}</h2>
<p>${escapeHtml(course.about)}</p>
<p class="actions"><a class="only" href="${lessons.find((l) => l.course === course.id).path}" data-play data-then="course">${t.onlyCourse}</a></p>
<ol>${lessons.filter((l) => l.course === course.id).map((l) => `<li><a href="${l.path}" data-path="${l.path}"><span>${escapeHtml(l.title)}</span><small>${minutes(length(l))} min</small></a></li>`).join('')}</ol>
</section>`).join('\n'))
  writeFileSync(join(out, 'index.html'), page({ language, title: `${NAME} · ${t.tagline}`, description: t.siteDescription, base: './', body: home }))
  writeFileSync(join(out, '404.html'), page({ language, title: `${t.notFound} · ${NAME}`, description: t.notFoundTitle, base: './', body: `<article class="lesson"><h1>${t.notFoundTitle}</h1><p>${fill(t.notFoundText, { link: `<a href="./">${t.notFoundLink}</a>` })}</p></article>` }))

  writeFileSync(join(out, 'search.json'), JSON.stringify(lessons.flatMap((lesson) => {
    const sections = [{ url: lesson.path, lesson: lesson.title, heading: '', text: plain(lesson.summary) }]
    for (const block of lesson.blocks) {
      if (block.type === 'heading') sections.push({ url: `${lesson.path}#${slugify(block.text)}`, lesson: lesson.title, heading: plain(block.text), text: '' })
      else sections.at(-1).text += ` ${block.type === 'code' ? block.code.replace(/\s+/g, ' ') : plain(block.items?.join(' ') ?? block.text)}`
    }
    return sections
  })))
  writeFileSync(join(out, 'lessons.json'), JSON.stringify(lessons.map((l) => ({ path: l.path, title: l.title, course: l.courseTitle }))))
  contentHash += home + JSON.stringify(t) + lessons.map((l) => l.hash + JSON.stringify(l.quiz) + JSON.stringify(l.blocks)).join('')
  const recorded = lessons.filter((l) => l.audio).length
  console.log(`${LANGUAGES[language].name}: ${lessons.length} lessons, ${Math.round(total / 60)} minutes, ${recorded} recorded`)
}

const shell = [`app.js?${version}`, `style.css?${version}`, 'icon.svg', 'manifest.webmanifest', 'voice/', 'voice/page.js', 'voice/voice.js', 'voice/stretch.js', 'voice/louder.js', 'voice/worker.js', 'voice/engine.js', './', 'search.json', 'lessons.json', ...everything.filter((l) => l.language === 'en').map((l) => l.path)]
const worker = readFileSync(join(root, 'site', 'sw.js'), 'utf8')
const contentVersion = createHash('sha256').update(version + contentHash).digest('hex').slice(0, 10)
writeFileSync(join(dist, 'sw.js'), worker.replace("'__VERSION__'", JSON.stringify(contentVersion)).replace("['__SHELL__']", JSON.stringify(shell)))

const silent = everything.filter((l) => !l.audio)
if (silent.length) console.log(`Without an up-to-date recording: ${silent.map((l) => LANGUAGES[l.language].folder + l.path).join(', ')}\nRun "npm run voice" to record them.`)
if (!appBuilt) console.log('StudyHub is not built yet. Run "npm run example" to include it.')
if (strict && (silent.length || !appBuilt)) process.exitCode = 1
