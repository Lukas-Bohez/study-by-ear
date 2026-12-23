// Turns written text into text a voice can say. English needs few rules: most terms are read well as they are.
const DIGITS = ['oh', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

const TERMS = [
  [/\bC#/g, 'C sharp'],
  [/\bASP\.NET/g, 'A S P dot net'],
  [/(?<![\w.])\.NET\b/g, 'dot net'],
  [/\bNode\.js\b/g, 'Node J S'],
  [/\bgRPC\b/g, 'G R P C'],
  [/\bOAuth\b/g, 'Oh Auth'],
  [/\bTypeORM\b/g, 'Type O R M'],
  [/\bVite\b/g, 'Veet'],
  [/\bnginx\b/gi, 'engine X'],
  [/\bnpm\b/g, 'N P M'],
  [/\bWCAG\b/g, 'W C A G'],
  [/\bOWASP\b/g, 'Oh wasp'],
  [/\bIDs\b/g, 'I Ds'],
  [/\bid\b/g, 'I D'],
  [/\bN\+1\b/g, 'N plus one'],
  [/(\d(?:\.\d+)?):1\b/g, '$1 to 1'],
  [/(\d) ?ms\b/g, '$1 milliseconds'],
  [/(\d) ?px\b/g, '$1 pixels'],
  // Status codes: 204 is "two oh four". As a plain number the voice drops the zero.
  [/(?<![\d.,])([2-5])0([1-9])(?![\d%]|[.,]\d)/g, (_, first, last) => `${DIGITS[first]} oh ${DIGITS[last]}`],
  [/\bpreprocessor/g, 'pre-processor'],
  [/(\d)%/g, '$1 percent'],
  [/ & /g, ' and '],
  [/ → /g, ', then '],
]

export function speakTerms(text) {
  return TERMS.reduce((said, [pattern, spoken]) => said.replace(pattern, spoken), text)
}

// `useRobotsStore()` sounds like "use Robots Store". Brackets and quotes stay silent, the names do not.
export function speakCode(code) {
  return code
    .replace(/=>/g, ' arrow ')
    .replace(/===?/g, ' equals ')
    .replace(/=/g, ' equals ')
    .replace(/&&/g, ' and ')
    .replace(/\|\|/g, ' or ')
    .replace(/\.{2,}/g, ' ')
    .replace(/\.(?=[A-Za-z])/g, ' dot ')
    .replace(/(?<=\w)\/(?=\w)/g, ' slash ')
    .replace(/\$(?=\w)/g, ' dollar ')
    .replace(/[@#(){}[\]<>;"'`|?!*/\\]/g, ' ')
    .replace(/[:_,-]+/g, ' ')
    .replace(/(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/g, ' ')
    .replace(/\s+\.|\.\s+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
