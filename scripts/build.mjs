// Builds the static site in dist/. Every path is relative, so it works in any folder of any host.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { LANGUAGES, loadCourses, recording, root } from './lessons.mjs'
import { escapeHtml, inlineHtml, plain, slugify } from './markdown.mjs'
import { NAME, SITE, brief, coursePageData, dates, head, homeData, lessonData, listPageData, podcast, sitemap } from './seo.mjs'

const REPO = 'https://github.com/Lukas-Bohez/study-by-ear'
const strict = process.argv.includes('--strict')
const dist = process.env.DIST ?? join(root, 'dist')
const app = join(root, 'examples', 'studyhub')
const appBuilt = existsSync(join(app, 'dist', 'index.html'))
const examples = JSON.parse(readFileSync(join(root, 'content', 'examples.json'), 'utf8'))
const strings = JSON.parse(readFileSync(join(root, 'content', 'strings.json'), 'utf8'))
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key])
const minutes = (seconds) => Math.max(1, Math.round(seconds / 60))
// Without a recording, assume the pace of the recorded voice: about 150 words a minute.
const length = (lesson) => lesson.audio?.duration ?? lesson.script.reduce((n, c) => n + c.say.split(' ').length, 0) / 2.5

const assets = ['app.js', 'style.css', 'voice/page.js', 'voice/voice.js', 'voice/stretch.js', 'voice/louder.js', 'voice/worker.js', 'voice/engine.js', 'practice.js']
const version = createHash('sha256').update(assets.map((f) => readFileSync(join(root, 'site', f))).join('')).digest('hex').slice(0, 8)

// `base` leads to the pages of this language, `top` to the root of the site with the files every language shares.
// `here` is the address of the page itself, so the language switch can point to its twin.
function page({ language = 'en', title, description, base, here = '', body, attributes = '', translated = true, card = `cards/${language}-home.png`, ...seo }) {
  const t = strings[language], top = base + '../'.repeat(language === 'en' ? 0 : 1)
  const others = translated ? Object.keys(LANGUAGES).filter((id) => id !== language) : []
  const folders = Object.fromEntries([language, ...others].sort().map((id) => [id, LANGUAGES[id].folder]))
  const link = (id) => `${top}${LANGUAGES[id].folder}${here}`
  return `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${head({ language, title, description, here, folders, image: card, imageAlt: title, ...seo })}
<meta name="theme-color" content="#24553f">
<link rel="icon" href="${top}icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${top}icon-180.png">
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
<span id="language-links">${others.map((id) => `<a href="${link(id)}" lang="${id}" hreflang="${id}">${LANGUAGES[id].name}</a>`).join('')}</span>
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

function lessonBody(lesson, index, lessons, course) {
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
<div class="crumb crumb--pick"><a href="${base}${lesson.course}/">${escapeHtml(lesson.courseTitle)}</a><details class="drop"><summary>${fill(t.lessonOf, { n: course.lessons.indexOf(lesson) + 1, all: course.lessons.length })}</summary>${lessonList(course.lessons, base, lesson)}</details><span>${minutes(length(lesson))} min</span></div>
<h1>${title}</h1>
<p class="summary">${summary}</p>
<div class="actions"><button type="button" class="primary" data-play disabled>${t.app.listen}</button><button type="button" data-restart hidden>${t.app.fromStart}</button><button type="button" id="answer-first" aria-pressed="false" disabled>${t.app.answerFirst}</button></div>
${blocks}
<aside class="more"><p class="actions"><button type="button" data-share disabled>${t.app.share}</button>${lesson.audio ? `<a href="${top}${lesson.audioBase}.mp3" download="${lesson.course}-${lesson.slug}.mp3">${t.download}</a>` : ''}${course.speaks ? `<a href="${base}${course.id}/phrases/">${fill(t.phraseLink, { n: course.phrases.length })}</a>` : ''}${course.questions.length ? `<a href="${base}${course.id}/questions/">${fill(t.askLink, { n: course.questions.length })}</a>` : ''}</p></aside>
${tryIt}
${quiz}
<nav class="turn" aria-label="${t.lessonsNav}">${previous ? `<a href="${base}${previous.path}" rel="prev"><small>${t.previous}</small>${escapeHtml(previous.title)}</a>` : '<span></span>'}<a href="${base}${next.path}" rel="next"><small>${index + 1 === lessons.length ? t.again : t.next}</small>${escapeHtml(next.title)}</a></nav>
</article>`
}

// The lessons of a course as a menu. It opens over the page, so nothing under it moves (style.css, .drop).
function lessonList(lessons, base, here) {
  return `<ol>${lessons.map((l) => `<li><a href="${base}${l.path}" data-path="${l.path}"${l === here ? ' aria-current="page"' : ''}><span>${escapeHtml(l.title)}</span><small>${minutes(length(l))} min</small></a></li>`).join('')}</ol>`
}

// Everything somebody wants to know before the first lesson, and the place the lessons link back to.
function courseBody(course, language, courses) {
  const t = strings[language], first = course.lessons[0], values = { n: course.lessons.length, minutes: minutes(course.seconds) }
  return `<article class="lesson about">
<p class="crumb"><a href="../">${t.allCourses}</a> · ${escapeHtml(course.level)} · ${fill(t.size, values)}</p>
<h1>${escapeHtml(course.title)}</h1>
<p class="summary">${escapeHtml(course.about)}</p>
<div class="actions"><a class="primary" href="../${first.path}" data-play data-then="course">${t.startCourse}</a>${course.speaks ? `<a class="second" href="phrases/">${fill(t.practiseLink, { n: course.phrases.length })}</a>` : ''}${course.questions.length ? `<a class="second" href="questions/">${fill(t.askLink, { n: course.questions.length })}</a>` : ''}<button type="button" data-share disabled>${t.app.share}</button></div>
<h2>${t.youLearn}</h2>
<ul class="learn">${course.learn.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
<h2>${t.theLessons}</h2>
<ol class="lessons">${course.lessons.map((l) => `<li><a href="../${l.path}" data-path="${l.path}"><strong>${escapeHtml(l.title)}</strong><small>${minutes(length(l))} min</small><span>${escapeHtml(l.about)}</span></a></li>`).join('')}</ol>
${course.games ? `<h2>${t.withGames}</h2>
<ul class="others">${course.games.map(([name, href, about]) => `<li><a href="${href}">${escapeHtml(name)}</a><span>${escapeHtml(about)}</span></li>`).join('')}</ul>` : ''}
<h2>${t.asPodcast}</h2>
<p>${t.podcastHelp}</p>
<p class="feed"><input type="text" readonly value="${SITE}${LANGUAGES[language].folder}${course.id}/podcast.xml" aria-label="${t.feedAddress}"><button type="button" data-copy disabled>${t.app.copy}</button></p>
<h2>${t.questions}</h2>
${course.faq.map(([question, answer]) => `<h3>${escapeHtml(question)}</h3>\n<p>${escapeHtml(answer)}</p>`).join('\n')}
<h2>${t.otherCourses}</h2>
<ul class="others">${courses.filter((c) => c !== course).map((c) => `<li><a href="../${c.id}/">${escapeHtml(c.title)}</a><span>${escapeHtml(c.about)}</span></li>`).join('')}</ul>
</article>`
}

// One phrase that can be heard: the piece of the lesson where it is said slowly, and the piece where it is said as people do.
const phraseCard = ({ html, meaning, times, id }, lesson, top) => `<li data-card="${id}"${times ? ` data-audio="${top}${lesson.audioBase}.mp3?${lesson.hash}" data-times="${times.join(' ')}"` : ''}><button type="button" class="hear" aria-label="${strings[lesson.language].app.hear}"${times ? ' disabled' : ' hidden'}></button><span class="foreign">${html}</span> <span class="meaning">${meaning}</span></li>`

// The first thing to try on the front page.
const TASTE = [['french', 'Je voudrais un café'], ['japanese', 'はじめまして'], ['french', 'Comment allez-vous'], ['japanese', 'おいしいです']]
const taste = (courses, top) => TASTE.map(([id, words]) => {
  const said = ({ html }) => html.includes(words)
  const lesson = courses.find((c) => c.id === id).lessons.find((l) => l.phrases.some(said))
  return phraseCard(lesson.phrases.find(said), lesson, top)
}).join('')

// A course may say itself what its phrase list is about.
const phraseTitle = (course, language) => fill(course.phraseList?.title ?? strings[language].phraseTitle, { n: course.phrases.length, language: strings[language].tongues[course.speaks] })

function phraseBody(course, language) {
  const t = strings[language]
  return `<article class="lesson about phrasebook" data-course-id="${course.id}">
<p class="crumb"><a href="../../">${t.allCourses}</a> · <a href="../">${escapeHtml(course.title)}</a></p>
<h1>${escapeHtml(phraseTitle(course, language))}</h1>
<p class="summary">${t.phraseHelp}</p>
<section class="practice" id="practice"><h2>${t.practiseTitle}</h2><p>${t.practiseHelp}</p><p class="actions"><button type="button" class="primary" id="practise" disabled>${t.practise}</button></p></section>
${course.lessons.filter((l) => l.phrases.length).map((lesson) => `<h2 id="${lesson.slug}"><a href="../../${lesson.path}">${escapeHtml(lesson.title)}</a></h2>
<ul class="phrases">${lesson.phrases.map((phrase) => phraseCard(phrase, lesson, `../../${language === 'en' ? '' : '../'}`)).join('')}</ul>`).join('\n')}
</article>`
}

// A phrase that comes back in a later lesson is listed once, where it is new.
function phrasesOf(lesson, seen) {
  return lesson.script.flatMap((chunk, i) => {
    const [, foreign, meaning] = chunk.kind === 'phrase' && chunk.text.match(/^(\{[^}]+\}) (.+)$/) || []
    const id = foreign && createHash('sha256').update(foreign).digest('hex').slice(0, 8)
    if (!foreign || seen.has(id)) return []
    seen.add(id)
    return [{ id, html: inlineHtml(foreign), meaning: inlineHtml(meaning), times: lesson.audio?.phrases?.[i] }]
  })
}

// The questions a teacher asks, with a short answer to say out loud: the part of a lesson with that heading, a whole lesson, or every question of the course (whole: "all").
function questionsOf(lesson, course) {
  const list = course.questionList, whole = list?.whole === 'all' || list?.whole.includes(lesson.slug), { script: said, audio } = lesson, found = []
  let here = whole
  said.forEach((chunk, i) => {
    if (chunk.kind === 'heading') here = whole || chunk.text === strings[lesson.language].askHeading
    if (!here || !['question', 'answer'].includes(chunk.kind)) return
    if (chunk.kind === 'question' && chunk.first) found.push({ id: createHash('sha256').update(`${lesson.path}${found.length}`).digest('hex').slice(0, 8), question: [], answer: [], from: i })
    const item = found.at(-1)
    if (chunk.kind === 'answer') item.start ??= i
    item[chunk.kind].push(inlineHtml(chunk.text))
    item.end = i + 1
  })
  return found.map(({ id, question, answer, from, start, end }) => {
    // The silence after the last sentence is left out.
    const stop = audio && Number(((audio.cues[end] ?? audio.duration) - 0.5).toFixed(2))
    return { id, question: question.join(' '), answer: answer.join(' '), times: audio && [audio.cues[from], stop, audio.cues[start], stop] }
  })
}

const questionTitle = (course) => fill(course.questionList.title, { n: course.questions.length })

function questionBody(course, language) {
  const t = strings[language], top = `../../${language === 'en' ? '' : '../'}`
  const card = ({ id, question, answer, times }, lesson) => `<li data-card="${id}"${times ? ` data-audio="${top}${lesson.audioBase}.mp3?${lesson.hash}" data-times="${times.join(' ')}"` : ''}><button type="button" class="hear" aria-label="${t.app.hearQuestion}"${times ? ' disabled' : ' hidden'}></button><span class="meaning">${question}</span> <span class="foreign">${answer}</span></li>`
  return `<article class="lesson about phrasebook questions" data-course-id="${course.id}" data-kind="questions">
<p class="crumb"><a href="../../">${t.allCourses}</a> · <a href="../">${escapeHtml(course.title)}</a></p>
<h1>${escapeHtml(questionTitle(course))}</h1>
<p class="summary">${t.askHelp}</p>
<section class="practice" id="practice"><h2>${t.practiseTitle}</h2><p>${t.askPractiseHelp}</p><p class="actions"><button type="button" class="primary" id="practise" disabled>${t.askPractise}</button></p></section>
${course.lessons.filter((l) => l.questions.length).map((lesson) => `<h2 id="${lesson.slug}"><a href="../../${lesson.path}">${escapeHtml(lesson.title)}</a></h2>
<ul class="phrases">${lesson.questions.map((q) => card(q, lesson)).join('')}</ul>`).join('\n')}
</article>`
}

rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })
cpSync(join(root, 'site'), dist, { recursive: true })

if (appBuilt) cpSync(join(app, 'dist'), join(dist, 'studyhub'), { recursive: true })

const size = ['engine_bg.wasm', 'model/model.gguf', 'model/tokenizer.json', 'model/voices/george.safetensors'].reduce((sum, f) => sum + statSync(join(root, 'site', 'voice', f)).size, 0)
writeFileSync(join(dist, 'voice', 'index.html'), page({
  title: `Free text to speech in your browser · ${NAME}`,
  description: 'Type an English text, hear it and save it as a WAV file. The voice runs in your own browser, so your text is never uploaded. Free, without an account.',
  base: '../',
  here: 'voice/',
  translated: false,
  body: readFileSync(join(root, 'content', 'voice.html'), 'utf8').replace('{{size}}', Math.round(size / 1e6)),
}))

const everything = [], pages = new Map()
const byLanguage = Object.fromEntries(Object.keys(LANGUAGES).map((id) => [id, new Set(loadCourses(id).map((c) => c.id))]))
const courseFolders = (courseId) => Object.fromEntries(Object.keys(LANGUAGES).filter((id) => byLanguage[id].has(courseId)).sort().map((id) => [id, LANGUAGES[id].folder]))
const put = (here, last, folders = Object.fromEntries(Object.entries(LANGUAGES).map(([id, l]) => [id, l.folder]))) =>
  pages.set(here, { here, folders, last: [last, pages.get(here)?.last ?? ''].sort().at(-1) })
// A search result has room for some sixty signs. The name of the site only joins in when it fits.
const titled = (title) => title.length + NAME.length < 60 ? `${title} · ${NAME}` : title
let contentHash = ''
for (const [language, { folder }] of Object.entries(LANGUAGES)) {
  const t = strings[language], courses = loadCourses(language), base = SITE + folder
  for (const course of courses) {
    const seen = new Set()
    course.card = `cards/${language}-${course.id}.png`
    course.cover = `cards/${language}-${course.id}-cover.jpg`
    course.lessons = course.lessons.map((lesson) => {
      const whole = { ...lesson, courseTitle: course.title, audio: recording(lesson), about: plain(lesson.summary), when: dates(`content/${folder}${course.id}/${lesson.file}`) }
      return { ...whole, seconds: length(whole), phrases: phrasesOf(whole, seen), questions: questionsOf(whole, course) }
    })
    course.phrases = course.lessons.flatMap((l) => l.phrases)
    course.questions = course.lessons.flatMap((l) => l.questions)
    course.seconds = course.lessons.reduce((sum, l) => sum + l.seconds, 0)
  }
  const lessons = courses.flatMap((course) => course.lessons)
  everything.push(...lessons)
  const out = join(dist, folder)

  for (const [index, lesson] of lessons.entries()) {
    if (lesson.audio) {
      const target = join(dist, `${lesson.audioBase}.mp3`)
      mkdirSync(dirname(target), { recursive: true })
      cpSync(lesson.audio.file, target)
    }
    mkdirSync(join(out, lesson.path), { recursive: true })
    const course = courses.find((c) => c.id === lesson.course)
    const folders = courseFolders(course.id), translated = Object.keys(folders).length > 1
    put(lesson.path, lesson.when.last, folders)
    writeFileSync(join(out, lesson.path, 'index.html'), page({
      language,
      title: titled(lesson.search),
      description: brief(lesson.about),
      base: '../../',
      here: lesson.path,
      translated,
      card: course.card,
      audio: lesson.audio && `${SITE}${lesson.audioBase}.mp3`,
      data: lessonData(lesson, course, language, base, lesson.about, lesson.when),
      body: lessonBody(lesson, index, lessons, course),
      attributes: ` data-lesson="${lesson.path}" data-course="${escapeHtml(lesson.courseTitle)}"${lesson.audio ? ` data-audio="${folder ? '../' : ''}../../${lesson.audioBase}.mp3?${lesson.hash}"` : ''}`,
    }))
  }

  for (const course of courses) {
    const last = course.lessons.map((l) => l.when.last).sort().at(-1), recorded = course.lessons.filter((l) => l.audio)
    const feed = recorded.length ? { title: course.title, url: `${base}${course.id}/podcast.xml` } : undefined
    const folders = courseFolders(course.id), translated = Object.keys(folders).length > 1
    put(`${course.id}/`, last, folders)
    writeFileSync(join(out, course.id, 'index.html'), page({ language, title: titled(course.search), description: course.description, base: '../', here: `${course.id}/`, translated, card: course.card, feed, data: coursePageData(course, language, base), body: courseBody(course, language, courses) }))
    if (feed) writeFileSync(join(out, course.id, 'podcast.xml'), podcast(course, language, base, recorded))
    if (course.questions.length) {
      const name = questionTitle(course)
      put(`${course.id}/questions/`, last, folders)
      mkdirSync(join(out, course.id, 'questions'), { recursive: true })
      writeFileSync(join(out, course.id, 'questions', 'index.html'), page({ language, title: titled(name), description: fill(course.questionList.description, { n: course.questions.length }), base: '../../', here: `${course.id}/questions/`, translated, card: course.card, data: listPageData(course, name, base, 'questions'), body: questionBody(course, language) }))
    }
    if (!course.speaks) continue
    const name = phraseTitle(course, language)
    put(`${course.id}/phrases/`, last, folders)
    mkdirSync(join(out, course.id, 'phrases'), { recursive: true })
    writeFileSync(join(out, course.id, 'phrases', 'index.html'), page({ language, title: titled(name), description: fill(course.phraseList?.description ?? t.phraseDescription, { n: course.phrases.length, language: t.tongues[course.speaks] }), base: '../../', here: `${course.id}/phrases/`, translated, card: course.card, data: listPageData(course, name, base, 'phrases'), body: phraseBody(course, language) }))
  }

  const total = lessons.reduce((sum, lesson) => sum + length(lesson), 0)
  const home = readFileSync(join(root, 'content', folder, 'home.html'), 'utf8')
    .replace('{{lessons}}', lessons.length)
    .replace('{{count}}', courses.length)
    .replace('{{time}}', fill(t.time, { hours: Math.floor(total / 3600), minutes: Math.round((total % 3600) / 60) }))
    .replaceAll('{{first}}', lessons[0].path)
    .replace('{{taste}}', taste(courses, folder ? '../' : ''))
    .replaceAll('{{root}}', folder ? '../' : './')
    .replace('{{courses}}', Object.entries(t.groups).map(([group, name]) => `<h2 class="group" id="${group}">${name}</h2>
<div class="courses">
${courses.filter((c) => c.group === group).map((course) => `<section class="course" id="${course.id}">
<h3><a href="${course.id}/">${escapeHtml(course.title)}</a></h3>
<p>${escapeHtml(course.about)}</p>
<p class="actions"><a class="only" href="${course.lessons[0].path}" data-play data-then="course">${t.onlyCourse}</a>${course.speaks ? `<a href="${course.id}/phrases/">${t.practise}</a>` : ''}${course.questions.length ? `<a href="${course.id}/questions/">${t.askPractise}</a>` : ''}</p>
<details class="drop"><summary>${fill(t.size, { n: course.lessons.length, minutes: minutes(course.seconds) })}<span class="count"></span></summary>${lessonList(course.lessons, '')}</details>
</section>`).join('\n')}
</div>`).join('\n'))
    // Courses that only exist in English are named here too, so nobody has to find that out by accident.
    .replace('{{elsewhere}}', () => {
      const more = loadCourses('en').filter((course) => !byLanguage[language].has(course.id))
      return more.length ? `<h2 class="group" id="elsewhere">${t.elsewhere}</h2>
<div class="courses">
${more.map((course) => `<section class="course" lang="en"><h3><a href="${folder ? '../' : ''}${course.id}/" hreflang="en">${escapeHtml(course.title)}</a></h3><p>${escapeHtml(course.about)}</p></section>`).join('\n')}
</div>` : ''
    })
  put('', lessons.map((l) => l.when.last).sort().at(-1))
  writeFileSync(join(out, 'index.html'), page({ language, title: `${t.tagline} · ${NAME}`, description: t.siteDescription, base: './', data: homeData(courses, language, base, t.siteDescription), body: home }))
  writeFileSync(join(out, '404.html'), page({ language, title: `${t.notFound} · ${NAME}`, description: t.notFoundTitle, base: './', noindex: true, body: `<article class="lesson"><h1>${t.notFoundTitle}</h1><p>${fill(t.notFoundText, { link: `<a href="./">${t.notFoundLink}</a>` })}</p></article>` }))

  writeFileSync(join(out, 'search.json'), JSON.stringify(lessons.flatMap((lesson) => {
    const sections = [{ url: lesson.path, lesson: lesson.title, heading: '', text: plain(lesson.summary) }]
    for (const block of lesson.blocks) {
      if (block.type === 'heading') sections.push({ url: `${lesson.path}#${slugify(block.text)}`, lesson: lesson.title, heading: plain(block.text), text: '' })
      else sections.at(-1).text += ` ${block.type === 'code' ? block.code.replace(/\s+/g, ' ') : plain(block.items?.join(' ') ?? block.text)}`
    }
    return sections
  })))
  writeFileSync(join(out, 'lessons.json'), JSON.stringify(lessons.map((l) => ({ path: l.path, title: l.title, course: l.courseTitle }))))
  // Every question and every phrase in one file, for the quiz game of the site. The right answer stands first.
  writeFileSync(join(out, 'quiz.json'), JSON.stringify({ courses: courses.map((course) => ({
    id: course.id, title: course.title, group: course.group,
    lessons: course.lessons.filter((l) => l.quiz.length).map((l) => ({ path: l.path, title: l.title, quiz: l.quiz.map((q) => [inlineHtml(q.question), q.options.map(inlineHtml), inlineHtml(q.why)]) })),
    ...course.speaks ? { pairs: course.lessons.flatMap((l) => l.phrases.map((p) => [p.html, p.meaning, ...p.times ? [`${l.audioBase}.mp3?${l.hash}`, ...p.times.slice(2)] : []])) } : {},
  })) }))
  contentHash += home + JSON.stringify(t) + lessons.map((l) => l.hash + JSON.stringify(l.quiz) + JSON.stringify(l.blocks)).join('')
  const recorded = lessons.filter((l) => l.audio).length
  console.log(`${LANGUAGES[language].name}: ${lessons.length} lessons, ${Math.round(total / 60)} minutes, ${recorded} recorded`)
}

put('voice/', dates('content/voice.html').last, { en: '' })
writeFileSync(join(dist, 'sitemap.xml'), sitemap([...pages.values()]))

const shell = [`app.js?${version}`, `style.css?${version}`, 'icon.svg', 'manifest.webmanifest', 'voice/', 'voice/page.js', 'voice/voice.js', 'voice/stretch.js', 'voice/louder.js', 'voice/worker.js', 'voice/engine.js', 'practice.js', './', 'search.json', 'lessons.json', ...new Set(everything.filter((l) => l.language === 'en').map((l) => `${l.course}/`)), ...everything.filter((l) => l.language === 'en').map((l) => l.path)]
const worker = readFileSync(join(root, 'site', 'sw.js'), 'utf8')
const contentVersion = createHash('sha256').update(version + contentHash).digest('hex').slice(0, 10)
writeFileSync(join(dist, 'sw.js'), worker.replace("'__VERSION__'", JSON.stringify(contentVersion)).replace("['__SHELL__']", JSON.stringify(shell)))

const silent = everything.filter((l) => !l.audio)
if (silent.length) console.log(`Without an up-to-date recording: ${silent.map((l) => LANGUAGES[l.language].folder + l.path).join(', ')}\nRun "npm run voice" to record them.`)
if (!appBuilt) console.log('StudyHub is not built yet. Run "npm run example" to include it.')
if (strict && (silent.length || !appBuilt)) process.exitCode = 1
