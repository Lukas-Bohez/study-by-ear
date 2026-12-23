// Collects the licence texts of everything compiled into the voice engine.
//
//   node voice-engine/licences.mjs <xn-ptts folder> > site/voice/LICENSES.txt
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const source = process.argv[2]
const cargo = (...args) => execFileSync('cargo', args, { cwd: source, encoding: 'utf8', maxBuffer: 1 << 28 })
const inside = new Set(cargo('tree', '-p', 'ptts-wasm', '--target', 'wasm32-unknown-unknown', '-e', 'normal', '--prefix', 'none', '--format', '{p}')
  .split('\n').map((line) => line.split(' ').slice(0, 2).join(' ')).filter(Boolean))
const { packages } = JSON.parse(cargo('metadata', '--format-version', '1', '--filter-platform', 'wasm32-unknown-unknown'))

const texts = new Map(), without = []
for (const { name, version, license, manifest_path } of packages.filter((p) => inside.has(`${p.name} v${p.version}`))) {
  const folder = dirname(manifest_path)
  const files = readdirSync(folder).filter((f) => /^(licen[cs]e|copying|unlicense|notice)/i.test(f))
  // Where the author offers a choice, the MIT licence is used.
  const chosen = files.filter((f) => /mit/i.test(f)).length ? files.filter((f) => /mit|notice/i.test(f)) : files
  if (!chosen.length) { without.push(`${name} ${version}: ${license}`); continue }
  for (const file of chosen) {
    const text = readFileSync(join(folder, file), 'utf8').replace(/\r\n/g, '\n').trim()
    texts.set(text, [...(texts.get(text) ?? []), `${name} ${version} (${license})`])
  }
}

const line = '='.repeat(78)
console.log(`This folder contains the following work of others.

MODEL AND VOICES
Pocket TTS by Kyutai, english_18m_2026-10, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
https://huggingface.co/kyutai/pocket-tts-without-voice-cloning
Changed: the voice encoder is left out and the numbers are stored with less precision.
  george  VCTK Corpus, speaker p315, University of Edinburgh, CC BY 4.0
  vera    VCTK Corpus, speaker p229, University of Edinburgh, CC BY 4.0
  alba    Alba MacKenna, CC BY 4.0
  bill_boerst, caro_davy  Voice-Zero, from LibriVox recordings, CC0
Changed: the voices are stored with less precision.
Kyutai does not allow using the model to imitate somebody without permission, to mislead or to harass.

ENGINE
xn-ptts by Gradium, with changes by Gabriel de Marmiesse, MIT OR Apache-2.0
https://github.com/gabrieldemarmiesse/xn-ptts
It includes the Rust libraries below. A copy of the Apache License 2.0 is at
https://www.apache.org/licenses/LICENSE-2.0
`)
for (const [text, names] of [[readFileSync(join(source, 'LICENSE-MIT'), 'utf8').trim(), ['xn-ptts']], ...texts]) console.log(`${line}\n${names.join('\n')}\n${line}\n${text}\n`)
if (without.length) console.log(`${line}\nThese libraries name their licence without including the text\n${line}\n${without.join('\n')}`)
