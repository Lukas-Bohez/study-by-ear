import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { loadCourses } from '../scripts/lessons.mjs'
import { inlineHtml, parseLesson, plain, reading, script, spoken, tongues, written } from '../scripts/markdown.mjs'
import { romaji } from '../scripts/romaji.mjs'

test('Japanese shows its reading above the kanji and the sound beside it', () => {
  assert.equal(written('食(た)べます'), '食べます')
  assert.equal(reading('食(た)べます'), 'たべます')
  assert.equal(inlineHtml('{食(た)べます|tabemasu}'), '<span class="ja" lang="ja"><ruby>食<rp>(</rp><rt>た</rt><rp>)</rp></ruby>べます</span> <span class="romaji" lang="ja-Latn">tabemasu</span>')
  assert.equal(plain('Say {水(みず)|mizu} now.'), 'Say 水 (mizu) now.')
})

test('the Japanese voice gets the Japanese, the other voice the rest', () => {
  assert.equal(spoken('The word is {水(みず)|mizu}.'), 'The word is ⟨水(みず)⟩.')
  assert.equal(spoken('{は|wa|わ} comes next'), '⟨わ⟩ comes next')
})

test('a phrase is explained first and then said twice', () => {
  const lesson = parseLesson('# T\n> S.\n\n@ {水(みず)|mizu} Water.\n@ {はい|hai} Yes.\n')
  assert.deepEqual(lesson.blocks, [{ type: 'phrases', items: ['{水(みず)|mizu} Water.', '{はい|hai} Yes.'] }])
  assert.deepEqual(script(lesson).slice(2).map((c) => c.say), ['Water. ⟨水(みず)⟩ ⟨水(みず)⟩', 'Yes. ⟨はい⟩ ⟨はい⟩'])
})

test('kana become the Latin letters of the lessons', () => {
  for (const [kana, latin] of [['きって', 'kitte'], ['らーめん', 'rāmen'], ['おばあさん', 'obāsan'], ['とうきょう', 'tōkyō'], ['まっちゃ', 'matcha'], ['いいえ', 'iie'], ['しゃしん', 'shashin'], ['メニュー', 'menyū']]) assert.equal(romaji(kana), latin)
})

// Where one word ends on a vowel and the next begins with it, nothing gets longer. So both sides are compared written out.
const open = (latin) => latin.replace(/[āīūēō]/g, (c) => ({ ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ee', ō: 'oo' })[c]).replace(/ou/g, 'oo')

// One wrong letter teaches somebody a wrong word. は, へ and を are said as wa, e and o when they are small words.
test('the Latin letters in every Japanese lesson match the reading', () => {
  let seen = 0
  for (const language of ['en', 'nl']) for (const lesson of loadCourses(language).flatMap((c) => c.lessons)) {
    const text = JSON.stringify([lesson.blocks, lesson.quiz])
    for (const [, japanese, latin, aloud] of text.matchAll(/\{([^{}|"]*[\p{Script=Hiragana}\p{Script=Katakana}][^{}|"]*)\|([^{}|"]+)(?:\|([^{}|"]+))?\}/gu)) {
      seen++
      assert.doesNotMatch(reading(japanese), /\p{Script=Han}/u, `no reading above a kanji: ${japanese}`)
      const kana = reading(aloud ?? japanese), said = open(latin.toLowerCase().replace(/[^a-zāīūēō]/g, ''))
      const parts = kana.split(/(は|へ)/).map((part) => part === 'は' ? '(?:ha|wa)' : part === 'へ' ? '(?:he|e)' : open(romaji(part.replace(/[^\p{Script=Hiragana}\p{Script=Katakana}ー]/gu, ''))))
      assert.match(said, new RegExp(`^${parts.join('')}$`), `${lesson.language} ${lesson.path}: ${japanese} is not ${latin}`)
    }
  }
  assert.ok(seen > 300, `${seen} found`)
})

test('the player and the recorder split a sentence between the voices in the same way', () => {
  assert.deepEqual(tongues('Water. ⟨水(みず)⟩ and ⟨fr:de l’eau⟩'), [{ text: 'Water. ' }, { tongue: 'ja', text: '水(みず)' }, { text: ' and ' }, { tongue: 'fr', text: 'de l’eau' }])
  const app = readFileSync(new URL('../site/app.js', import.meta.url), 'utf8')
  for (const pattern of ['split(/(⟨[^⟩]+⟩)/)', String.raw`match(/^⟨(?:(\w\w):)?([^⟩]+)⟩$/)`]) assert.ok(app.includes(pattern), pattern)
})

test('French is shown and said as French, with the space it wants before a question mark', () => {
  assert.equal(inlineHtml('{Où est la gare?|fr} Where is it?'), '<span class="fl" lang="fr">Où est la gare\u202f?</span> Where is it?')
  assert.equal(spoken('Say {bonjour|fr} first.'), 'Say ⟨fr:bonjour⟩ first.')
  assert.equal(plain('Say {bonjour|fr} first.'), 'Say bonjour first.')
  assert.equal(script(parseLesson('# T\n> S.\n\n@ {Merci!|fr} Thank you!\n')).at(-1).say, 'Thank you! ⟨fr:Merci!⟩ ⟨fr:Merci!⟩')
})
