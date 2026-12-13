"""Mede quão parecida com a sua voz e quão inteligível está cada fala gerada.

Uso: .tts-env/Scripts/python scripts/voice_eval.py <voz-referencia.wav> <wav> [<wav> ...]
- sim: cosseno entre embeddings ECAPA (mesma pessoa costuma ficar acima de ~0,6)
- texto: o que o Whisper entende do áudio
"""

import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import torch

os.add_dll_directory(str(Path(torch.__file__).parent / "lib"))
from faster_whisper import WhisperModel  # noqa: E402
from speechbrain.inference.speaker import EncoderClassifier  # noqa: E402
from speechbrain.utils.fetching import LocalStrategy  # noqa: E402


def load(path: str, sr: int = 16000) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


encoder = EncoderClassifier.from_hparams(
    source="speechbrain/spkrec-ecapa-voxceleb",
    savedir=str(Path(".tts-env") / "ecapa"),
    run_opts={"device": "cuda"},
    # Windows sem modo desenvolvedor não cria symlinks
    local_strategy=LocalStrategy.COPY,
)
whisper = WhisperModel("small", device="cuda", compute_type="float16")


def embed(path: str) -> torch.Tensor:
    wav = torch.from_numpy(load(path)).unsqueeze(0).cuda()
    return encoder.encode_batch(wav).squeeze()


reference = embed(sys.argv[1])
for path in sys.argv[2:]:
    sim = torch.nn.functional.cosine_similarity(reference, embed(path), dim=0).item()
    segments, _ = whisper.transcribe(load(path), language="pt")
    text = " ".join(s.text.strip() for s in segments)
    print(f"{Path(path).parent.name}/{Path(path).name}  sim={sim:.2f}\n  {text}")
