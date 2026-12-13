"""Escolhe os trechos mais limpos da sua fala para servir de referência de clonagem.

Uso: .tts-env/Scripts/python scripts/voice_ref.py <pasta-com-wavs> [quantos=3]
Saída: voice/ref-N.wav (24 kHz mono) + voice/ref-N.txt (transcrição exata)
"""

import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import torch

# CTranslate2 procura cuBLAS 12 no PATH; o torch cu128 já traz essas DLLs
os.add_dll_directory(str(Path(torch.__file__).parent / "lib"))
from faster_whisper import WhisperModel  # noqa: E402

SRC = Path(sys.argv[1])
TOP = int(sys.argv[2]) if len(sys.argv) > 2 else 3
OUT = Path("voice")
MIN_SEC, MAX_SEC = 8.0, 14.0
SR = 16000


def load_mono(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32)


def rms_db(x: np.ndarray) -> float:
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-9)


model = WhisperModel("small", device="cuda", compute_type="float16")
candidates = []

for wav in sorted(SRC.glob("*.wav")):
    audio = load_mono(wav)
    segments, _ = model.transcribe(audio, language="pt", word_timestamps=True, vad_filter=True)
    words = [w for s in segments for w in (s.words or [])]
    print(f"{wav.name}: {len(words)} palavras")

    # Janelas de frases inteiras: começam e terminam em pontuação final
    for i, first in enumerate(words):
        if i > 0 and not words[i - 1].word.strip().endswith((".", "!", "?")):
            continue
        for j in range(i, len(words)):
            last = words[j]
            dur = last.end - first.start
            if dur > MAX_SEC:
                break
            if dur < MIN_SEC or not last.word.strip().endswith((".", "!", "?")):
                continue
            span = words[i : j + 1]
            # Ruído de fundo = energia nas micropausas entre palavras (música aparece aqui)
            gaps = [
                audio[int(a.end * SR) : int(b.start * SR)]
                for a, b in zip(span, span[1:])
                if b.start - a.end > 0.12
            ]
            floor = max((rms_db(g) for g in gaps), default=-60.0)
            speech = rms_db(audio[int(first.start * SR) : int(last.end * SR)])
            conf = float(np.mean([w.probability for w in span]))
            score = (speech - floor) + conf * 20
            text = "".join(w.word for w in span).strip()
            candidates.append((score, wav, first.start, last.end, text, speech - floor, conf))

candidates.sort(key=lambda c: c[0], reverse=True)
OUT.mkdir(exist_ok=True)
picked: list[tuple] = []
for c in candidates:
    # Evita trechos sobrepostos
    if any(p[1] == c[1] and not (c[3] <= p[2] or c[2] >= p[3]) for p in picked):
        continue
    picked.append(c)
    if len(picked) == TOP:
        break

for n, (score, wav, start, end, text, snr, conf) in enumerate(picked, 1):
    dest = OUT / f"ref-{n}.wav"
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-ss", f"{start - 0.08:.2f}", "-to", f"{end + 0.25:.2f}",
            "-i", str(wav), "-ac", "1", "-ar", "24000",
            "-af", "highpass=f=60,afade=t=in:d=0.05,loudnorm=I=-18:TP=-2",
            str(dest),
        ],
        check=True,
    )
    (OUT / f"ref-{n}.txt").write_text(text, encoding="utf-8")
    print(f"ref-{n}: {wav.name} {start:.1f}-{end:.1f}s  SNR~{snr:.0f}dB  conf={conf:.2f}\n  {text}")
