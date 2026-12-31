import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseLesson, script, tongues } from './markdown.mjs'

export const root = fileURLToPath(new URL('..', import.meta.url))

// Who speaks the other language in a lesson, see kokoro.mjs. A new voice means a new recording.
// "made" names the recordings: the voice, and a number that goes up when the same voice says things in a better way.
export const GUESTS = {
  ja: { voice: 'jf_tebukuro', made: 'jf_tebukuro 2', program: 'japanese.py' },
  fr: { voice: 'ff_siwis', made: 'ff_siwis 2', program: 'french.py' },
}

// English is the default and lives at the root of the site. Another language gets its own folder everywhere.
export const LANGUAGES = {
  en: { name: 'English', folder: '', model: 'english', voice: 'george' },
  nl: { name: 'Nederlands', folder: 'nl/', model: 'dutch', voice: 'daan' },
}

const guests = (said) => Object.entries(GUESTS).filter(([tongue]) => said.some((c) => tongues(c.say).some((part) => part.tongue === tongue))).map(([, { made }]) => made)

export function loadCourses(language = 'en') {
  const { folder, model, voice } = LANGUAGES[language]
  const content = join(root, 'content', folder)
  const courses = JSON.parse(readFileSync(join(content, 'courses.json'), 'utf8'))
  return courses.map((course) => ({
    ...course,
    lessons: readdirSync(join(content, course.id)).filter((f) => f.endsWith('.md')).sort().map((file) => {
      const lesson = parseLesson(readFileSync(join(content, course.id, file), 'utf8'))
      const slug = file.replace(/^\d+-/, '').replace(/\.md$/, '')
      const said = script(lesson, language)
      const hash = createHash('sha256').update(JSON.stringify([model, voice, said.map((c) => [c.kind, c.say]), ...guests(said)])).digest('hex').slice(0, 16)
      return { ...lesson, language, file, slug, course: course.id, path: `${course.id}/${slug}/`, audioBase: `audio/${folder}${course.id}/${slug}`, script: said, hash }
    }),
  }))
}

// A recording only counts while its text is unchanged. An outdated one would highlight the wrong words.
export function recording(lesson) {
  const base = join(root, lesson.audioBase)
  if (!existsSync(`${base}.json`) || !existsSync(`${base}.mp3`)) return null
  const timing = JSON.parse(readFileSync(`${base}.json`, 'utf8'))
  return timing.hash === lesson.hash && timing.cues.length === lesson.script.length ? { ...timing, file: `${base}.mp3` } : null
}
