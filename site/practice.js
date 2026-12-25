// The phrase list of a language course, and the exam questions of another one: tap to hear, and practise with cards that come back when you are about to forget them.
const replace = (node, ...kids) => { node.textContent = ''; node.append(...kids) }
const DAY = 86_400_000
const WAIT = [0, 1, 3, 7, 21, 60] // days until a card comes back, by how often you knew it in a row
const ROUND = 10

let page = null

export function start(main, tools) {
  stop()
  const { $, $$, el, t, store, active } = tools
  const audio = new Audio()
  audio.preload = 'none'
  const items = $$('[data-card]', main).map((li) => ({
    li, id: li.dataset.card, foreign: $('.foreign', li).innerHTML, meaning: $('.meaning', li).innerHTML,
    url: li.dataset.audio && new URL(li.dataset.audio, location.href).href, times: li.dataset.times?.split(' ').map(Number),
  }))
  const asking = $('.phrasebook', main)?.dataset.kind === 'questions'
  const course = $('.phrasebook', main)?.dataset.courseId, box = $('#practice', main), before = [...box?.childNodes ?? []]
  let until = 0, watch = 0

  // A piece of the recording of the lesson: slowly the first time, as people say it the second time.
  function hear(item, slow) {
    if (!item.times) return
    const [from, to] = slow ? item.times : item.times.slice(2)
    const run = ++watch
    for (const { li } of items) li.classList.toggle('now-said', li === item.li)
    until = to
    const go = () => {
      if (run !== watch) return
      audio.currentTime = from
      audio.playbackRate = 1
      audio.volume = Math.min(1, store.get('volume', 1))
      audio.play().then(tick, () => { if (run === watch) quiet() })
    }
    // timeupdate comes only four times a second, too late to stop between two phrases.
    const tick = () => {
      if (run !== watch) return
      if (audio.currentTime >= until || audio.ended) return quiet()
      setTimeout(tick, 40)
    }
    if (audio.src !== item.url) { audio.src = item.url; audio.addEventListener('loadedmetadata', go, { once: true }); audio.load() }
    else if (audio.readyState >= 1) go()
    else audio.addEventListener('loadedmetadata', go, { once: true })
  }
  function quiet() {
    watch++
    audio.pause()
    for (const { li } of items) li.classList.remove('now-said')
  }

  let last = null
  const onList = (event) => {
    const li = event.target.closest('[data-card]')
    if (!li) return
    const item = items.find((i) => i.li === li)
    const slow = last !== item
    last = slow ? item : null
    hear(item, slow)
  }
  main.addEventListener('click', onList)
  $('#practise', main)?.addEventListener('click', () => round())

  /* ---------- cards ---------- */

  const all = () => store.get('cards', {})
  const mine = () => all()[course] ?? {}
  const keep = (id, card) => { const cards = all(); cards[course] = { ...cards[course], [id]: card }; store.set('cards', cards) }
  const known = () => items.filter(({ id }) => (mine()[id]?.[0] ?? 0) >= 2).length
  const deal = (anyway) => {
    const cards = mine(), now = Date.now()
    const due = items.filter(({ id }) => cards[id]?.[1] <= now).sort((a, b) => cards[a.id][1] - cards[b.id][1])
    // The first lesson is about sounds. Its cards are better at the end than at the start.
    const sounds = $('.phrases', main), fresh = items.filter(({ id }) => !cards[id]).sort((a, b) => asking ? 0 : sounds.contains(a.li) - sounds.contains(b.li))
    const rest = anyway ? items.filter(({ id }) => cards[id]?.[1] > now).sort((a, b) => cards[a.id][1] - cards[b.id][1]) : []
    return [...due, ...fresh, ...rest].slice(0, ROUND)
  }
  const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, className, onclick })
  const status = () => el('p', { className: 'crumb', textContent: t(asking ? 'knownQuestions' : 'knownSoFar', { n: known(), all: items.length }) })
  const leave = () => { quiet(); replace(box, ...before); $('#practise', box).focus({ preventScroll: true }) }

  function round(anyway = false) {
    const queue = deal(anyway), total = queue.length, failed = new Set()
    if (!total) {
      const next = Math.min(...Object.values(mine()).map(([, due]) => due)), days = Math.max(1, Math.ceil((next - Date.now()) / DAY))
      const when = new Intl.RelativeTimeFormat(document.documentElement.lang, { numeric: 'auto' }).format(days, 'day')
      replace(box, status(), el('p', { textContent: t(asking ? 'noQuestionDue' : 'nothingDue', { when }) }), el('p', { className: 'actions' }, button(t('anyway'), () => round(true)), button(t('stopPractice'), leave)))
      return
    }
    const show = () => {
      const item = queue[0]
      if (!item) {
        quiet(); active()
        const again = button(t('nextRound'), () => round(anyway), 'primary')
        replace(box, status(), el('p', { className: 'score', textContent: t('practiceDone', { right: total - failed.size, all: total }) }), el('p', { className: 'actions' }, again, button(t('stopPractice'), leave)))
        return again.focus({ preventScroll: true })
      }
      const listening = !asking && store.get('practiceMode', 'speak') === 'listen' && Boolean(item.times)
      const front = el('p', { className: 'front', innerHTML: listening ? '' : item.meaning })
      const back = el('p', { className: 'back', lang: '' })
      const again = el('button', { type: 'button', className: 'hear', hidden: !listening, onclick: () => hear(item, !asking) })
      again.setAttribute('aria-label', t('hearAgain'))
      const actions = el('p', { className: 'actions' })
      const check = button(t('check'), () => {
        front.innerHTML = item.meaning
        back.innerHTML = item.foreign
        again.hidden = !item.times
        hear(item, false)
        const judge = (right) => () => {
          queue.shift()
          const level = mine()[item.id]?.[0] ?? 0
          // A card that was missed in this round has to be known once more, but it does not climb.
          if (!right) { failed.add(item.id); queue.push(item); keep(item.id, [0, Date.now()]) }
          else { const next = failed.has(item.id) ? 1 : Math.min(level + 1, WAIT.length - 1); keep(item.id, [next, Date.now() + WAIT[next] * DAY - DAY / 4]) }
          show()
        }
        const yes = button(t('knewIt'), judge(true), 'primary')
        replace(actions, button(t('missedIt'), judge(false)), yes)
        yes.focus({ preventScroll: true })
      }, 'primary')
      actions.append(check)
      const modes = el('p', { className: 'actions modes' }, ...(asking ? [] : ['speak', 'listen']).map((mode) => {
        const choice = button(t(`${mode}Mode`), () => { store.set('practiceMode', mode); show() })
        choice.setAttribute('aria-pressed', String((store.get('practiceMode', 'speak')) === mode))
        return choice
      }), button(t('stopPractice'), leave))
      replace(box, el('p', { className: 'crumb', textContent: t('cardsLeft', { n: queue.length }) }), el('p', { className: 'ask', textContent: t(listening ? 'whatMeans' : asking ? 'answerOut' : 'sayIt') }), el('div', { className: 'card' }, el('div', {}, front, back), again), actions, modes)
      check.focus({ preventScroll: true })
      if (listening) hear(item, false)
      else quiet()
    }
    show()
  }

  page = { stop() { quiet(); audio.removeAttribute('src'); main.removeEventListener('click', onList) } }
}

export function stop() { page?.stop(); page = null }
