"""Envelope de amplitude (0..1, 1 valor por frame a 30 fps) de cada fala da narração.
Uso: .tts-env/Scripts/python -I scripts/audio_envelope.py <nome>
Lê public/voiceover/<nome>/manifest.json e grava public/voiceover/<nome>/envelope.json {id: [..]}."""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

name = sys.argv[1]
d = Path("public/voiceover") / name
manifest = json.loads((d / "manifest.json").read_text(encoding="utf-8"))
FPS = 30
out = {}
for line in manifest["lines"]:
    data, sr = sf.read(d / Path(line["file"]).name, dtype="float32")
    if data.ndim > 1:
        data = data.mean(axis=1)
    hop = sr // FPS
    n = len(data) // hop
    rms = np.sqrt((data[: n * hop].reshape(n, hop) ** 2).mean(axis=1))
    peak = np.percentile(rms, 95) or 1.0
    env = np.clip(rms / peak, 0, 1)
    # suaviza (média móvel de 3 frames) e arredonda
    env = np.convolve(env, np.ones(3) / 3, mode="same")
    out[line["id"]] = [round(float(x), 3) for x in env]
(d / "envelope.json").write_text(json.dumps(out), encoding="utf-8")
print("envelope", {k: len(v) for k, v in out.items()})
