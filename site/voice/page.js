import { Voice, VOICES } from './voice.js'

const $ = (id) => document.getElementById(id)
const MB = (bytes) => (bytes / 1e6).toFixed(0)
let voice, speech, address

export function start() {
  const text = $('talk-text'), who = $('talk-voice'), button = $('talk-go'), status = $('talk-status'), result = $('talk-result'), bar = $('talk-progress')
  who.replaceChildren(...VOICES.map((v) => new Option(v.name, v.id)))
  const count = () => { $('talk-count').textContent = `${text.value.length} of ${text.maxLength}` }
  text.addEventListener('input', count)
  count()

  const idle = (message) => { speech = null; button.textContent = 'Read aloud'; bar.hidden = true; status.textContent = message }

  button.addEventListener('click', async () => {
    if (speech) return speech.stop()
    if (!text.value.trim()) { status.textContent = 'Type something first'; return text.focus() }
    voice ??= new Voice()
    voice.onProgress = ({ loaded, total }) => {
      bar.hidden = false
      bar.max = total
      bar.value = loaded
      status.textContent = `Downloading the voice, ${MB(loaded)} of ${MB(total)} MB`
    }
    button.textContent = 'Stop'
    status.textContent = 'Getting ready'
    const mine = speech = voice.speak(text.value, { voice: who.value, onStart: () => { bar.hidden = true; status.textContent = 'Reading' } })
    try {
      const made = await mine.finished
      if (speech !== mine) return
      if (!made) return idle('Stopped')
      if (address) URL.revokeObjectURL(address)
      address = URL.createObjectURL(made.wav)
      $('talk-again').src = address
      $('talk-save').href = address
      result.hidden = false
      idle(`Done, ${made.seconds.toFixed(1)} seconds of speech`)
    } catch (error) {
      if (speech === mine) idle(`That did not work: ${error.message}`)
    }
  })
  button.disabled = false // Off in the HTML: a click before this point would do nothing.
}

export const stop = () => speech?.stop()
