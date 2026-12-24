# Licences and credits

| What | Licence |
| --- | --- |
| The code, including `examples/studyhub` | [MIT](LICENSE) |
| The lessons in `content/` and the recordings in `audio/` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Lukas Bohez |
| The model and the voices in `site/voice/model/` | CC BY 4.0 and CC0, see below |
| The engine in `site/voice/engine*` | MIT or Apache 2.0, see [LICENSES.txt](site/voice/LICENSES.txt) |

Use the lessons where you like, also commercially, as long as you name the author and say what you changed.

## Voices

The recordings are made with [Pocket TTS](https://github.com/kyutai-labs/pocket-tts) by [Kyutai](https://kyutai.org), CC BY 4.0, and the French and Japanese in them with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad, Apache 2.0. No person read these lessons.

- **English lessons:** George, from the [VCTK Corpus](https://doi.org/10.7488/ds/2645) of the University of Edinburgh, speaker p315, CC BY 4.0.
- **Dutch lessons:** Daan, one of the Dutch voices Kyutai shares with the model, CC BY 4.0.
- **French:** the voice `ff_siwis` of Kokoro, based on the [SIWIS French Speech Synthesis Database](https://datashare.ed.ac.uk/handle/10283/2353) of the University of Edinburgh, CC BY 4.0.
- **Japanese:** the voice `jf_tebukuro` of Kokoro, based on a recording of [Tebukuro o kai ni](https://github.com/koniwa/koniwa/blob/master/source/tnc/tnc__tebukurowokaini.txt) from the [Koniwa](https://github.com/koniwa/koniwa) corpus, CC BY 3.0.
- **Voice page:** George and Vera (VCTK p315 and p229, CC BY 4.0), Alba (Alba MacKenna, CC BY 4.0), Bill and Caro (Voice-Zero, from LibriVox, CC0). The model is `english_18m_2026-10`, made smaller for the web: without the voice encoder, and with less precise numbers.

Kyutai asks everyone not to use the model to imitate somebody without permission, to mislead people or to harass anyone. That also holds for whoever copies the voice page.

## Engine

The voice page runs on [xn-ptts](https://github.com/gradium-ai/xn-ptts) by Gradium, in the [version by Gabriel de Marmiesse](https://github.com/gabrieldemarmiesse/xn-ptts).
