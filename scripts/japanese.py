"""Says Japanese with Kokoro on this computer. One JSON line in, one JSON line out.

    in   {"text": "食べます", "reading": "たべます", "speed": 0.8}
    out  {"pcm": "<16-bit mono, 24 kHz, base64>", "guessed": "タベマス"}

The dictionary knows where the pitch falls when it sees the kanji. But it can choose another reading than the lesson
shows, such as ashita or asu. Then the reading wins.

japanese-ways.json tells for some phrases which way speech recognition understood best: other signs, another speed,
or the word said once instead of three times.
"""
import base64
import json
import re
import sys
from pathlib import Path

import numpy as np
import pyopenjtalk
from kokoro_onnx import Kokoro
from kokoro_onnx.config import DEFAULT_VOCAB
from misaki import ja

VOICE = sys.argv[3]
RATE = 24_000
WORD = 5  # up to so many syllables it is a word and not a sentence
voice = Kokoro(sys.argv[1], sys.argv[2])
phonemes = ja.JAG2P(version="pyopenjtalk")
ways = json.loads(Path(__file__).with_name("japanese-ways.json").read_text(encoding="utf-8"))

# misaki writes sounds for a newer Kokoro. Version 1.0 learned other signs and silently skips what it does not know:
# every g, ky, gy, by, my and ry was gone, so Tokyo became to-o. These are the signs of misaki's own table for 1.0.
SIGNS = {
    "g": "ɡ", "r": "ɾ", "w": "β", "f": "ɸ", "K": "kᵝ", "G": "ɡᵝ", "ƫ": "tʲ",
    "ᶀ": "bʲ", "ᶁ": "dʲ", "ᶃ": "ɡʲ", "ᶄ": "kʲ", "ᶆ": "mʲ", "ᶈ": "pʲ", "ᶉ": "ɾʲ",
}  # fmt: skip


def signs(text, way=""):
    """The sounds of a text in the signs of Kokoro 1.0. The way "w" keeps the w, "simple" replaces only unknown signs."""
    sounds = phonemes(text)[0]
    # The second half of the answer describes the pitch in signs this voice was not trained on.
    sounds = sounds[: len(sounds) // 2]
    if way == "simple":
        return known("".join(sound if sound in DEFAULT_VOCAB else SIGNS.get(sound, sound) for sound in sounds), text)
    sounds = sounds.replace("hi", "çi").replace("ni", "ɲi")
    sounds = re.sub("([kgbpmrtdvf])i", lambda m: f"{SIGNS.get(m[1], m[1])}ʲi", sounds)
    sounds = re.sub("(?<=[szʦɕʥʨɲçᶀᶁᶃᶄᶆᶈᶉƫ])u", "ɨ", sounds).replace("u", "ɯ")
    sounds = re.sub("z(?=[aeo])", "ʣ", sounds)
    sounds = "".join(sound if way == sound else SIGNS.get(sound, sound) for sound in sounds)
    # The n at the end of a syllable takes the shape of what follows.
    for before, nasal in (("mpb", "m"), ("kɡ", "ŋ"), ("ɲʨʥ", "ɲ"), ("ntdɾz", "n")):
        sounds = re.sub(f"ɴ(?=[{before}])", nasal, sounds)
    return known(sounds, text)


def known(sounds, text):
    unknown = set(sounds) - set(DEFAULT_VOCAB)
    if unknown:
        raise ValueError(f"The voice does not know {unknown} in {text}")
    return sounds


def silences(sound):
    """The silences inside the sound, as (start, end) in samples, and where the sound itself starts and ends."""
    step = RATE // 100
    loud = np.array([np.abs(sound[i : i + step]).max() for i in range(0, len(sound) - step, step)])
    on = np.flatnonzero(loud > 0.02)
    return [(a * step, b * step) for a, b in zip(on, on[1:]) if b - a > 3], on[0] * step, (on[-1] + 1) * step


def say(sounds, speed):
    return voice.create(sounds, voice=VOICE, speed=speed, is_phonemes=True)[0]


def say_word(sounds, speed):
    """This model mumbles a word on its own. So it says the word three times, and the one in the middle is used."""
    best, word = 0.25, None
    for mark in (".", "!"):
        sound = say(f"{mark} ".join([sounds] * 3) + mark, speed)
        gaps, start, end = silences(sound)
        # A word can hold a silence too. The right two silences leave three parts of equal length.
        for i, a in enumerate(gaps):
            for b in gaps[i + 1 :]:
                lengths = [a[0] - start, b[0] - a[1], end - b[1]]
                uneven = np.std(lengths) / np.mean(lengths)
                if uneven < best:
                    best, word = uneven, sound[max(0, a[1] - RATE // 25) : b[0] + RATE // 20]
    return say(sounds, speed) if word is None else word


def heard(text):
    """How it sounds, in katakana, so that two ways of writing can be compared."""
    kana = pyopenjtalk.g2p(text, kana=True)
    return re.sub(r"[^ァ-ヶー]", "", kana)


def in_way(text, way, speed):
    sounds, speed = signs(text, way.get("signs", "")), speed * way.get("speed", 1)
    short = len(re.sub("[ァィゥェォャュョ]", "", heard(text))) <= WORD
    return say_word(sounds, 0.9 * speed) if short and not way.get("once") else say(sounds, speed)


for line in sys.stdin:
    job = json.loads(line)
    text, reading = job["text"], job["reading"]
    guessed = heard(text)
    if guessed != heard(reading):
        text = reading
    sound = in_way(text, ways.get(reading, {}), job["speed"])
    pcm = (np.clip(sound, -1, 1) * 32767).astype("<i2").tobytes()
    print(json.dumps({"pcm": base64.b64encode(pcm).decode(), "guessed": guessed, "said": text}), flush=True)
