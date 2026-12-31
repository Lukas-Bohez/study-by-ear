// Draws the pictures that go with a shared link, the covers of the podcasts and the icons. Run it when a course changes: npm run cards
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LANGUAGES, loadCourses, root } from './lessons.mjs'
import { escapeHtml } from './markdown.mjs'

const chromium = process.env.CHROMIUM ?? 'chromium', ffmpeg = process.env.FFMPEG ?? 'ffmpeg'
const out = join(root, 'site', 'cards'), work = mkdtempSync(join(tmpdir(), 'cards-'))
mkdirSync(out, { recursive: true })
const icon = readFileSync(join(root, 'site', 'icon.svg'), 'utf8')
const only = process.argv.slice(2)

// What the picture says: a line in the marker colour, as if the voice is just reading it.
const SAID = {
  home: { en: ['Learn while', 'you listen'], nl: ['Leren terwijl', 'je luistert'], line: 'Bonjour! こんにちは! &lt;h1&gt;' },
  french: { en: ['Learn French', 'by listening'], nl: ['Frans leren door', 'te luisteren'], line: 'Je voudrais un café' },
  japanese: { en: ['Learn Japanese', 'by listening'], nl: ['Japans leren door', 'te luisteren'], line: 'はじめまして' },
  'web-basics': { en: ['Web development', 'from zero'], nl: ['Webontwikkeling', 'vanaf nul'], line: '&lt;h1&gt;Hello&lt;/h1&gt;', code: true },
  kanji: { en: ['How kanji', 'really work'], nl: ['Hoe kanji', 'echt werken'], line: '木 林 森 休 明' },
  python: { en: ['Python for', 'beginners'], nl: ['Python voor', 'beginners'], line: 'for x in range(3):', code: true },
  'ai-agents': { en: ['Building', 'AI agents'], nl: ['AI-agents', 'bouwen'], line: 'while not done: act()', code: true },
  history: { en: ['World', 'history'], nl: ['Wereld-', 'geschiedenis'], line: '476 · 1492 · 1789 · 1989' },
  geography: { en: ['Geography:', 'why there?'], nl: ['Aardrijkskunde:', 'waarom daar?'], line: '50.8° N, 4.4° E' },
  geology: { en: ['Geology:', 'rocks and time'], nl: ['Geologie:', 'stenen en tijd'], line: '4 540 000 000' },
  'interaction-design': { en: ['Interaction', 'Design'], nl: ['Interaction', 'Design'], line: '.card:has(:checked)', code: true },
  'motion-design': { en: ['Motion design &', 'After Effects'], line: 'wiggle(2, 30)', code: true },
  figma: { en: ['Figma', 'from zero'], line: 'hug · fill · fixed', code: true },
  'craft-apps': { en: ['Craft apps:', 'open tools'], line: 'FigCraft · EffectCraft', code: true },
  'full-stack': { en: ['Full Stack', 'Development'], nl: ['Full Stack', 'Development'], line: 'Vue → GraphQL → MongoDB', code: true },
  'back-end': { en: ['Back-End', 'Development'], nl: ['Back-End', 'Development'], line: 'app.MapGet("/bikes")', code: true },
  typescript: { en: ['TypeScript', 'by listening'], line: "type Status = 'open' | 'paid'", code: true },
  go: { en: ['Go for', 'developers'], line: 'go func() { … }()', code: true },
  rust: { en: ['Rust', 'without fear'], line: 'let mut stock = 12;', code: true },
  space: { en: ['Space: from', 'moon to start'], line: '13 800 000 000' },
  memory: { en: ['Learning', 'how to learn'], line: '1 day · 3 days · 1 week' },
  body: { en: ['The human', 'body'], line: '30 000 000 000 000 cells' },
  'web-choices': { en: ['Choices in', 'Web Dev'], line: 'JSX · TSX · Go · Rust', code: true },
  'linux-and-networking': { en: ['Linux, Servers', '& the Network'], line: 'curl -I https://...', code: true },
  'how-computers-think': { en: ['Algorithms &', 'Data Structures'], line: 'O(1) · O(log n) · O(n)', code: true },
  'shipping-software': { en: ['Git, Testing &', 'Shipping Code'], line: 'git bisect · test · ship', code: true },
}
const FOOT = { en: (n) => `${n} free audio lessons`, nl: (n) => `${n} gratis audiolessen` }

// The same wave for the same course, every time.
function wave(id, count, height) {
  let seed = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
  const next = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32
  return Array.from({ length: count }, (_, n) => `<i style="height:${Math.round(height * (0.14 + 0.86 * next() * Math.sin(Math.PI * (n + 1) / (count + 1))))}px"></i>`).join('')
}

const html = (id, language, lessons, square) => {
  const { [language]: title, line, code } = SAID[id], unit = square ? 1.5 : 1
  return `<!doctype html><meta charset="utf-8"><style>html{background:#24553f}
*{box-sizing:border-box;margin:0}
body{width:${square ? 1400 : 1200}px;height:${square ? 1400 : 630}px;padding:${square ? '110px' : '64px 72px'};background:#24553f;color:#fbf9f1;font-family:"Noto Sans","DejaVu Sans","Liberation Sans",sans-serif;display:flex;flex-direction:column;overflow:hidden}
header{display:flex;align-items:center;gap:${18 * unit}px;font-size:${30 * unit}px;font-weight:700}
header svg{width:${56 * unit}px;height:${56 * unit}px;border-radius:${13 * unit}px;outline:2px solid #ffffff40}
h1{margin-top:${square ? 120 : 44}px;font-size:${square ? 122 : 92}px;line-height:1.06;letter-spacing:-.03em;font-weight:800;white-space:nowrap}
.line{align-self:flex-start;margin-top:${square ? 80 : 38}px;padding:.12em .5em .2em;border-radius:.3em;background:#ffe07a;color:#1b2a22;font-size:${(code ? 36 : 44) * unit}px;font-weight:${code ? 600 : 500};${code ? 'font-family:"Noto Sans Mono","DejaVu Sans Mono",monospace' : 'font-family:"Noto Serif","Noto Sans CJK JP","DejaVu Serif",serif'}}
footer{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;font-size:${28 * unit}px;font-weight:600;color:#cfe3d6}
.wave{display:flex;align-items:center;gap:${8 * unit}px;height:${square ? 260 : 120}px}
.wave i{width:${9 * unit}px;border-radius:9px;background:#8fd0af}
</style><header>${icon}Study by Ear</header><h1>${title.map(escapeHtml).join('<br>')}</h1><p class="line">${line}</p><footer><span>${FOOT[language](lessons)}</span><div class="wave">${wave(id, square ? 30 : 34, square ? 260 : 120)}</div></footer>`
}

function shoot(source, file, width, height) {
  const page = join(work, 'page.html')
  writeFileSync(page, source)
  execFileSync(chromium, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-3d-apis', '--disable-dev-shm-usage', '--hide-scrollbars', `--user-data-dir=${join(work, 'profile')}`, `--window-size=${width},${height + 200}`, '--default-background-color=00000000', `--screenshot=${file}`, `file://${page}`], { stdio: 'ignore', timeout: 120_000 })
}
// The window is higher than the picture, because part of it belongs to the browser itself.
const small = (from, to, ...filter) => execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', from, ...filter, to])

for (const language of Object.keys(LANGUAGES)) {
  const courses = loadCourses(language), total = courses.reduce((n, c) => n + c.lessons.length, 0)
  for (const [id, count] of [['home', total], ...courses.map((c) => [c.id, c.lessons.length])]) {
    if (only.length && !only.includes(id)) continue
    const shot = join(work, 'shot.png')
    shoot(html(id, language, count, false), shot, 1200, 630)
    small(shot, join(out, `${language}-${id}.png`), '-vf', 'crop=1200:630:0:0,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=none')
    if (id === 'home') continue
    shoot(html(id, language, count, true), shot, 1400, 1400)
    small(shot, join(out, `${language}-${id}-cover.jpg`), '-vf', 'crop=1400:1400:0:0', '-q:v', '3')
    console.log(`${language} ${id}`)
  }
}
if (!only.length || only.includes('icons')) for (const size of [180, 192, 512]) {
  // Phones cut their own corners, so the picture runs to the edge.
  shoot(`<!doctype html><style>body{margin:0;background:#24553f}svg{display:block;width:${size}px;height:${size}px}</style>${icon}`, join(work, 'icon.png'), size, size)
  small(join(work, 'icon.png'), join(root, 'site', `icon-${size}.png`), '-vf', `crop=${size}:${size}:0:0`)
}
rmSync(work, { recursive: true, force: true })
