// Dutch counterpart of speech.mjs. A Dutch voice reads English terms letter by letter, so many of them get a
// Dutch spelling that sounds right. The spellings were chosen by comparing variants with local speech recognition.
const SMALL = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf', 'dertien', 'veertien', 'vijftien', 'zestien', 'zeventien', 'achttien', 'negentien']
const TENS = ['', '', 'twintig', 'dertig', 'veertig', 'vijftig', 'zestig', 'zeventig', 'tachtig', 'negentig']
const JOINED = ['', 'eenen', 'tweeën', 'drieën', 'vieren', 'vijfen', 'zesen', 'zevenen', 'achten', 'negenen']

export function cardinal(n) {
  if (n < 20) return SMALL[n]
  if (n < 100) return JOINED[n % 10] + TENS[Math.floor(n / 10)]
  const [factor, word] = n < 1000 ? [100, 'honderd'] : n < 1e6 ? [1000, 'duizend'] : [1e6, ' miljoen']
  const count = Math.floor(n / factor), rest = n % factor
  return (count === 1 && factor < 1e6 ? '' : cardinal(count)) + word + (rest ? ` ${cardinal(rest)}` : '')
}

const number = (text) => {
  const [whole, fraction] = text.split('.')
  return cardinal(Number(whole)) + (fraction ? ` komma ${[...fraction].map((d) => SMALL[d]).join(' ')}` : '')
}

const NUMBER = /(?<![\p{L}\p{N}.])\d+(?:\.\d+)?(?![\p{L}\p{N}])/gu

// A pronunciation written by hand is right already, except that this voice stumbles over digits.
export const speakLabelNl = (text) => text.replace(NUMBER, number)

const WORDS = {
  queue: 'kjoew', source: 'soors', 'race condition': 'rees kondisjun', thread: 'thredd', threads: 'thredds', retry: 'rie traaj', retries: 'rietrais', backoff: 'bek off', tracking: 'trekking', mock: 'mokk', 'save changes': 'seef cheenges',
  api: 'ee pie aai', "api's": 'ee pie aais', app: 'ep', apps: 'eps', async: 'eesink', audience: 'ordiejens', await: 'eweet', backend: 'bek end', 'back-end': 'bek end',
  bcrypt: 'bie kript', cache: 'kesj', cachen: 'keshen', caching: 'keshing', client: 'klaajent', clients: 'klaajents', code: 'koode', cookie: 'koekie', cookies: 'koekies',
  cors: 'kors', create: 'kriejeet', csrf: 'see es er ef', css: 'see es es', database: 'deetabees', databases: 'deetabeezes', dataloader: 'deeta loder', delete: 'dieliet',
  deadline: 'dedlaain', deadlines: 'dedlaains', design: 'diezain', endpoint: 'endpoint', event: 'ievent', events: 'ievents', enum: 'ie num', etag: 'ie tek', false: 'fols', fake: 'feek', feature: 'fietsjer', figma: 'fikma',
  'front-end': 'front end', graphql: 'graf kjoe el', grid: 'gridd', guard: 'gaard', guards: 'gaards', escapen: 'eskeepen', grpc: 'gee er pee see', header: 'hedder', headers: 'hedders', html: 'haa tee em el',
  http: 'haa tee tee pee', https: 'haa tee tee pee es', id: 'ie dee', ids: 'ie dees', "id's": 'ie dees', include: 'inkloet', interface: 'interfees', interfaces: 'interfeeses', javascript: 'java script',
  json: 'djeeson', jwt: 'djee wee tee', localhost: 'lookal hoost', lockfile: 'lokfaail', login: 'loggin', middleware: 'middelwer', mongodb: 'mongo dee bee', mutation: 'mjoeteesjun', mutations: 'mjoeteesjuns',
  nestjs: 'nest djee es', npm: 'en pee em', oauth: 'oo aut', offline: 'offlaain', openid: 'oopen ie dee', outbox: 'autboks', owasp: 'oo wasp', pipe: 'paip', pipeline: 'paiplaain', pipelines: 'paiplaains',
  pkce: 'pee kaa see ee', png: 'pee en gee', policies: 'pollesies', policy: 'pollesie', postgresql: 'postgres kjoe el', promise: 'prommis', provider: 'proovaider', pwa: 'pee wee aa', query: 'kwerrie', queries: 'kwierries',
  react: 'rie ekt', realtime: 'rieltaaim', release: 'ri lease', response: 'rispons', rest: 'rest', scope: 'skoop', scoped: 'skoopt', service: 'survis', services: 'survissen', signalr: 'signal ar', size: 'saaiz', sql: 'es kjoe el',
  state: 'steet', svg: 'es vee gee', token: 'tooken', tokens: 'tookens', true: 'troe', type: 'type', typescript: 'taip skript', update: 'up deet', updates: 'up deets', upsert: 'up surt', url: 'uu er el', utc: 'uu tee see',
  utilities: 'joetiliddies', value: 'velju', vue: 'vjoe', watch: 'wotsj', wcag: 'wee see aa gee', websocket: 'websokket', wireframe: 'waiur freem', workflow: 'workflo', xss: 'iks es es', aria: 'aria', yaml: 'jammel', vite: 'viet',
}
const TERMS = new RegExp(`(?<![\\p{L}\\p{N}])(?:${Object.keys(WORDS).sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}\\p{N}])`, 'giu')

export function speakTermsNl(text) {
  return text
    .replace(/\bC#/g, 'see sharp')
    .replace(/\bASP\.NET/g, 'aa es pee dot net')
    .replace(/(?<![\w.])\.NET\b/g, 'dot net')
    .replace(/\bN\+1\b/g, 'en plus één')
    .replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d(?:\.\d+)?):1\b/g, '$1 op 1')
    .replace(/(\d) ?ms\b/g, '$1 milliseconden')
    .replace(/(\d) ?px\b/g, '$1 pixels')
    .replace(/(\d)%/g, '$1 procent')
    .replace(/(\d+)e\b/g, (_, n) => `${cardinal(Number(n))}ste`)
    .replace(/\bHTTP\/(?=\d)/g, 'HTTP ')
    .replace(NUMBER, number)
    .replace(/ & /g, ' en ')
    .replace(TERMS, (term) => WORDS[term.toLowerCase()])
}

export function speakCodeNl(code) {
  return code
    .replace(/=>/g, ' pijl ')
    .replace(/===?|=/g, ' is gelijk aan ')
    .replace(/&&/g, ' en ')
    .replace(/\|\|/g, ' of ')
    .replace(/\.{2,}/g, ' ')
    .replace(/\.(?=[A-Za-z])/g, ' punt ')
    .replace(/(?<=\w)\/(?=\w)/g, ' slash ')
    .replace(/\$(?=\w)/g, ' dollar ')
    .replace(/[@#(){}[\]<>;"'`|?!*/\\]/g, ' ')
    .replace(/[:_,-]+/g, ' ')
    .replace(/GraphQL/g, 'graphql')
    .replace(/(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/g, ' ')
    .replace(/\s+\.|\.\s+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
