// Kana to Latin letters, in the Hepburn style of the lessons: a long vowel gets a line above it. The tests use it to
// check what a writer typed.
const ROWS = {
  '': 'あいうえお', k: 'かきくけこ', g: 'がぎぐげご', s: 'さしすせそ', z: 'ざじずぜぞ', t: 'たちつてと', d: 'だぢづでど',
  n: 'なにぬねの', h: 'はひふへほ', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ', m: 'まみむめも', r: 'らりるれろ',
}
const SPECIAL = { し: 'shi', じ: 'ji', ち: 'chi', つ: 'tsu', ぢ: 'ji', づ: 'zu', ふ: 'fu', や: 'ya', ゆ: 'yu', よ: 'yo', わ: 'wa', を: 'o', ん: 'n' }
const KANA = new Map([...Object.entries(ROWS).flatMap(([first, row]) => [...row].map((kana, i) => [kana, first + 'aiueo'[i]])), ...Object.entries(SPECIAL)])
const SMALL = { ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' }
const LONG = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' }

export function romaji(text) {
  // Katakana sit exactly 96 places after hiragana.
  const kana = [...text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))]
  let out = '', double = false
  for (const [i, c] of kana.entries()) {
    if (c === 'っ') { double = true; continue }
    if (c === 'ー') { out = out.slice(0, -1) + LONG[out.at(-1)]; continue }
    if (SMALL[c]) continue
    let sound = KANA.get(c)
    if (!sound) throw new Error(`Not kana: ${c} in ${text}`)
    const small = SMALL[kana[i + 1]]
    if (small) sound = small[0] === 'y' ? sound.slice(0, -1) + (/^(sh|ch|j)/.test(sound) ? small.slice(1) : small) : sound.slice(0, -1) + small
    if (double) { sound = (sound.startsWith('ch') ? 't' : sound[0]) + sound; double = false }
    out += sound
  }
  return out.replace(/aa/g, 'ā').replace(/uu/g, 'ū').replace(/ee/g, 'ē').replace(/o[ou]/g, 'ō')
}
