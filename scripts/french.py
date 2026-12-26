"""Says French with Kokoro on this computer. One JSON line in, one JSON line out.

Very short phrases come out mumbled. For those, french-ways.json tells which way speech recognition understood best:
another speed, or a few words in front that are cut off again at the pause.

    in   {"text": "Bonjour, madame.", "speed": 0.9}
    out  {"pcm": "<16-bit mono, 24 kHz, base64>", "said": "Bonjour, madame."}
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

voice = Kokoro(sys.argv[1], sys.argv[2])
ways = json.loads(Path(__file__).with_name("french-ways.json").read_text(encoding="utf-8"))


def after_lead(sound):
    """What comes after the first long pause, with a breath of silence in front."""
    step = 240
    loud = np.array([np.abs(sound[i : i + step]).max() for i in range(0, len(sound) - step, step)])
    on = np.flatnonzero(loud > 0.02)
    gaps = [(a, b) for a, b in zip(on, on[1:]) if b - a > 8][:2]
    start = max(gaps, key=lambda gap: gap[1] - gap[0])[1]
    return sound[max(0, start * step - 960) :]


for line in sys.stdin:
    job = json.loads(line)
    text = job["text"]
    # A loose word needs a full stop, or it sounds as if the rest of the sentence is still to come.
    way = ways.get(text, {})
    spoken = way.get("say", text)
    said = spoken if spoken[-1] in ".?!" else f"{spoken}."
    if way.get("lead"):
        said = f"{way['lead']} {said[0].upper()}{said[1:]}"
    sound, _ = voice.create(said, voice=sys.argv[3], speed=way.get("speed", job["speed"]), lang="fr-fr")
    if way.get("lead"):
        sound = after_lead(sound)
    pcm = (np.clip(sound, -1, 1) * 32767).astype("<i2").tobytes()
    print(json.dumps({"pcm": base64.b64encode(pcm).decode(), "said": text}), flush=True)
