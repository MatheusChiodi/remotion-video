"""Início real (em segundos) de cada palavra da legenda, medido no WAV com Whisper.
Uso: .tts-env/Scripts/python -I scripts/word_times.py <nome>
Lê public/voiceover/<nome>/manifest.json e grava public/voiceover/<nome>/words.json {id: [inicio, ..]}.
Palavra que o Whisper ouviu diferente recebe um tempo interpolado entre as vizinhas."""
import difflib
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

name = sys.argv[1]
d = Path("public/voiceover") / name
manifest = json.loads((d / "manifest.json").read_text(encoding="utf-8"))
model = WhisperModel("small", device="cpu", compute_type="int8")


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if not unicodedata.combining(c)))


def load16k(path: Path) -> np.ndarray:
    cmd = ["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).copy()


def weight(s: str) -> float:
    return len(norm(s)) + 1.5


out = {}
for line in manifest["lines"]:
    caption = line.get("caption", line["text"]).split()
    segments, _ = model.transcribe(load16k(d / Path(line["file"]).name), language="pt", word_timestamps=True)
    heard = [w for s in segments for w in s.words]
    starts: list[float | None] = [None] * len(caption)
    matcher = difflib.SequenceMatcher(None, [norm(w) for w in caption], [norm(w.word) for w in heard], autojunk=False)
    for a, b, size in matcher.get_matching_blocks():
        for k in range(size):
            starts[a + k] = heard[b + k].start
    hits = sum(s is not None for s in starts)
    starts[0] = 0.0
    # preenche os buracos na proporção do tamanho das palavras
    anchors = [i for i, s in enumerate(starts) if s is not None] + [len(caption)]
    for i, j in zip(anchors, anchors[1:]):
        t0 = starts[i]
        t1 = starts[j] if j < len(caption) else line["durationSec"]
        total = sum(weight(w) for w in caption[i:j])
        acc = 0.0
        for k in range(i, j):
            starts[k] = t0 + (t1 - t0) * acc / total
            acc += weight(caption[k])
    out[line["id"]] = [round(s, 3) for s in starts]
    print(f"{line['id']}: {hits}/{len(caption)} palavras medidas", flush=True)

(d / "words.json").write_text(json.dumps(out), encoding="utf-8")
