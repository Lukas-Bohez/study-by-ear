import { Player, toWav, Voice, VOICES } from './voice.js'
import { LOUDEST } from './louder.js'
import { stretched } from './stretch.js'

const $ = (id) => document.getElementById(id)
const replace = (node, ...kids) => { node.textContent = ''; node.append(...kids) }
const MB = (bytes) => (bytes / 1e6).toFixed(0)
const SPEEDS = [0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2]
// The same places as the lessons use: a speed and a volume chosen there count here too.
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(`sbe:${key}`)) ?? fallback } catch { return fallback } },
  set(key, value) { try { localStorage.setItem(`sbe:${key}`, JSON.stringify(value)) } catch { /* private mode: nothing is remembered */ } },
}
let voice, speech, address, replay

export function start() {
  const text = $('talk-text'), who = $('talk-voice'), pace = $('talk-speed'), loud = $('talk-volume'), again = $('talk-again')
  const button = $('talk-go'), status = $('talk-status'), result = $('talk-result'), bar = $('talk-progress')
  let made
  replace(who, ...VOICES.map((v) => new Option(v.name, v.id)))
  who.value = store.get('talkVoice', VOICES[0].id)
  if (!who.value) who.value = VOICES[0].id
  replace(pace, ...SPEEDS.map((v) => new Option(`${v}×`, v)))
  pace.value = String(store.get('speed', 1))
  if (!pace.value) pace.value = '1'
  loud.max = LOUDEST * 100
  loud.value = String(Math.round(store.get('volume', 1) * 100))
  const tell = () => { $('talk-percent').textContent = `${loud.value}%`; loud.setAttribute('aria-valuetext', `${loud.value}%`) }
  tell()
  const speed = () => Number(pace.value), volume = () => Number(loud.value) / 100

  const count = () => { $('talk-count').textContent = `${text.value.length} of ${text.maxLength}` }
  text.addEventListener('input', count)
  count()

  const idle = (message) => { speech = null; button.textContent = 'Read aloud'; bar.hidden = true; status.textContent = message }

  async function read() {
    if (!text.value.trim()) { status.textContent = 'Type something first'; return text.focus() }
    replay?.stop()
    if (!voice) voice = new Voice()
    voice.onProgress = ({ loaded, total }) => {
      bar.hidden = false
      bar.max = total
      bar.value = loaded
      status.textContent = `Downloading the voice, ${MB(loaded)} of ${MB(total)} MB`
    }
    button.textContent = 'Stop'
    status.textContent = 'Getting ready'
    const name = who.selectedOptions[0].textContent
    const mine = speech = voice.speak(text.value, { voice: who.value, speed: speed(), volume: volume(), onStart: () => { bar.hidden = true; status.textContent = `${name} is reading` } })
    try {
      const sound = await mine.finished
      if (speech !== mine) return
      if (!sound) return idle('Stopped')
      made = sound
      result.hidden = false
      idle(`Done, ${made.seconds.toFixed(1)} seconds of speech`)
    } catch (error) {
      if (speech === mine) idle(`That did not work: ${error.message}`)
    }
  }
  button.addEventListener('click', () => speech ? speech.stop() : read())

  // All three are heard at once. Another voice has to say it again, so that one starts over.
  pace.addEventListener('change', () => { store.set('speed', speed()); for (const p of [speech, replay]) if (p) p.speed = speed() })
  loud.addEventListener('input', () => { tell(); store.set('volume', volume()); for (const p of [speech, replay]) if (p) p.volume = volume() })
  who.addEventListener('change', () => { store.set('talkVoice', who.value); if (speech) read() })

  again.addEventListener('click', async () => {
    if (replay) return replay.stop()
    if (speech || !made) return
    const mine = replay = new Player(made.sampleRate, { speed: speed(), volume: volume() })
    again.textContent = 'Stop'
    mine.push(made.samples)
    mine.end()
    await mine.finished
    if (replay === mine) replay = null
    again.textContent = 'Hear it again'
  })
  $('talk-save').addEventListener('click', (event) => {
    if (!made) return event.preventDefault()
    if (address) URL.revokeObjectURL(address)
    address = URL.createObjectURL(toWav(stretched(made.samples, made.sampleRate, speed()), made.sampleRate))
    event.currentTarget.href = address
  })
  button.disabled = false // Off in the HTML: a click before this point would do nothing.
}

export const stop = () => { speech?.stop(); replay?.stop() }
