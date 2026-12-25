// What search engines, podcast apps and chat programs read: addresses, structured data, the sitemap and the feeds.
import { execFileSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './lessons.mjs'
import { escapeHtml } from './markdown.mjs'

// These need a full address. A copy of the site elsewhere sets SITE, or points readers to the original.
export const SITE = process.env.SITE ?? 'https://quizthespire.com/learn/'
export const NAME = 'Study by Ear'
const ORGANISATION = { '@type': 'Organization', name: NAME, url: SITE, logo: `${SITE}icon-512.png` }
const FREE = { '@type': 'Offer', price: 0, priceCurrency: 'EUR', category: 'Free' }
const LOCALE = { en: 'en_US', nl: 'nl_BE' }
const duration = (seconds) => `PT${Math.max(1, Math.round(seconds / 60))}M`

// When each file came into the project and when it last changed. Outside a repository the date of the file has to do.
const history = new Map()
try {
  let day = ''
  for (const line of execFileSync('git', ['log', '--format=@%cI', '--name-status', '-M', '--', 'content', 'audio'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).split('\n')) {
    if (line.startsWith('@')) { day = line.slice(1); continue }
    const [, from, to] = line.split('\t')
    if (!from) continue
    const file = to ?? from, known = history.get(file)
    history.set(file, { last: known?.last ?? day, first: day })
    // A file that got another name keeps its age.
    if (to) history.set(from, history.get(file))
  }
} catch { /* no git here */ }
export function dates(file) {
  const known = history.get(file)
  if (known) return known
  const day = statSync(join(root, file)).mtime.toISOString()
  return { first: day, last: day }
}

export function head({ language, title, description, here, folders, image, imageAlt, audio, noindex, data, feed }) {
  const url = SITE + folders[language] + here, others = Object.keys(folders)
  const picture = `${SITE}${image}`
  return [
    noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    ...noindex || others.length < 2 ? [] : [...others.map((id) => `<link rel="alternate" hreflang="${id}" href="${SITE}${folders[id]}${here}">`), `<link rel="alternate" hreflang="x-default" href="${SITE}${here}">`],
    feed ? `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(feed.title)}" href="${feed.url}">` : '',
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${NAME}">`,
    `<meta property="og:locale" content="${LOCALE[language]}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:image" content="${picture}">`,
    '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">`,
    audio ? `<meta property="og:audio" content="${audio}">` : '',
    '<meta name="twitter:card" content="summary_large_image">',
    data?.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(/</g, '\\u003c')}</script>` : '',
  ].filter(Boolean).join('\n')
}

// A search result shows some 160 signs. Whole sentences read better than a cut one.
export function brief(text) {
  let out = ''
  for (const sentence of text.split(/(?<=[.?!]) (?=\p{Lu})/u)) { if (out.length >= 60 && out.length + sentence.length > 170) break; out += `${out && ' '}${sentence}` }
  return out
}

const crumbs = (...steps) => ({ '@type': 'BreadcrumbList', itemListElement: steps.map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) })

export function courseData(course, language, base) {
  return {
    '@type': 'Course', '@id': `${base}${course.id}/#course`, url: `${base}${course.id}/`, name: course.title, description: course.description,
    provider: ORGANISATION, inLanguage: language, educationalLevel: course.level, isAccessibleForFree: true, offers: FREE, image: `${SITE}${course.card}`,
    teaches: course.learn,
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: duration(course.seconds) },
  }
}

export const homeData = (courses, language, base, description) => [
  { '@type': 'WebSite', '@id': `${SITE}#site`, name: NAME, url: SITE, description, inLanguage: language, publisher: ORGANISATION },
  { '@type': 'ItemList', itemListElement: courses.map((course, n) => ({ '@type': 'ListItem', position: n + 1, item: courseData(course, language, base) })) },
]

export const coursePageData = (course, language, base) => [
  courseData(course, language, base),
  crumbs([NAME, base], [course.title, `${base}${course.id}/`]),
  { '@type': 'FAQPage', mainEntity: course.faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
]

export const listPageData = (course, name, base, folder) => [crumbs([NAME, base], [course.title, `${base}${course.id}/`], [name, `${base}${course.id}/${folder}/`])]

export function lessonData(lesson, course, language, base, description, when) {
  const url = base + lesson.path
  return [
    {
      '@type': 'LearningResource', '@id': `${url}#lesson`, url, name: lesson.title, headline: lesson.search, description, inLanguage: language, learningResourceType: 'Audio lesson',
      educationalLevel: course.level, isAccessibleForFree: true, license: 'https://creativecommons.org/licenses/by/4.0/', timeRequired: duration(lesson.seconds), image: `${SITE}${course.card}`,
      datePublished: when.first, dateModified: when.last, publisher: ORGANISATION, isPartOf: { '@id': `${base}${course.id}/#course`, '@type': 'Course', name: course.title, description: course.description, provider: ORGANISATION, url: `${base}${course.id}/` },
      ...lesson.audio ? { audio: { '@type': 'AudioObject', name: lesson.title, contentUrl: `${SITE}${lesson.audioBase}.mp3`, encodingFormat: 'audio/mpeg', duration: duration(lesson.audio.duration), uploadDate: when.first } } : {},
    },
    crumbs([NAME, base], [course.title, `${base}${course.id}/`], [lesson.title, url]),
  ]
}

// Every page once per language, each with a pointer to its twins. `pages` holds { here, languages: { en: '', nl: 'nl/' }, last }.
export function sitemap(pages) {
  const entry = ({ here, folders, last }) => Object.values(folders).map((folder) => `<url><loc>${SITE}${folder}${here}</loc><lastmod>${last.slice(0, 10)}</lastmod>${Object.keys(folders).length > 1
    ? [...Object.entries(folders), ['x-default', '']].map(([id, f]) => `<xhtml:link rel="alternate" hreflang="${id}" href="${SITE}${f}${here}"/>`).join('') : ''}</url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.flatMap(entry).join('\n')}\n</urlset>\n`
}

const clock = (seconds) => [seconds / 3600, seconds / 60 % 60, seconds % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':')

// A course as a podcast: any app can subscribe to it, download the lessons and play them in order.
export function podcast(course, language, base, lessons) {
  const link = `${base}${course.id}/`
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
<title>${escapeHtml(course.title)} · ${NAME}</title>
<link>${link}</link>
<atom:link href="${link}podcast.xml" rel="self" type="application/rss+xml"/>
<description>${escapeHtml(course.description)}</description>
<language>${language}</language>
<copyright>CC BY 4.0</copyright>
<itunes:author>${NAME}</itunes:author>
<itunes:type>serial</itunes:type>
<itunes:explicit>false</itunes:explicit>
<itunes:category text="Education"><itunes:category text="${course.speaks ? 'Language Learning' : 'Courses'}"/></itunes:category>
<itunes:image href="${SITE}${course.cover}"/>
<image><url>${SITE}${course.cover}</url><title>${escapeHtml(course.title)} · ${NAME}</title><link>${link}</link></image>
${lessons.map((lesson, n) => `<item>
<title>${escapeHtml(lesson.title)}</title>
<link>${base}${lesson.path}</link>
<guid isPermaLink="false">study-by-ear/${language}/${lesson.path}</guid>
<pubDate>${new Date(Date.parse(lesson.when.first) + n * 1000).toUTCString()}</pubDate>
<description>${escapeHtml(lesson.about)}</description>
<enclosure url="${SITE}${lesson.audioBase}.mp3" length="${statSync(lesson.audio.file).size}" type="audio/mpeg"/>
<itunes:duration>${clock(lesson.audio.duration)}</itunes:duration>
<itunes:episode>${n + 1}</itunes:episode>
<itunes:episodeType>full</itunes:episodeType>
<itunes:explicit>false</itunes:explicit>
</item>`).join('\n')}
</channel>
</rss>
`
}
