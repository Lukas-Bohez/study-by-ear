# The voice that runs in the browser

`site/voice/` holds a complete text to speech engine: 24.6 MB of model and about 1 MB of code. You do not have to build anything to use it. Copy the folder to a web server and follow the example on the voice page. This file describes how it was made.

## Model

`english_18m_2026-10` of [Pocket TTS](https://github.com/kyutai-labs/pocket-tts), from [kyutai/pocket-tts-without-voice-cloning](https://huggingface.co/kyutai/pocket-tts-without-voice-cloning), revision `0fc18535ef60b43603130f82832a2b6dbbe6b04b`.

Download `model.safetensors`, `tokenizer.json` and the voices you want into one folder, with the voices in `voices/`. Then:

```sh
node voice-engine/convert.mjs <that folder> site/voice/model
```

This drops the voice encoder, so the page cannot clone a voice, and stores the numbers with less precision. The download goes from 111.7 to 24.6 MB.

## Engine

[gabrieldemarmiesse/xn-ptts](https://github.com/gabrieldemarmiesse/xn-ptts), revision `7efa26973f81bba42cf2ace8da2c1eb9b605d54d`. You need Rust with the target `wasm32-unknown-unknown`, and `wasm-bindgen-cli` 0.2.120.

```sh
cargo build --release -p ptts-wasm --target wasm32-unknown-unknown
wasm-bindgen --target web --remove-name-section --remove-producers-section --no-typescript --out-name engine --out-dir out target/wasm32-unknown-unknown/release/ptts_wasm.wasm
```

That gives `engine.js` and `engine_bg.wasm`, which use relaxed SIMD. For browsers without it, build a second time and keep only the wasm file, as `engine_simd_bg.wasm`:

```sh
RUSTFLAGS='-C target-feature=+simd128 --cfg getrandom_backend="wasm_js"' cargo build --release -p ptts-wasm --target wasm32-unknown-unknown
```

After a new build, renew the list of licences:

```sh
node voice-engine/licences.mjs <xn-ptts folder> > site/voice/LICENSES.txt
```

## Not tested

The second build was only tested in Chromium, by forcing it. It has not been tried on an iPhone, in Safari or in Firefox.
