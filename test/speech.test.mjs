import assert from 'node:assert/strict'
import { test } from 'node:test'
import { speakTerms } from '../scripts/speech.mjs'
import { cardinal, speakTermsNl } from '../scripts/speech-nl.mjs'
import { chunks, inlineHtml, parseLesson, script, spoken } from '../scripts/markdown.mjs'

test('code is spoken by its names, without the punctuation', () => {
  assert.equal(spoken('Use `useRobotsStore()` here.'), 'Use use Robots Store here.')
  assert.equal(spoken('`onlyDefect.value`'), 'only Defect dot value')
  assert.equal(spoken('`.Result` or `.Wait()` on a task'), 'dot Result or dot Wait on a task')
  assert.equal(spoken('`app.Use...` before the endpoints'), 'app dot Use before the endpoints')
  assert.equal(spoken('`@Resolver()` and `:has()`'), 'Resolver and has')
})

test('a writer can decide how code is said', () => {
  assert.equal(spoken('`1fr`{one F R} is a share'), 'one F R is a share')
  assert.equal(inlineHtml('`1fr`{one F R} is a share'), '<code>1fr</code> is a share')
})

test('terms, ratios and units are said in full', () => {
  assert.equal(spoken('A contrast of 4.5:1 in 200 ms'), 'A contrast of 4.5 to 1 in 200 milliseconds')
  assert.equal(spoken('C# in .NET with gRPC'), 'C sharp in dot net with G R P C')
  assert.equal(spoken('Read [the source](https://example.com/a) *now*'), 'Read the source now')
})

test('text from a lesson cannot become markup', () => {
  assert.equal(inlineHtml('a <b> & `<nav>`'), 'a &lt;b&gt; &amp; <code>&lt;nav&gt;</code>')
})

test('short sentences are joined and nothing is lost', () => {
  const text = 'No. The form helps honest users. Anyone can send a request without your form, for example with a script. The API is the only place where a rule is really enforced, whatever the form does.'
  const parts = chunks(text)
  assert.equal(parts.join(' '), text)
  assert.ok(parts.length > 1 && parts.every((part) => part.length > 28), JSON.stringify(parts))
  assert.equal(chunks('Use `a.b. C` and `x`. Then `y` runs, which takes a moment, and then the whole list appears on the screen for everyone. **Really?** Yes, it does so every single time that you open it.').length, 2)
})

test('questions, answers and code each get their place', () => {
  const lesson = parseLesson('# T\n> S.\n\n## H\nText one\ncontinues.\n\n**Q.** Why?\n\nBecause.\n\n```js\nskip()\n```\n\n- a\n- b\n\n```quiz\n? Q\n+ right\n- wrong\n! why\n```\n')
  assert.deepEqual(lesson.blocks.map((b) => b.type), ['heading', 'paragraph', 'question', 'answer', 'code', 'list'])
  assert.deepEqual(script(lesson).map((c) => c.say), ['T.', 'S.', 'H.', 'Text one continues.', 'Why?', 'Because.', 'a.', 'b.'])
  assert.deepEqual(lesson.quiz, [{ question: 'Q', options: ['right', 'wrong'], why: 'why' }])
})

test('status codes are said digit by digit, other numbers are not', () => {
  assert.equal(speakTerms('You get 204, not 404.'), 'You get two oh four, not four oh four.')
  assert.equal(speakTerms('200 is fine, 429 is not, and 1204 or 3.204 is a number.'), '200 is fine, 429 is not, and 1204 or 3.204 is a number.')
})

test('Dutch lessons get Dutch numbers and terms', () => {
  assert.equal(cardinal(21), 'eenentwintig')
  assert.equal(cardinal(404), 'vierhonderd vier')
  assert.equal(cardinal(10_000), 'tienduizend')
  assert.equal(speakTermsNl('De API geeft 1.200 rijen in 80 ms, of 4.5:1.'), 'De ee pie aai geeft duizend tweehonderd rijen in tachtig milliseconden, of vier komma vijf op één.')
  assert.equal(speakTermsNl('de apis van iedereen'), 'de apis van iedereen')
  assert.equal(spoken('Gebruik `CanActivate` hier', 'nl'), 'Gebruik Can Activate hier')
})
