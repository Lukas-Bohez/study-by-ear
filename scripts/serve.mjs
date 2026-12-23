// Serves dist/ on this computer. If Pocket TTS is available, it also reads lessons that have no recording yet.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'
import { root } from './lessons.mjs'
import { startPocket, wavFrom } from './pocket.mjs'

const dist = join(root, 'dist')
const port = Number(process.env.PORT) || 4321
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' }
let pocket = null, line = Promise.resolve()

const server = createServer(async (req, res) => {
  // Only pages of this server may use the voice, also when another site guesses the port.
  const own = [`localhost:${port}`, `127.0.0.1:${port}`]
  if (!own.includes(req.headers.host) || (req.headers.origin && !own.includes(req.headers.origin.replace('http://', '')))) return res.writeHead(403).end()
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (path === '/api/voice') return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ready: Boolean(pocket) }))
  if (path === '/api/tts') return speak(req, res)
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end()

  let file = normalize(join(dist, path))
  if (file !== dist && !file.startsWith(dist + sep)) return res.writeHead(403).end()
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  const found = existsSync(file)
  if (!found) file = join(dist, '404.html')
  const { size } = statSync(file)
  const headers = { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }
  const range = found && req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  if (range) {
    const start = Number(range[1]), end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1)
    if (start > end) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end()
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 })
    return createReadStream(file, { start, end }).pipe(res)
  }
  res.writeHead(found ? 200 : 404, { ...headers, 'Content-Length': size })
  if (req.method === 'HEAD') return res.end()
  createReadStream(file).pipe(res)
})

async function speak(req, res) {
  if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return res.writeHead(415).end()
  if (!pocket) return res.writeHead(503).end()
  let body = ''
  for await (const part of req) if ((body += part).length > 4000) return res.writeHead(413).end()
  let text
  try { ({ text } = JSON.parse(body)) } catch {}
  if (typeof text !== 'string' || !text.trim() || text.length > 800) return res.writeHead(400).end()
  // The model says one text at a time. A listener who already skipped ahead does not hold up the line.
  line = line.then(async () => {
    if (res.destroyed) return
    try { res.writeHead(200, { 'Content-Type': 'audio/wav' }).end(wavFrom(await pocket.say(text))) }
    catch { if (!res.headersSent) res.writeHead(502); res.end() }
  })
}

server.listen(port, '127.0.0.1', () => {
  console.log(`Open http://localhost:${port}`)
  startPocket().then((voice) => { pocket = voice; console.log('Pocket TTS is ready for lessons without a recording.') }, (error) => console.log(error.message))
})
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { pocket?.stop(); process.exit() })
