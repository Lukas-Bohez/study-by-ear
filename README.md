# Study by Ear

Free courses that you follow by listening: French, Japanese and kanji, Python and web development, AI agents, history, geography and geology. Press play once and keep listening: the text lights up while you hear it, and the next lesson starts by itself.

Listen at [quizthespire.com/learn](https://quizthespire.com/learn/).

- **114 lessons in twelve courses:** French, Japanese and kanji; Python, web development from zero and building AI agents; world history, geography and geology; and, for developers, interaction design, full stack and back-end development.
- **Listen only to what you need.** One course, one lesson or one part of a lesson, on repeat.
- **French and Japanese in a voice of their own,** also made by a computer. You hear every phrase slowly and at normal speed, with a silence to say it back.
- **A phrase list with practice cards.** Tap a phrase to hear it. The cards you miss come back soon, the ones you know come back later.
- **Every course is a podcast** that any podcast app can follow.
- **English by default, Dutch with one click.** The lesson continues at the same paragraph.
- **Answer first.** The voice waits after every question until you ask for the answer.
- **A quiz after every lesson,** with the reason behind each answer.
- **A voice page.** Visitors type a text and hear it. The voice runs in their own browser, so the text goes nowhere.
- **A real app to look into.** The design lessons use [StudyHub](examples/studyhub), a dashboard in React.
- No account, no tracking, no cookies. Search, dark mode, and lessons you opened keep working offline.

## Start

You need [Node.js](https://nodejs.org) 22 or newer. The site itself has no dependencies.

```sh
npm run example   # once: builds StudyHub
npm start         # http://localhost:4321
```

## Put it on a website

```sh
npm run build
```

Copy `dist/` to any web server, also into a subfolder. All links are relative. Search engines, shared links and podcasts need full addresses: set `SITE=https://your.site/folder/` when you build, or they point to the original. For GitHub Pages there is a [workflow](.github/workflows/pages.yml) that you start by hand.

Two things to check on your server: `.wasm` files need the type `application/wasm`, and the site needs HTTPS for the offline mode.

## Voice

The recordings are in `audio/`, so you only need this when you change a lesson. Install [Pocket TTS](https://github.com/kyutai-labs/pocket-tts) and [ffmpeg](https://ffmpeg.org), then:

```sh
npm run voice           # records what changed
npm run voice -- nl/    # only the Dutch lessons
```

The French and the Japanese in the lessons come from other voices, made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), which runs in Python:

```sh
python3 -m venv kokoro && kokoro/bin/pip install kokoro-onnx 'misaki[ja]'
# put kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx releases in one folder
KOKORO_PYTHON=kokoro/bin/python KOKORO=path/to/that/folder npm run voice -- french japanese
```

`npm run cards` draws the pictures for shared links, the podcast covers and the icons again. It needs Chromium and ffmpeg.

Everything happens on your own computer, without a graphics card. Settings are environment variables:

| Name | Meaning |
| --- | --- |
| `POCKET_TTS` | Path to the program, if it is not on your PATH. Without it, `uvx pocket-tts` is tried too. |
| `KOKORO_PYTHON` | The Python that has `kokoro-onnx`, and `misaki[ja]` for Japanese. Only for lessons with French or Japanese in them. |
| `KOKORO` | The folder with the Kokoro model and its voices. |
| `FFMPEG` | Command for ffmpeg, for example `wsl ffmpeg`. |
| `CHROMIUM` | Command for Chromium, only for `npm run cards`. |
| `VOICE_WORKERS` | How many sentences are recorded at the same time. |

With `npm start`, an English lesson that has no recording yet is spoken live by Pocket TTS. In all other cases the voice of the browser takes over.

## Where things are

| Folder | What |
| --- | --- |
| `content/` | The lessons in Markdown, Dutch in `content/nl/` |
| `audio/` | One MP3 per lesson, and the start time of every sentence |
| `scripts/` | Building, serving, recording, structured data and feeds, and the pronunciation of code and terms |
| `site/` | Player, styles, offline mode, and the voice for the browser |
| `voice-engine/` | How the voice for the browser was made |
| `examples/studyhub/` | The app from the design lessons |

`npm run check` runs the tests and refuses a lesson without an up-to-date recording. See [CONTRIBUTING.md](CONTRIBUTING.md) to add or correct something.

## What was checked

The whole site was tested in Chromium, on a wide screen and at phone width, from a subfolder. Speech recognition listened to every sentence. It got 0.4% of the letters different in English and 2.8% in Dutch, where the voice has more trouble with English terms.

Not tested: a real phone, Safari, Firefox and slow devices. The code examples in the lessons were not compiled.

## Licences

Code under [MIT](LICENSE), lessons and recordings under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The model, the voices and the engine are made by others: see [CREDITS.md](CREDITS.md).
