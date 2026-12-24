"""Says French with Kokoro on this computer. One JSON line in, one JSON line out.

    in   {"text": "Bonjour, madame.", "speed": 0.9}
    out  {"pcm": "<16-bit mono, 24 kHz, base64>", "said": "Bonjour, madame."}
"""
import base64
import json
import sys

import numpy as np
from kokoro_onnx import Kokoro

voice = Kokoro(sys.argv[1], sys.argv[2])

for line in sys.stdin:
    job = json.loads(line)
    text = job["text"]
    # A loose word needs a full stop, or it sounds as if the rest of the sentence is still to come.
    sound, _ = voice.create(text if text[-1] in ".?!" else f"{text}.", voice=sys.argv[3], speed=job["speed"], lang="fr-fr")
    pcm = (np.clip(sound, -1, 1) * 32767).astype("<i2").tobytes()
    print(json.dumps({"pcm": base64.b64encode(pcm).decode(), "said": text}), flush=True)
