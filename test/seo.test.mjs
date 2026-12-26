import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { after, test } from 'node:test'
import { LANGUAGES, loadCourses, root } from '../scripts/lessons.mjs'

const SITE = 'https://example.org/lessons/'
const out = mkdtempSync(join(tmpdir(), 'study-by-ear-'))
execFileSync(process.execPath, [join(root, 'scripts', 'build.mjs')], { env: { ...process.env, DIST: out, SITE }, stdio: 'ignore' })
after(() => rmSync(out, { recursive: true, force: true }))

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)])
const pages = files(out).filter((f) => f.endsWith('.html') && !relative(out, f).startsWith('studyhub')).map((file) => ({ name: relative(out, file), html: readFileSync(file, 'utf8') }))
const open = pages.filter(({ name }) => !name.endsWith('404.html'))
const one = (html, pattern, name) => { const all = [...html.matchAll(pattern)]; assert.equal(all.length, 1, `${name}: ${all.length} times ${pattern}`); return all[0][1] }
const exists = (path) => existsSync(join(out, path.endsWith('/') || !path ? `${path}index.html` : path))

test('every page has a title and a description of its own that fit in a search result', () => {
  const titles = new Map(), texts = new Map()
  for (const { name, html } of open) {
    const title = one(html, /<title>([^<]+)<\/title>/g, name).replace(/&\w+;/g, '.'), text = one(html, /<meta name="description" content="([^"]+)"/g, name).replace(/&\w+;/g, '.')
    assert.ok(title.length <= 72, `${name}: title of ${title.length}: ${title}`)
    assert.ok(text.length >= 60 && text.length <= 200, `${name}: description of ${text.length}: ${text}`)
    assert.ok(!titles.has(title), `${name} and ${titles.get(title)} are both called ${title}`)
    assert.ok(!texts.has(text), `${name} and ${texts.get(text)} have the same description`)
    titles.set(title, name); texts.set(text, name)
    one(html, /<h1[ >]([\s\S]*?)<\/h1>/g, name)
  }
})

test('every page names its own address, its twins and a picture that exists', () => {
  const translated = new Set(loadCourses('nl').map((c) => c.id))
  const isTranslated = (here) => here === '' || here === 'nl/' || translated.has(here.replace(/^nl\//, '').split('/')[0])
  for (const { name, html } of open) {
    const here = name.replace(/index\.html$/, '')
    assert.equal(one(html, /<link rel="canonical" href="([^"]+)"/g, name), SITE + here)
    for (const [, url] of html.matchAll(/<link rel="alternate"[^>]* href="([^"]+)"/g)) assert.ok(exists(url.slice(SITE.length)), `${name}: ${url}`)
    const twins = [...html.matchAll(/hreflang="([\w-]+)" href="https/g)].map((m) => m[1])
    if (isTranslated(here)) assert.deepEqual(twins, [...Object.keys(LANGUAGES), 'x-default'], name)
    else assert.deepEqual(twins, [], name)
    const image = one(html, /<meta property="og:image" content="([^"]+)"/g, name)
    assert.ok(exists(image.slice(SITE.length)), `${name}: ${image}`)
  }
  for (const { name, html } of pages.filter((p) => !open.includes(p))) assert.match(html, /<meta name="robots" content="noindex">/, name)
})

test('no link inside the site is broken', () => {
  for (const { name, html } of open) for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue
    const { pathname } = new URL(href, `https://x/${name}`)
    if (pathname.startsWith('/studyhub/') || pathname.endsWith('.mp3')) continue
    assert.ok(exists(pathname.slice(1)), `${name}: ${href}`)
  }
})

test('the structured data is complete', () => {
  const types = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph']).map((d) => d['@type'])
  const of = (name) => types(pages.find((p) => p.name === name).html)
  assert.deepEqual(of('index.html'), ['WebSite', 'ItemList'])
  assert.deepEqual(of('nl/french/index.html'), ['Course', 'BreadcrumbList', 'FAQPage'])
  assert.deepEqual(of('french/at-the-cafe/index.html'), ['LearningResource', 'BreadcrumbList'])
})

test('the sitemap holds every page once', () => {
  const listed = [...readFileSync(join(out, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(SITE.length))
  assert.deepEqual([...listed].sort(), open.map(({ name }) => name.replace(/index\.html$/, '')).sort())
})

test('a podcast holds every recorded lesson, with a sound that exists', () => {
  for (const [language, { folder }] of Object.entries(LANGUAGES)) for (const course of loadCourses(language)) {
    const file = join(out, folder, course.id, 'podcast.xml')
    if (!existsSync(file)) continue // nothing recorded yet
    const feed = readFileSync(file, 'utf8'), sounds = [...feed.matchAll(/<enclosure url="([^"]+)" length="(\d+)"/g)]
    assert.ok(sounds.length && sounds.length <= course.lessons.length)
    for (const [, url, size] of sounds) assert.ok(exists(url.slice(SITE.length)) && Number(size) > 100_000, url)
    const days = [...feed.matchAll(/<pubDate>([^<]+)/g)].map((m) => Date.parse(m[1]))
    assert.ok(days.every((day) => day > 0))
    assert.ok(exists(feed.match(/<itunes:image href="([^"]+)"/)[1].slice(SITE.length)))
    assert.doesNotMatch(feed, /@\w+\.\w+/, 'no email address in a public feed')
  }
})

test('the courses are described the same way in every language', () => {
  const shape = ({ id, speaks, learn, faq, search, description, level, title, about }) => ({ id, speaks, learn: learn.length, faq: faq.length, complete: Boolean(search && description && level && title && about) })
  const english = new Map(loadCourses('en').map((c) => [c.id, shape(c)]))
  for (const language of Object.keys(LANGUAGES)) for (const course of loadCourses(language)) {
    assert.deepEqual(shape(course), english.get(course.id), `${language} ${course.id}`)
  }
})

test('everything the offline mode wants to keep exists', () => {
  const [, list] = readFileSync(join(out, 'sw.js'), 'utf8').match(/SHELL = (\[.*\])/)
  const shell = JSON.parse(list)
  assert.ok(shell.length > 60)
  for (const file of shell) assert.ok(exists(file.replace(/^\.\//, '').replace(/\?.*/, '')), file)
})
