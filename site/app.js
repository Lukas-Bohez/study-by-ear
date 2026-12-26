import { louder } from './voice/louder.js'

const $ = (selector, from = document) => from.querySelector(selector)
const $$ = (selector, from = document) => [...from.querySelectorAll(selector)]
// `site` holds the pages of this language, `top` the files that every language shares.
const site = new URL($('#main').dataset.base, location.href)
const top = new URL($('#main').dataset.top, location.href)
const language = document.documentElement.lang
const strings = JSON.parse($('#strings').textContent)
const t = (key, values = {}) => strings[key].replace(/\{(\w+)\}/g, (_, name) => values[name])
// Only the lesson is swapped when you walk on, so a link around it may not lean on the address of the first page.
for (const link of $$('a[href]:not([href^="#"])')) if (!link.closest('#main')) link.href = link.href
const local = ['localhost', '127.0.0.1'].includes(location.hostname)

const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(`sbe:${key}`)) ?? fallback } catch { return fallback } },
  set(key, value) { try { localStorage.setItem(`sbe:${key}`, JSON.stringify(value)) } catch { /* private mode: nothing is remembered */ } },
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}
function replace(node, ...children) {
  node.textContent = ''
  node.append(...children)
}

// The days on which somebody finished a lesson or a round of practice. They stay in this browser.
const dayName = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
function active() {
  const days = store.get('days', []), today = dayName(new Date())
  if (days[days.length - 1] !== today) store.set('days', [...days, today].slice(-400))
}
function streak() {
  const days = new Set(store.get('days', [])), date = new Date()
  if (!days.has(dayName(date))) date.setDate(date.getDate() - 1) // Today can still come.
  let count = 0
  for (; days.has(dayName(date)); date.setDate(date.getDate() - 1)) count++
  return count
}

/* ---------- player ---------- */

let audio = new Audio()
const player = { playing: false, index: 0, chunks: [], mode: 'recorded', run: 0, waiting: false, lesson: '' }
let lessonsList
const lessons = () => {
  if (!lessonsList) lessonsList = fetch(new URL('lessons.json', site)).then((r) => r.json())
  return lessonsList
}

// In-DOM picker instead of native <select> popups, which fail to open or dismiss immediately in fixed bottom bars on older Linux Chromium / Wayland.
const pickers = []
function closePickers(except = null) {
  for (const p of pickers) if (p !== except) p.close()
}
function makePicker(id, labelText, alignRight, onChange) {
  let options = [], current = ''
  const labelId = `lbl-${id}`
  const label = el('span', { className: 'setting__label', id: labelId, textContent: labelText })
  const text = el('span', { className: 'picker__val' })
  const btn = el('button', { type: 'button', id, className: 'picker__btn' }, text)
  btn.setAttribute('aria-haspopup', 'listbox')
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-labelledby', `${labelId} ${id}`)
  const menu = el('div', { className: `picker__menu${alignRight ? ' picker__menu--end' : ''}`, hidden: true })
  menu.setAttribute('role', 'listbox')
  menu.setAttribute('aria-labelledby', labelId)
  const wrap = el('span', { className: 'picker' }, btn, menu)
  const root = el('div', { className: 'setting' }, label, wrap)

  const sync = () => {
    const found = options.find((o) => o.value === current) || options[0]
    current = found ? found.value : ''
    text.textContent = found ? found.label : ''
    for (const opt of $$('.picker__opt', menu)) {
      opt.setAttribute('aria-selected', String(opt.dataset.value === current))
    }
  }
  const open = () => {
    closePickers(api)
    menu.hidden = false
    btn.setAttribute('aria-expanded', 'true')
    const sel = menu.querySelector('[aria-selected="true"]') || menu.firstElementChild
    if (sel) sel.focus({ preventScroll: true })
  }
  const close = (refocus = false) => {
    if (menu.hidden) return
    menu.hidden = true
    btn.setAttribute('aria-expanded', 'false')
    if (refocus) btn.focus({ preventScroll: true })
  }
  btn.addEventListener('click', (e) => {
    e.stopPropagation()
    if (menu.hidden) open()
    else close()
  })
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open() }
  })
  menu.addEventListener('click', (e) => {
    e.stopPropagation()
    const opt = e.target.closest('.picker__opt')
    if (!opt) return
    const next = opt.dataset.value
    const changed = next !== current
    current = next
    sync()
    close(true)
    if (changed) onChange(current)
  })
  menu.addEventListener('keydown', (e) => {
    const items = $$('.picker__opt', menu)
    const idx = items.indexOf(document.activeElement)
    if (e.key === 'Escape') { e.preventDefault(); close(true) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); items[(idx + 1) % items.length]?.focus() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(idx - 1 + items.length) % items.length]?.focus() }
    else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus() }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus() }
    else if (e.key === 'Tab') { close() }
  })
  const api = {
    root, btn, close,
    get value() { return current },
    set value(v) {
      const want = String(v ?? '')
      current = options.some((o) => o.value === want) ? want : (options[0]?.value ?? '')
      sync()
    },
    has(v) { return options.some((o) => o.value === String(v ?? '')) },
    setOptions(list) {
      options = list.map((o) => ({ value: String(o.value), label: String(o.label) }))
      replace(menu, ...options.map((o) => {
        const b = el('button', { type: 'button', className: 'picker__opt', textContent: o.label })
        b.dataset.value = o.value
        b.setAttribute('role', 'option')
        b.setAttribute('aria-selected', 'false')
        return b
      }))
      sync()
    },
  }
  pickers.push(api)
  return api
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.picker')) closePickers()
})

const bar = el('section', { className: 'player', hidden: true })
bar.setAttribute('aria-label', t('player'))
bar.innerHTML = `
<input type="range" id="seek" min="0" value="0" aria-label="${t('place')}">
<div class="controls">
<button type="button" data-do="restart" aria-label="${t('fromStartLabel')}" title="${t('fromStartLabel')}" hidden>${t('fromStart')}</button>
<button type="button" data-do="back" aria-label="${t('backLabel')}">${t('back')}</button>
<button type="button" data-do="toggle" class="primary">${t('play')}</button>
<button type="button" data-do="stop" aria-label="${t('stopLabel')}" title="${t('stopLabel')}">${t('stopNow')}</button>
<button type="button" data-do="forward" aria-label="${t('skipLabel')}">${t('skipOne')}</button>
<p class="now"><strong></strong><span role="status"></span></p>
<button type="button" id="settings" aria-expanded="false">${t('settings')}</button>
<label class="volume">${t('volume')} <input type="range" id="volume" min="0" max="800" step="10"> <output id="percent"></output></label>
</div>`
const controlsEl = $('.controls', bar)
const speed = makePicker('speed', t('speed'), false, () => {
  store.set('speed', Number(speed.value))
  audio.playbackRate = audio.defaultPlaybackRate = Number(speed.value)
  sayAgain()
})
speed.setOptions([0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2].map((v) => ({ value: v, label: `${v}×` })))
const voice = makePicker('voice', t('voice'), true, () => {
  store.set('voice', voice.value)
  if (player.playing) play()
})
const then = makePicker('then', t('then'), true, () => setThen(then.value))
then.setOptions(['all', 'course', 'lesson', 'part', 'stop'].map((v) => ({ value: v, label: t(v) })))
controlsEl.insertBefore(speed.root, $('.volume', controlsEl))
controlsEl.append(voice.root, then.root)
document.body.append(bar)
// On a phone the settings stay folded away, so that the lesson keeps the screen.
$('#settings').addEventListener('click', (e) => {
  const open = bar.classList.toggle('open')
  e.currentTarget.setAttribute('aria-expanded', String(open))
  if (!open) closePickers()
})
const seek = $('#seek'), volume = $('#volume')
speed.value = String(store.get('speed', 1))
volume.value = String(Math.round(store.get('volume', 1) * 100))
const loudness = () => Number(volume.value) / 100
// Past 100%, and on phones that keep the volume of a page to themselves, the recording goes through an amplifier.
const deaf = (() => { const probe = new Audio(); probe.volume = 0.5; return probe.volume !== 0.5 })()
const Context = window.AudioContext ?? window.webkitAudioContext
let amplifier = null, tooLoud = false
function setVolume(clicked = false) {
  const v = loudness()
  $('#percent').textContent = `${volume.value}%`
  volume.setAttribute('aria-valuetext', `${volume.value}%`)
  if (!amplifier && !tooLoud && clicked && (v > 1 || (deaf && v !== 1)) && Context) {
    try {
      const context = new Context() // Created synchronously inside the user gesture so Chromium/Safari never silence it.
      const out = louder(context, v)
      context.createMediaElementSource(audio).connect(out.input)
      amplifier = { context, out }
      context.resume().catch(() => {})
    } catch {
      amplifier = null
      audio.volume = Math.min(1, v)
    }
  }
  if (amplifier?.out) {
    audio.volume = 1
    amplifier.out.volume = v
    if (clicked || amplifier.context.state === 'suspended') amplifier.context.resume().catch(() => {})
  } else {
    audio.volume = Math.min(1, v)
  }
}
setVolume()
then.value = store.get('then', 'all')
if (!then.value) then.value = 'all'
if (!speed.value) speed.value = '1'

let dragging = false
const say = (text) => { $('.now span', bar).textContent = text }
const cue = (i) => Number(player.chunks[i]?.dataset.t)
const isQuestion = (i) => Boolean(player.chunks[i]?.closest('.question'))
const asksHere = (i) => store.get('answerFirst', false) && isQuestion(i) && !isQuestion(i + 1)

// A part runs from one heading to the next. Listening to one part means that its last sentence leads back to its first.
// The title and the introduction are no part: from there you hear on into the first one, and that one is repeated.
const opens = (i) => Boolean(player.chunks[i]?.closest('.lesson h2'))
function partOf(i) {
  const last = player.chunks.length
  let from = i, to
  while (from > 0 && !opens(from)) from--
  if (!opens(from)) from = Math.max(0, player.chunks.findIndex((_, n) => opens(n)))
  for (to = from + 1; to < last && !opens(to);) to++
  return { from, to }
}
const endsPart = (i) => then.value === 'part' && i + 1 === partOf(i).to
function again(from) {
  if (store.get('answerFirst', false)) answerFirst(true) // The answers hide once more, or a second round asks nothing.
  play(from)
}
const partName = () => player.chunks[partOf(player.index).from]?.textContent ?? ''
const playingNow = () => {
  if (then.value === 'course') return t('onlyThis', { name: $('#main').dataset.course })
  if (then.value === 'part') return t('onlyThis', { name: partName() })
  if (then.value === 'lesson') return t('onlyThis', { name: $('h1').textContent })
  return t(player.mode === 'recorded' ? 'playing' : player.mode === 'live' ? 'playingLive' : 'playingBrowser')
}
function setThen(value) {
  then.value = value
  store.set('then', value)
  if (player.playing) say(playingNow())
  paint()
}

const recorded = () => $('#main').dataset.audio ? 'recorded' : local && language === 'en' && player.liveVoice && !$('.ja, .fl') ? 'live' : null
const pickMode = () => voice.value === 'auto' && recorded() || 'browser'

// The browser's own voices, by name, and only those that speak this language. No voice, no choice.
const spoken = (tongue = language) => 'speechSynthesis' in window ? speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(tongue)) : []
const bestVoice = (list) => list.find((v) => /natural/i.test(v.name)) ?? list.find((v) => v.default) ?? list[0] ?? null
function listVoices() {
  const list = spoken()
  const opts = [
    ...(recorded() || !list.length ? [{ value: 'auto', label: t('recorded') }] : []),
    ...list.map((v) => ({ value: v.voiceURI, label: v.name.replace(/^(Microsoft|Google) | Online.*$/g, '') })),
  ]
  voice.setOptions(opts)
  // "browser" is what an earlier version kept.
  const chosen = store.get('voice', 'auto')
  const want = chosen === 'browser' ? bestVoice(list)?.voiceURI ?? 'auto' : chosen
  voice.value = voice.has(want) ? want : (recorded() || !list.length ? 'auto' : bestVoice(list).voiceURI)
}
if ('speechSynthesis' in window) {
  if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', listVoices)
  else speechSynthesis.onvoiceschanged = listVoices // Safari
}

// Both languages have the same blocks but not the same sentences, so a block is the place they share.
const BLOCK = 'h1, h2, p, li'
const blocks = () => $$(BLOCK, $('.lesson')).filter((block) => $('.say', block))

function savedIndex(place) {
  if (place?.path !== player.lesson) return 0
  if (place.language !== language) return Number($('.say', blocks()[place.block] ?? document)?.dataset.i ?? 0)
  return place.index < player.chunks.length ? place.index : 0
}

// Whoever scrolls to another line is looking for something: the page does not pull them back while they do.
let lookedAt = -8000
for (const name of ['wheel', 'touchmove']) addEventListener(name, () => { lookedAt = performance.now() }, { passive: true })

function mark(i, scroll = true) {
  $('.say.now-said')?.classList.remove('now-said')
  player.index = i
  const chunk = player.chunks[i]
  if (!chunk) return
  chunk.classList.add('now-said')
  if (!dragging) seek.value = String(i)
  seek.setAttribute('aria-valuetext', t('sentence', { n: i + 1, all: player.chunks.length }))
  store.set('place', { path: player.lesson, index: i, language, block: blocks().indexOf(chunk.closest(BLOCK)) })
  if (scroll && player.playing && performance.now() - lookedAt > 8000) {
    const { top, bottom } = chunk.getBoundingClientRect()
    if (top < 90 || bottom > innerHeight - bar.offsetHeight - 40) chunk.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
}

function paint() {
  const button = $('[data-do=toggle]', bar)
  button.textContent = player.playing ? t('pause') : player.waiting ? t('hearAnswer') : t('play')
  const listen = $('[data-play]')
  if (listen && player.lesson) listen.textContent = player.playing ? t('pause') : player.index > 0 ? t('keepListening') : t('listen')
  const showRestart = Boolean(player.lesson && player.index > 0)
  const pageRestart = $('[data-restart]')
  if (pageRestart) pageRestart.hidden = !showRestart
  const barRestart = $('[data-do=restart]', bar)
  if (barRestart) barRestart.hidden = !showRestart
  const part = then.value === 'part' ? partOf(player.index).from : -1
  for (const button of $$('.only-part')) button.setAttribute('aria-pressed', String(Number($('.say', button.parentElement).dataset.i) === part))
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = player.playing ? 'playing' : 'paused'
}

let cancelledAt = -1000
function halt() {
  player.run++
  player.playing = false
  clearTimeout(retry)
  retry = 0
  audio.pause()
  if (!('speechSynthesis' in window)) return
  if (speechSynthesis.speaking || speechSynthesis.pending) { cancelledAt = performance.now(); speechSynthesis.cancel() }
}

function pause() { halt(); say(t('paused')); paint() }

// Done with listening: the sound, the marked line and the bar go, and the lesson is a text to read. Your place is kept.
function stop() {
  halt()
  player.waiting = false
  audio.removeAttribute('src')
  audio.load()
  $('.say.now-said')?.classList.remove('now-said')
  closePickers()
  bar.hidden = true
  document.body.classList.remove('has-player')
  paint()
  if ('mediaSession' in navigator) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none' }
  $('#main [data-play]')?.focus({ preventScroll: true })
}

function waitForAnswer() {
  const next = player.index + 1
  halt()
  player.waiting = true
  mark(next, false)
  say(t('answerFirstStatus'))
  paint()
}

function play(i = player.index) {
  halt()
  if (!player.chunks.length) return
  setVolume(true)
  if (player.waiting || i !== player.index) reveal(i)
  player.waiting = false
  player.playing = true
  player.mode = pickMode()
  bar.hidden = false
  document.body.classList.add('has-player')
  const at = Math.min(Math.max(i, 0), player.chunks.length - 1)
  mark(at)
  say(playingNow())
  if (player.mode === 'recorded') playRecording(at)
  else playSentences(at)
  if ('mediaSession' in navigator && 'MediaMetadata' in window) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: $('h1').textContent, artist: 'Study by Ear', album: $('#main').dataset.course })
  }
  paint()
}

let missed = 0 // How often this place was lost in a row.
let last = { at: 0, clock: 0 } // Where the recording was, and when.
const trust = (at) => { last = { at, clock: performance.now() } }
let retry = 0
function lost() {
  if (retry) return
  if (missed++ > 4) return recordingFailed(player.run)
  const run = player.run
  audio.muted = true
  audio.pause()
  // A moment to settle, longer every time; from the third time on with the file opened anew.
  retry = setTimeout(() => {
    retry = 0
    if (run !== player.run) return
    if (amplifier?.context?.state === 'suspended') amplifier.context.resume().catch(() => {})
    if (amplifier?.out && missed >= 3) return withoutAmplifier()
    if (missed > 2) audio.removeAttribute('src')
    play(player.index)
  }, 150 * missed)
}
function playRecording(i) {
  const run = player.run, from = cue(i)
  const url = new URL($('#main').dataset.audio, location.href).href
  if (audio.src !== url) audio.src = url
  audio.playbackRate = audio.defaultPlaybackRate = Number(speed.value)
  const begin = () => audio.play().catch((error) => {
    if (run !== player.run || error.name === 'AbortError') return
    if (error.name === 'NotAllowedError') { pause(); say(t('pressPlay')) }
    else recordingFailed(run)
  })
  // Still, jump, wait, and only then sound. WebKit loses the place, or all sound, when it has to jump and play at once.
  const jump = () => {
    const arrived = () => {
      clearTimeout(late)
      audio.removeEventListener('seeked', arrived)
      if (run !== player.run) return
      if (Math.abs(audio.currentTime - from) > 1) return lost()
      audio.muted = false
      trust(from)
      begin()
    }
    const late = setTimeout(arrived, 2000)
    audio.pause()
    audio.addEventListener('seeked', arrived)
    audio.currentTime = from
  }
  if (audio.readyState >= 2) return jump()
  // The file is not there yet. It is asked to play in the press itself, because Safari allows nothing later;
  // nobody has to hear the beginning while the place is looked up.
  audio.muted = from > 0
  trust(0)
  if (from > 0) audio.addEventListener('playing', () => setTimeout(() => { if (run === player.run) jump() }, 80), { once: true }) // Any sooner and WebKit loses the place.
  begin()
}

function recordingFailed(run) {
  if (run !== player.run || !player.playing || player.mode !== 'recorded') return
  player.mode = 'browser'
  say(t('recordingFailed'))
  player.run++
  audio.pause()
  playSentences(player.index)
}
const heardSoFar = () => {
  if (!player.playing || player.mode !== 'recorded' || audio.seeking) return
  const now = audio.currentTime
  if (audio.muted) return // Still on its way to the place.
  // Further than the clock allows: the browser lost the place.
  if (now > last.at + (performance.now() - last.clock) / 1000 * audio.playbackRate + 4) return lost()
  trust(now)
  if (now > cue(player.index) + 0.3) missed = 0
  let i = player.index
  if (asksHere(i) && now >= cue(i + 1) - 0.95) return waitForAnswer()
  while (i + 1 < player.chunks.length && now >= cue(i + 1) - 0.05) {
    if (endsPart(i)) return again(partOf(i).from)
    i++
  }
  if (i !== player.index) mark(i)
}
const ended = () => {
  if (!player.playing || player.mode !== 'recorded') return
  // An end in the middle of the lesson is a jump that went wrong, not an end.
  if (player.index + 2 < player.chunks.length) return lost()
  finished()
}
function listenTo(sound) {
  sound.preload = 'auto'
  for (const [name, run] of [['timeupdate', heardSoFar], ['ended', ended], ['error', () => recordingFailed(player.run)]]) sound.addEventListener(name, () => { if (sound === audio) run() })
}
listenTo(audio)

// Not every browser can amplify a recording: some stand still at the first jump. Then it goes on at 100%, on another player.
function withoutAmplifier() {
  const old = audio
  tooLoud = true
  amplifier.context.close().catch(() => {})
  amplifier = null
  audio = new Audio()
  listenTo(audio)
  old.pause()
  old.removeAttribute('src')
  old.load()
  volume.value = String(Math.min(100, Number(volume.value)))
  play(player.index)
}
let stoodAt = -1, stood = 0
setInterval(() => {
  const now = audio.currentTime
  const still = player.playing && player.mode === 'recorded' && !audio.paused && now === stoodAt
  const here = still && Array.from({ length: audio.buffered.length }, (_, n) => n).some((n) => audio.buffered.start(n) <= now && audio.buffered.end(n) > now + 1) // Waiting for the network is something else.
  stood = here ? stood + 1 : 0
  stoodAt = now
  if (stood > 6) { stood = 0; lost() }
}, 500)

async function playSentences(from) {
  const run = player.run
  const next = {}
  for (let i = from; i < player.chunks.length; i++) {
    if (run !== player.run) return
    mark(i)
    const text = player.chunks[i].dataset.say ?? player.chunks[i].textContent
    try {
      if (player.mode === 'live') {
        const clip = next[i] ?? liveClip(i)
        if (i + 1 < player.chunks.length) next[i + 1] = liveClip(i + 1)
        await playClip(await clip, run)
        delete next[i]
      } else await speak(text)
    } catch {
      if (run !== player.run) return
      if (player.mode === 'live') { player.mode = 'browser'; say(t('playingBrowser')); i--; continue }
      halt(); say(t('cannotSpeak')); paint(); return
    }
    if (run !== player.run) return
    if (asksHere(i)) return waitForAnswer()
    if (endsPart(i)) return again(partOf(i).from)
    await new Promise((done) => setTimeout(done, isQuestion(i) && !isQuestion(i + 1) ? 900 : 220))
  }
  if (run === player.run) finished()
}

function liveClip(i) {
  const chunk = player.chunks[i]
  const clip = fetch(new URL('api/tts', top), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: chunk.dataset.say ?? chunk.textContent }) })
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob() })
  clip.catch(() => {}) // Handled when its turn comes.
  return clip
}

function playClip(blob, run) {
  return new Promise((done, failed) => {
    const url = URL.createObjectURL(blob), clip = new Audio(url)
    const set = () => { clip.playbackRate = Number(speed.value); clip.volume = Math.min(1, loudness()) }
    set()
    const stop = setInterval(() => { if (run !== player.run) { clip.pause(); end(done) } else set() }, 80)
    const end = (settle) => { clearInterval(stop); URL.revokeObjectURL(url); settle() }
    clip.onended = () => end(done)
    clip.onerror = () => end(failed)
    clip.play().catch(() => end(failed))
  })
}

// A browser voice takes a new speed or volume only with a new line. So the rest of the sentence is said again, from the word it is at.
let sayRest = null, sayTimer
function sayAgain() {
  clearTimeout(sayTimer)
  if (player.playing && player.mode === 'browser') sayTimer = setTimeout(() => sayRest?.(), 150)
}

// ⟨水⟩ is Japanese and ⟨fr:de l’eau⟩ is French. Both need a voice that knows the language.
async function speak(text) {
  const run = player.run
  for (const part of text.split(/(⟨[^⟩]+⟩)/)) {
    if (run !== player.run) return
    const [, tongue = 'ja', foreign] = part.match(/^⟨(?:(\w\w):)?([^⟩]+)⟩$/) ?? []
    if (/[\p{L}\p{N}]/u.test(part)) await speakPart(foreign?.replace(/\([^)]+\)/g, '') ?? part, foreign ? tongue : language)
  }
}

function speakPart(text, tongue) {
  const run = player.run
  return new Promise((done, failed) => {
    if (!('speechSynthesis' in window)) return failed()
    let current = null, at = 0
    const end = (settle) => { if (sayRest === rest) sayRest = null; settle() }
    let tries = 0
    const start = () => {
      let started = false
      const line = current = new SpeechSynthesisUtterance(text.slice(at)), from = at
      const voices = spoken(tongue)
      line.voice = voices.find((v) => v.voiceURI === voice.value) ?? bestVoice(voices)
      line.lang = line.voice?.lang ?? { en: 'en-GB', ja: 'ja-JP', fr: 'fr-FR' }[tongue] ?? tongue
      line.rate = Number(speed.value)
      line.volume = Math.min(1, loudness()) // A browser's own voice goes no louder than this.
      line.onstart = () => { started = true }
      line.onboundary = (event) => { started = true; if (current === line && event.name !== 'sentence') at = from + event.charIndex }
      line.onend = () => { if (current === line) end(done) }
      line.onerror = (event) => { if (current === line) end(['canceled', 'interrupted'].includes(event.error) ? done : failed) }
      speechSynthesis.resume() // Chrome can be left on pause.
      speechSynthesis.speak(line)
      // A browser may swallow a line, or have no voice and say nothing about it: once more, and then it is told.
      setTimeout(() => {
        if (current !== line || started || run !== player.run || speechSynthesis.speaking && spoken(tongue).length) return
        if (tries++) end(failed)
        else rest()
      }, 3000)
    }
    const rest = () => {
      if (run !== player.run) return
      current = null
      speechSynthesis.cancel()
      setTimeout(() => { if (run === player.run) start(); else end(done) }, 40) // Right after a cancel, some browsers drop a new line.
    }
    sayRest = rest
    // Right after a cancel some browsers drop a new line. Without one it has to be now: phones want the press itself.
    if (performance.now() - cancelledAt < 100) setTimeout(() => { if (run === player.run) start(); else end(done) }, 60)
    else start()
  })
}

async function finished() {
  const list = await lessons()
  const done = new Set(store.get('done', []))
  store.set('done', [...done.add(player.lesson)])
  active()
  const here = list.findIndex((l) => l.path === player.lesson)
  if (then.value === 'lesson') return again(0)
  if (then.value === 'part') return again(partOf(player.index).from)
  const pool = then.value === 'course' ? list.filter((l) => l.course === list[here].course) : list
  if (then.value === 'stop' || here < 0) { halt(); player.index = 0; mark(0, false); say(t('finished')); return paint() }
  // A lesson that does not load is passed, so listening never stops on one broken page.
  for (let step = 1, at = pool.findIndex((l) => l.path === player.lesson); step <= pool.length; step++) {
    const next = pool[(at + step) % pool.length]
    if (await go(new URL(next.path, site), { listen: true })) return
  }
  halt(); say(t('offline')); paint()
}

const actions = {
  toggle: () => player.playing ? pause() : play(),
  restart: () => { scrollTo(0, 0); again(0) },
  stop,
  back: () => play(Math.max(0, player.index - 1)),
  forward: () => endsPart(player.index) ? again(partOf(player.index).from) : player.index + 1 < player.chunks.length ? play(player.index + 1) : finished(),
}
bar.addEventListener('click', (event) => actions[event.target.closest('[data-do]')?.dataset.do]?.())
// While the thumb is held, the voice reads on and leaves it alone.
seek.addEventListener('input', () => { dragging = true })
seek.addEventListener('change', () => { dragging = false; if (player.playing) play(Number(seek.value)); else mark(Number(seek.value), false) })
const onVolume = () => { if (loudness() > 1) tooLoud = false; store.set('volume', loudness()); setVolume(true); if (heard !== Math.min(1, loudness())) { heard = Math.min(1, loudness()); sayAgain() } }
volume.addEventListener('input', onVolume)
volume.addEventListener('change', onVolume)
let heard = Math.min(1, loudness())
if ('mediaSession' in navigator) {
  for (const [name, run] of [['play', () => play()], ['pause', pause], ['previoustrack', actions.back], ['nexttrack', actions.forward], ['stop', stop], ['seekto', ({ seekTime }) => play(Math.max(0, player.chunks.filter((_, i) => cue(i) <= seekTime).length - 1))]]) {
    try { navigator.mediaSession.setActionHandler(name, run) } catch { /* not every browser knows every action */ }
  }
}

/* ---------- answer first ---------- */

function reveal(upTo) {
  for (const answer of $$('.answer.hidden-answer')) {
    const first = Number($('.say', answer)?.dataset.i)
    if (first <= upTo) answer.classList.remove('hidden-answer')
  }
}

function answerFirst(on) {
  store.set('answerFirst', on)
  $('#answer-first')?.setAttribute('aria-pressed', String(on))
  $$('.answer').forEach((answer) => {
    answer.classList.toggle('hidden-answer', on)
    $('.show-answer', answer)?.remove()
    if (on) answer.prepend(el('button', { type: 'button', className: 'show-answer', textContent: t('showAnswer') }))
  })
}

/* ---------- quiz ---------- */

// A small game: every right answer scores, and one after another scores more. The best round is kept, for the stars in the menus.
const BASE = 10, EXTRA = 5
const starsFor = (right, all) => right === all ? 3 : right * 3 >= all * 2 ? 2 : right ? 1 : 0
const starRow = (n) => { const row = el('span', { className: 'stars', textContent: '★'.repeat(n) + '☆'.repeat(3 - n) }); row.setAttribute('role', 'img'); row.setAttribute('aria-label', t('starsGot', { n })); return row }

function startQuiz(box, items, onlyMissed = false) {
  const path = player.lesson
  const missed = () => new Set(store.get('missed', {})[path] ?? [])
  const remember = (n, wrong) => {
    const all = store.get('missed', {}), mine = new Set(all[path] ?? [])
    if (wrong) mine.add(n)
    else mine.delete(n)
    all[path] = [...mine]
    store.set('missed', all)
  }
  const order = items.map((item, n) => ({ ...item, n })).filter(({ n }) => !onlyMissed || missed().has(n))
  const marks = []
  let at = 0, points = 0, row = 0
  const head = () => {
    const pips = el('span', { className: 'pips' }, ...order.map((_, i) => el('i', { className: marks[i] === undefined ? i === at ? 'now' : '' : marks[i] ? 'on' : 'off' })))
    pips.setAttribute('aria-hidden', 'true')
    return el('p', { className: 'quiz-head' }, el('span', { textContent: t('question', { n: Math.min(at + 1, order.length), all: order.length }) }), pips, el('span', { className: 'quiz-points' }, row > 1 ? el('b', { className: 'combo', textContent: t('combo', { n: row }) }) : '', el('strong', { textContent: t('points', { n: points }) })))
  }
  const finish = () => {
    const right = marks.filter(Boolean).length, stars = starsFor(right, order.length), again = missed().size, all = store.get('quiz', {}), old = all[path]
    const record = !onlyMissed && (!old || points > old.p)
    if (!onlyMissed) store.set('quiz', { ...all, [path]: { s: Math.max(stars, old?.s ?? 0), p: Math.max(points, old?.p ?? 0) } })
    const buttons = el('p', { className: 'actions' })
    const onwards = $('.turn [rel=next]')
    if (again) buttons.append(el('button', { type: 'button', className: 'primary', textContent: t('repeatMissed', { n: again }), onclick: () => startQuiz(box, items, true) }))
    if (onwards) buttons.append(el('a', { className: again ? 'second' : 'primary', href: onwards.href, textContent: t('nextLesson') }))
    buttons.append(el('button', { type: 'button', textContent: t('startAgain'), onclick: () => startQuiz(box, items) }))
    // The quiz game is a page of the site around the lessons, not of the lessons themselves.
    if ($('.site-head [data-climb]')) buttons.append(el('a', { href: `/games/quiz-climb?course=${path.split('/')[0]}${language === 'nl' ? '&lang=nl' : ''}`, textContent: t('climb') }))
    const result = onlyMissed ? [] : [el('p', { className: 'quiz-stars' }, starRow(stars)), el('p', { className: 'quiz-total', textContent: t('points', { n: points }) }), el('p', { className: 'quiz-best', textContent: record ? t('newBest') : t('best', { n: old.p }) })]
    box.style.minHeight = `${box.offsetHeight}px` // The end is shorter than a question, and what follows stays where it is.
    replace(box, el('div', { className: 'quiz-end' }, ...result, el('p', { className: 'score', tabIndex: -1, textContent: t('score', { right, all: order.length }) }), buttons))
    paintStars()
    $('.score', box).focus({ preventScroll: true })
  }
  const show = () => {
    if (at === order.length) return finish()
    const item = order[at]
    const question = el('p', { className: 'quiz-question', tabIndex: -1, innerHTML: item.question })
    const list = el('div', { className: 'options' })
    const options = item.options.map((html, n) => ({ html, good: n === 0 })).sort(() => Math.random() - 0.5)
    const result = el('div', { className: 'result' })
    result.setAttribute('role', 'status')
    const next = el('button', { type: 'button', className: 'primary quiz-next', disabled: true, textContent: t(at + 1 === order.length ? 'seeScore' : 'nextQuestion'), onclick: () => { at++; show() } })
    for (const option of options) {
      list.append(el('button', { type: 'button', innerHTML: option.html, onclick: (event) => {
        const buttons = $$('button', list)
        buttons.forEach((button, n) => { button.disabled = true; if (options[n].good) button.classList.add('good') })
        if (!option.good) event.currentTarget.classList.add('bad')
        marks[at] = option.good
        row = option.good ? row + 1 : 0
        const won = option.good ? BASE + EXTRA * (row - 1) : 0
        points += won
        remember(item.n, !option.good)
        $('.quiz-head', box).replaceWith(head())
        replace(result, el('p', { innerHTML: `<strong>${t(option.good ? 'right' : 'wrong')}</strong> ${won ? `<b class="won">+${won}</b> ` : ''}${item.why}` }))
        next.disabled = false
        next.focus({ preventScroll: true })
      } }))
    }
    const help = el('small', { className: 'quiz-keys', textContent: t('keysHelp', { n: options.length }) })
    replace(box, head(), question, list, el('div', { className: 'quiz-foot' }, result, next), help)
    if (at > 0 || onlyMissed) question.focus({ preventScroll: true })
  }
  show()
}
// The number keys answer while the quiz is in view.
addEventListener('keydown', (event) => {
  if (!/^[1-9]$/.test(event.key) || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea, select, [role=listbox], dialog')) return
  const list = $('#quiz .options'), box = list?.getBoundingClientRect()
  if (!box || box.bottom < 0 || box.top > innerHeight) return
  const button = $$('button', list)[Number(event.key) - 1]
  if (button && !button.disabled) { event.preventDefault(); button.click() }
})

/* ---------- lesson menus ---------- */

// What is finished, and how many stars its quiz gave, in every list of lessons on the page.
function paintStars() {
  const done = new Set(store.get('done', [])), quiz = store.get('quiz', {})
  for (const link of $$('#main [data-path]')) {
    const { path } = link.dataset, stars = quiz[path]?.s ?? 0
    link.classList.toggle('done', done.has(path))
    $('.stars', link)?.remove()
    if (stars) $('small', link).prepend(starRow(stars), ' ')
  }
}
// One menu at a time, and it closes like every other menu. It opens upwards when there is no room below.
const drops = () => $$('details.drop[open]')
document.addEventListener('toggle', (event) => {
  const drop = event.target
  if (!drop.matches?.('details.drop') || !drop.open) return
  for (const other of drops()) if (other !== drop) other.open = false
  const box = $('summary', drop).getBoundingClientRect(), floor = innerHeight - (bar.hidden ? 0 : bar.offsetHeight)
  const below = floor - box.bottom, above = box.top
  const up = below < 260 && above > below
  drop.classList.toggle('up', up)
  $('ol', drop).style.maxHeight = `${Math.max(180, Math.min(420, (up ? above : below) - 16))}px`
  $('[aria-current]', drop)?.scrollIntoView({ block: 'nearest' })
}, true)
document.addEventListener('click', (event) => {
  for (const drop of drops()) if (!drop.contains(event.target) || event.target.closest('a')) drop.open = false
})
addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  const [drop] = drops()
  if (!drop) return
  event.stopImmediatePropagation()
  drop.open = false
  $('summary', drop).focus()
}, true)

/* ---------- pages ---------- */

function setup() {
  const main = $('#main')
  player.lesson = main.dataset.lesson ?? ''
  player.chunks = $$('.say', main)
  listVoices()
  player.waiting = false
  for (const heading of $$('.lesson h2', main)) {
    if (!$('.say', heading)) continue
    const only = el('button', { type: 'button', className: 'only-part', textContent: t('onlyPart'), title: t('partHelp') })
    only.setAttribute('aria-label', t('onlyThis', { name: heading.textContent }))
    heading.append(only)
  }
  const place = store.get('place', null)
  player.index = savedIndex(place)
  bar.hidden = !player.lesson
  document.body.classList.toggle('has-player', Boolean(player.lesson))
  if (player.lesson) {
    seek.max = String(player.chunks.length - 1)
    seek.value = String(player.index)
    $('.now strong', bar).textContent = $('h1').textContent
    say(player.index ? t('ready') : t(matchMedia('(pointer: coarse)').matches ? 'doubleTap' : 'doubleClick'))
    answerFirst(store.get('answerFirst', false))
    if (player.index) mark(player.index, false)
    const quiz = $('#quiz-data')
    if (quiz) startQuiz($('#quiz'), JSON.parse(quiz.textContent))
  } else {
    const done = new Set(store.get('done', []))
    for (const count of $$('.course .count', main)) {
      const links = $$('[data-path]', count.closest('.course')), finished = links.filter((link) => done.has(link.dataset.path)).length
      if (finished) count.textContent = ` · ${t('progress', { n: finished, all: links.length })}`
    }
    if ($('#streak', main) && streak() > 1) $('#streak', main).textContent = t('days', { n: streak() })
    const again = $('#continue', main)
    if (again && place) {
      again.hidden = false
      lessons().then((list) => {
        const lesson = list.find((l) => l.path === place.path)
        if (!lesson) { again.hidden = true; return }
        again.href = new URL(lesson.path, site).href
        again.textContent = t('continue', { title: lesson.title })
      }).catch(() => { again.hidden = true })
    }
  }
  paintStars()
  // These are off in the HTML: a click before the script is there would do nothing.
  for (const button of $$('button[data-play], #answer-first, [data-share], [data-copy], .hear, #practise', main)) button.disabled = false
  if ($('.talk', main)) voicePage().then((page) => { if (main.isConnected) page.start() })
  if ($('[data-card]', main)) practicePage().then((page) => { if (main.isConnected) page.start(main, { $, $$, el, t, store, active }) })
  paint()
}

const practicePage = () => import(new URL('practice.js', top).href)
const voicePage = () => import(new URL('voice/page.js', top).href)

async function go(url, { listen = false, push = true } = {}) {
  let next
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(String(response.status))
    next = new DOMParser().parseFromString(await response.text(), 'text/html')
  } catch {
    if (!listen) location.href = url
    return false
  }
  halt()
  closePickers()
  if ($('.talk')) voicePage().then((page) => page.stop())
  if ($('[data-card]')) practicePage().then((page) => page.stop())
  if (push) history.pushState({}, '', url)
  document.title = next.title
  $('#language-links').replaceWith(document.adoptNode($('#language-links', next)))
  $('#main').replaceWith(document.adoptNode($('#main', next)))
  setup()
  if (listen) { player.index = 0; scrollTo(0, 0); play(0) }
  else {
    const target = url.hash && document.getElementById(url.hash.slice(1))
    if (target) target.scrollIntoView()
    else scrollTo(0, 0)
    $('#main').focus({ preventScroll: true })
  }
  return true
}

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-restart]')) {
    scrollTo(0, 0)
    return again(0)
  }
  if (event.target.closest('[data-play]')) {
    const link = event.target.closest('a[data-play]')
    if (!link) return actions.toggle()
    event.preventDefault()
    if (link.dataset.then) setThen(link.dataset.then)
    return void go(new URL(link.href), { listen: !link.matches('#continue') }).then((ok) => { if (ok && link.matches('#continue')) play() })
  }
  const share = event.target.closest('[data-share]')
  if (share) return void shareThis(share)
  const copy = event.target.closest('[data-copy]')
  if (copy) return void copyText(copy, copy.previousElementSibling.value)
  const only = event.target.closest('.only-part')
  if (only) {
    if (only.getAttribute('aria-pressed') === 'true') return setThen('all')
    setThen('part')
    return play(Number($('.say', only.parentElement).dataset.i))
  }
  if (event.target.closest('#answer-first')) return answerFirst(!store.get('answerFirst', false))
  const shown = event.target.closest('.show-answer')
  if (shown) return shown.parentElement.classList.remove('hidden-answer')
  const link = event.target.closest('a[href]')
  if (link?.hreflang) { if (link.closest('#language-links')) store.set('language', link.hreflang); return } // Another language is another set of texts: load it whole.
  if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || link.target) return
  const url = new URL(link.href)
  if (url.origin !== site.origin || !url.pathname.startsWith(site.pathname) || (url.pathname === location.pathname && url.hash)) return
  event.preventDefault()
  finder.close()
  go(url)
})
// Twice on a line plays from there, also beside the words: the sentence that is nearest counts.
function playLine(target, x, y) {
  const lesson = target.closest?.('.lesson')
  if (!lesson || target.closest('a, button, input, figure, .quiz, .more, .try, .actions, .turn, .crumb')) return false
  let chunk = target.closest('.say')
  if (!chunk) {
    let nearest = 48
    for (const line of player.chunks) for (const box of line.getClientRects()) {
      const down = Math.max(box.top - y, 0, y - box.bottom), aside = Math.max(box.left - x, 0, x - box.right)
      if (down < 48 && down * 20 + aside < nearest * 20) { nearest = down + aside / 20; chunk = line }
    }
  }
  if (!chunk) return false
  getSelection()?.removeAllRanges()
  lookedAt = -8000
  play(Number(chunk.dataset.i))
  return true
}
document.addEventListener('dblclick', (event) => { playLine(event.target, event.clientX, event.clientY) })
// Phones: not every one reports a double tap, and some zoom in on it. So the two taps are counted here.
let touch = null, tap = null
document.addEventListener('touchstart', (event) => { const { clientX: x, clientY: y } = event.changedTouches[0]; touch = event.touches.length === 1 ? { x, y } : null }, { passive: true })
document.addEventListener('touchend', (event) => {
  const { clientX: x, clientY: y } = event.changedTouches[0], now = event.timeStamp
  if (!touch || event.touches.length || Math.hypot(x - touch.x, y - touch.y) > 12) { tap = null; return }
  if (tap && now - tap.at < 450 && Math.hypot(x - tap.x, y - tap.y) < 32) { tap = null; if (playLine(event.target, x, y)) event.preventDefault() }
  else tap = { x, y, at: now }
}, { passive: false })

// The address without what a link may have added to it.
async function shareThis(button) {
  const url = location.origin + location.pathname
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { return await navigator.share({ title: document.title, url }) } catch (error) { if (error.name === 'AbortError') return }
  }
  return copyText(button, url)
}
async function copyText(button, text) {
  try { await navigator.clipboard.writeText(text) } catch {
    const field = el('textarea', { value: text })
    document.body.append(field)
    field.select()
    document.execCommand('copy')
    field.remove()
  }
  if (!button.dataset.name) button.dataset.name = button.textContent
  const name = button.dataset.name
  button.style.minWidth = `${button.offsetWidth}px`
  button.textContent = t('copied')
  setTimeout(() => { button.textContent = name }, 1600)
}
let shownPath = location.pathname
addEventListener('popstate', () => { if (location.pathname !== shownPath) go(new URL(location.href), { push: false }) })
new MutationObserver(() => { shownPath = location.pathname }).observe(document.body, { childList: true })

/* ---------- search ---------- */

const finder = el('dialog', { className: 'finder' })
finder.innerHTML = `<form method="dialog"><label for="query">${t('searchAll')}</label><div><input id="query" type="search" autocomplete="off"><button>${t('close')}</button></div></form><ul id="found"></ul>`
document.body.append(finder)
let index
const words = (text) => text.toLowerCase().match(/[\p{L}\p{N}#+]+/gu) ?? []

async function find() {
  const query = words($('#query').value), box = $('#found')
  if (!query.length) return replace(box)
  try { if (!index) index = await fetch(new URL('search.json', site)).then((r) => r.json()) }
  catch { return replace(box, el('li', { textContent: t('searchOffline') })) }
  const hits = index.map((section) => {
    const title = `${section.heading || section.lesson}`.toLowerCase(), text = section.text.toLowerCase()
    let score = 0
    for (const word of query) {
      const inTitle = title.includes(word), inText = text.includes(word)
      if (!inTitle && !inText) return null
      score += (inTitle ? 5 : 0) + (inText ? 1 : 0) + (new RegExp(`(^|[^a-z0-9])${word.replace(/\+/g, '\\+')}([^a-z0-9]|$)`).test(`${title} ${text}`) ? 3 : 0)
    }
    return { section, score }
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12)
  if (!hits.length) return replace(box, el('li', { textContent: t('nothing') }))
  replace(box, ...hits.map(({ section }) => {
    const at = Math.max(0, section.text.toLowerCase().indexOf(query[0]) - 40)
    return el('li', {}, el('a', { href: new URL(section.url, site).href }, el('strong', { textContent: section.heading || section.lesson }), el('small', { textContent: section.heading ? section.lesson : t('inLesson') }), el('span', { textContent: `${at ? '…' : ''}${section.text.slice(at, at + 130).trim()}…` })))
  }))
}
$('#query').addEventListener('input', find)
$('#open-search').addEventListener('click', () => { finder.showModal(); $('#query').select() })

/* ---------- theme and keys ---------- */

// A site around these pages may bring a switch of its own.
const theme = $('#theme')
if (theme) {
  const dark = () => (document.documentElement.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'
  const nameTheme = () => { theme.textContent = t(dark() ? 'light' : 'dark') }
  theme.addEventListener('click', () => {
    document.documentElement.dataset.theme = dark() ? 'light' : 'dark'
    try { localStorage.setItem('sbe:theme', document.documentElement.dataset.theme) } catch { /* not remembered */ }
    nameTheme()
  })
  nameTheme()
}

addEventListener('keydown', (event) => {
  if (event.defaultPrevented) return
  if (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); return $('#open-search').click() }
  if (event.ctrlKey || event.metaKey || event.altKey || $('dialog[open]') || event.target.closest('input, select, textarea, button, a, pre')) return
  if (!player.lesson) return
  const key = { ' ': 'toggle', ArrowLeft: 'back', ArrowRight: 'forward', Escape: player.playing ? 'stop' : undefined }[event.key]
  if (key) { event.preventDefault(); actions[key]() }
})

// English is the default. Whoever chose another language before gets it again on the first page.
const chosen = $(`#language-links [hreflang="${store.get('language', 'en')}"]`)
if (chosen && !player.lesson && language === 'en' && !document.referrer.startsWith(site.href)) location.replace(chosen.href)

setup()
if (local) fetch(new URL('api/voice', top)).then((r) => r.ok ? r.json() : null).then((state) => { player.liveVoice = state?.ready; listVoices() }).catch(() => {})
if ('serviceWorker' in navigator && !local) navigator.serviceWorker.register(new URL('sw.js', top)).catch(() => {})
