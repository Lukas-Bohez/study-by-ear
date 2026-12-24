// The small part of Markdown the lessons use, split into chunks that can be spoken and highlighted.
import { speakCode, speakTerms } from './speech.mjs'
import { speakCodeNl, speakLabelNl, speakTermsNl } from './speech-nl.mjs'

const VOICES = { en: { code: speakCode, terms: speakTerms, label: (text) => text }, nl: { code: speakCodeNl, terms: speakTermsNl, label: speakLabelNl } }

export const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const plain = (text) => text.replace(/`([^`]+)`(?:\{[^}]+\})?/g, '$1').replace(/\{([^{}|]+)\|([^{}|]+)(?:\|[^{}|]+)?\}/g, (_, text, romaji) => TONGUES.has(romaji) ? text : `${written(text)} (${romaji})`).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*+/g, '')
export const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Languages with the same letters as ours need no second line, only their name: {Bonjour|fr}
export const TONGUES = new Set(['fr'])

// `code`{how to say it} | `code` | [text](url) | **bold** | *italic* | {日本(にほん)|nihon} | {は|wa|わ} | {Bonjour|fr}
const INLINE = /`([^`]+)`(?:\{([^}]+)\})?|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|\{([^{}|]+)\|([^{}|]+)(?:\|([^{}|]+))?\}/g

// Japanese is written with its reading behind the kanji. The page shows that above them.
const READING = /([\p{Script=Han}々]+)\(([\p{Script=Hiragana}ー]+)\)/gu
export const written = (japanese) => japanese.replace(READING, '$1')
export const reading = (japanese) => japanese.replace(READING, '$2')
// In spoken text ⟨水⟩ is for the Japanese voice and ⟨fr:de l’eau⟩ for the French one. The rest is for the voice of the lesson.
export const tongues = (say) => say.split(/(⟨[^⟩]+⟩)/).filter(Boolean).map((part) => {
  const [, tongue = 'ja', text] = part.match(/^⟨(?:(\w\w):)?([^⟩]+)⟩$/) ?? []
  return text ? { tongue, text } : { text: part }
})
// French puts a narrow space before these signs, and its apostrophe is round. In the lessons we write them simply.
const spaced = (french) => french.replace(/ ?([?!:;])/g, '\u202f$1').replace(/'/g, '’')

function walk(text, plain, token) {
  let out = '', last = 0
  for (const match of text.matchAll(INLINE)) {
    out += plain(text.slice(last, match.index)) + token(match)
    last = match.index + match[0].length
  }
  return out + plain(text.slice(last))
}

export function inlineHtml(text) {
  return walk(text, escapeHtml, ([, code, , label, url, bold, italic, japanese, romaji]) => {
    if (TONGUES.has(romaji)) return `<span class="fl" lang="${romaji}">${escapeHtml(spaced(japanese))}</span>`
    if (japanese) return `<span class="ja" lang="ja">${escapeHtml(japanese).replace(READING, '<ruby>$1<rp>(</rp><rt>$2</rt><rp>)</rp></ruby>')}</span> <span class="romaji" lang="ja-Latn">${escapeHtml(romaji)}</span>`
    if (code) return `<code>${escapeHtml(code)}</code>`
    if (label) return `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`
    return bold ? `<strong>${inlineHtml(bold)}</strong>` : `<em>${inlineHtml(italic)}</em>`
  })
}

export function spoken(text, language = 'en') {
  const { code: sayCode, terms, label: sayLabel } = VOICES[language]
  const raw = walk(text, terms, ([, code, say, label, , bold, italic, foreign, romaji, aloud]) =>
    foreign ? `⟨${TONGUES.has(romaji) ? `${romaji}:` : ''}${aloud ?? foreign}⟩` : code ? say ? sayLabel(say) : terms(sayCode(code)) : spoken(label ?? bold ?? italic, language))
  return raw.replace(/\s+/g, ' ').replace(/ ([.,:;?!])/g, '$1').trim()
}

const SHORT = 28
const LONG = 210

// Sentences are joined up to a comfortable length, so the voice keeps its rhythm and "No." never stands alone.
export function chunks(text) {
  const sentences = []
  let start = 0, code = false, depth = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '`') code = !code
    else if (code) continue
    else if (c === '[' || c === '(' || c === '{') depth++
    else if (c === ']' || c === ')' || c === '}') depth--
    else if (/[.?!]/.test(c) && depth === 0 && /^[.?!]["”)*]* +["“`*(]*[A-Z0-9`]/.test(text.slice(i, i + 12)) && !/^[.?!]\*\*/.test(text.slice(i))) {
      const end = i + text.slice(i).search(/ /)
      sentences.push(text.slice(start, end))
      start = end + 1
      i = end
    }
  }
  sentences.push(text.slice(start))
  const joined = []
  for (const sentence of sentences) {
    const last = joined.at(-1)
    const room = last && last.length + sentence.length < LONG
    if (last && (last.length < SHORT || sentence.length < SHORT || (room && last.length + sentence.length < 130))) joined[joined.length - 1] = `${last} ${sentence}`
    else joined.push(sentence)
  }
  return joined
}

export function parseQuiz(source) {
  const quiz = []
  for (const line of source.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const text = line.slice(1).trim(), item = quiz.at(-1)
    if (line[0] === '?') quiz.push({ question: text, options: [], why: '' })
    else if (line[0] === '+') item.options.unshift(text)
    else if (line[0] === '-') item.options.push(text)
    else if (line[0] === '!') item.why = text
    else throw new Error(`Unknown quiz line: ${line}`)
  }
  return quiz
}

export function parseLesson(source) {
  const lesson = { title: '', search: '', summary: '', blocks: [], quiz: [] }
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim()) continue
    const fence = line.match(/^```(\w*)/)
    if (fence) {
      const body = []
      while (++i < lines.length && !lines[i].startsWith('```')) body.push(lines[i])
      if (fence[1] === 'quiz') lesson.quiz = parseQuiz(body.join('\n'))
      else lesson.blocks.push({ type: 'code', lang: fence[1], code: body.join('\n') })
    } else if (line.startsWith('# ')) lesson.title = line.slice(2).trim()
    else if (line.startsWith('% ')) lesson.search = line.slice(2).trim() // the title search engines and tabs show
    else if (line.startsWith('> ')) lesson.summary = line.slice(2).trim()
    else if (line.startsWith('## ')) lesson.blocks.push({ type: 'heading', text: line.slice(3).trim() })
    else if (line.startsWith('@ ')) {
      const items = []
      for (; lines[i]?.startsWith('@ '); i++) items.push(lines[i].slice(2).trim())
      i--
      lesson.blocks.push({ type: 'phrases', items })
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line), items = []
      for (; i < lines.length && /^(- |\d+\. )/.test(lines[i]); i++) items.push(lines[i].replace(/^(- |\d+\. )/, ''))
      i--
      lesson.blocks.push({ type: 'list', ordered, items })
    } else {
      let text = line.trim()
      while (lines[i + 1]?.trim() && !/^(#|>|```|- |@ |\d+\. )/.test(lines[i + 1])) text += ` ${lines[++i].trim()}`
      const question = text.match(/^\*\*Q\.\*\* (.+)$/)
      const asked = lesson.blocks.at(-1)?.type === 'question'
      lesson.blocks.push(question ? { type: 'question', text: question[1] } : { type: asked ? 'answer' : 'paragraph', text })
    }
  }
  return lesson
}

// Everything the voice says, in order. The build and the recorder share this list, so they cannot drift apart.
export function script(lesson, language = 'en') {
  const said = [{ kind: 'title', text: lesson.title }]
  if (lesson.summary) for (const text of chunks(lesson.summary)) said.push({ kind: 'paragraph', text })
  for (const block of lesson.blocks) {
    if (block.type === 'code') continue
    if (block.type === 'heading') said.push({ kind: 'heading', text: block.text })
    else if (block.type === 'phrases') block.items.forEach((text, n) => said.push({ kind: 'phrase', text, first: true, last: true, item: n }))
    else for (const [n, part] of (block.type === 'list' ? block.items : [block.text]).entries()) {
      const parts = chunks(part)
      parts.forEach((text, i) => said.push({ kind: block.type, text, first: i === 0, last: i === parts.length - 1, item: n }))
    }
  }
  return said.map((chunk) => {
    const say = spoken(chunk.text, language)
    // What it means, then the phrase twice: slowly, and as people say it. The recorder leaves room to repeat it.
    if (chunk.kind === 'phrase') return { ...chunk, say: say.replace(/^(⟨[^⟩]+⟩) (.+)$/, '$2 $1 $1') }
    return { ...chunk, say: /[.?!:]$/.test(say) ? say : `${say}.` }
  })
}
