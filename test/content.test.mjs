import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { LANGUAGES, loadCourses } from '../scripts/lessons.mjs'
import { slugify } from '../scripts/markdown.mjs'

const lessonsIn = (language) => loadCourses(language).flatMap((course) => course.lessons)
const lessons = lessonsIn('en')

for (const lesson of Object.keys(LANGUAGES).flatMap(lessonsIn)) test(`${lesson.language} ${lesson.path}`, () => {
  assert.ok(lesson.title && lesson.summary, 'needs a title and a summary')
  assert.ok(lesson.quiz.length >= 3, 'needs at least three quiz questions')
  for (const item of lesson.quiz) {
    assert.ok(item.why, `explain the answer: ${item.question}`)
    assert.equal(new Set(item.options).size, item.options.length)
    assert.ok(item.options.length >= 3, item.question)
  }
  const headings = lesson.blocks.filter((b) => b.type === 'heading').map((b) => slugify(b.text))
  assert.equal(new Set(headings).size, headings.length, 'headings must be unique')
  lesson.blocks.forEach((block, i) => {
    if (block.type === 'question') assert.equal(lesson.blocks[i + 1]?.type, 'answer', `no answer after: ${block.text}`)
  })
  for (const { say } of lesson.script) {
    assert.ok(say.length < 420, `too long for one breath: ${say}`)
    assert.doesNotMatch(say, /[`{}<>*=\\]|\*\*|https?:/, `this cannot be spoken: ${say}`)
  }
})

test('every example belongs to a lesson and points to a file that exists', () => {
  const examples = JSON.parse(readFileSync(new URL('../content/examples.json', import.meta.url), 'utf8'))
  for (const [path, example] of Object.entries(examples)) {
    assert.ok(lessons.some((lesson) => lesson.path === path), `no lesson at ${path}`)
    assert.ok(existsSync(new URL(`../examples/studyhub/${example.code}`, import.meta.url)), example.code)
  }
})

// The player keeps its place by block when somebody changes the language, and quiz results are shared.
for (const language of Object.keys(LANGUAGES).filter((id) => id !== 'en')) test(`the lessons in ${language} have the same shape as in English`, () => {
  // Beginners read names in their own language, so there only the shape of the code has to be the same.
  const code = (lesson, text) => lesson.course === 'python' ? text.split('\n').map((line) => line.search(/\S|$/)).join() : text
  const shape = (lesson) => ({
    path: lesson.path,
    japanese: JSON.stringify([lesson.blocks, lesson.quiz]).match(/\{[^{}|"]+\|[^{}"]+\}/g),
    blocks: lesson.blocks.map((b) => b.type === 'code' ? code(lesson, b.code) : `${b.type}${b.items?.length ?? ''}`),
    quiz: lesson.quiz.map((q) => q.options.length),
  })
  const translated = new Set(loadCourses(language).map((c) => c.id))
  assert.deepEqual(lessonsIn(language).map(shape), lessons.filter((l) => translated.has(l.course)).map(shape))
})

test('every language has every text of the interface', () => {
  const strings = JSON.parse(readFileSync(new URL('../content/strings.json', import.meta.url), 'utf8'))
  const names = (texts) => Object.entries(texts).flatMap(([key, value]) => typeof value === 'object' ? names(value).map((k) => `${key}.${k}`) : `${key} ${(value.match(/\{\w+\}/g) ?? []).sort()}`).sort()
  for (const language of Object.keys(LANGUAGES)) assert.deepEqual(names(strings[language]), names(strings.en), language)
  const app = readFileSync(new URL('../site/app.js', import.meta.url), 'utf8')
  for (const [, key] of app.matchAll(/\bt\('(\w+)'/g)) assert.ok(strings.en.app[key], `no text for ${key}`)
})

test('the exam questions have an answer of a few sentences, in every lesson of the back-end course', () => {
  const strings = JSON.parse(readFileSync(new URL('../content/strings.json', import.meta.url), 'utf8'))
  for (const language of Object.keys(LANGUAGES)) for (const lesson of lessonsIn(language).filter((l) => l.course === 'back-end')) {
    const { whole } = loadCourses(language).find((c) => c.id === 'back-end').questionList
    const at = lesson.blocks.findIndex((b) => b.type === 'heading' && b.text === strings[language].askHeading)
    const part = whole.includes(lesson.slug) ? lesson.blocks : at < 0 ? [] : lesson.blocks.slice(at + 1)
    const answers = part.filter((b) => b.type === 'answer')
    assert.ok(answers.length >= 3, `${language} ${lesson.path}: ${answers.length} exam questions`)
    for (const { text } of answers) assert.ok(text.length > 90 && text.length < 480, `${language} ${lesson.path}: ${text.length} signs: ${text}`)
  }
})

test('a course of which every question counts has enough of them, each with an answer', () => {
  for (const language of Object.keys(LANGUAGES)) for (const course of loadCourses(language).filter((c) => c.questionList?.whole === 'all')) {
    const blocks = course.lessons.flatMap((l) => l.blocks)
    assert.ok(blocks.filter((b) => b.type === 'question').length >= 30, `${language} ${course.id}`)
    for (const { text } of blocks.filter((b) => b.type === 'answer')) assert.ok(text.length > 20 && text.length < 480, `${language} ${course.id}: ${text.length} signs: ${text}`)
  }
})
