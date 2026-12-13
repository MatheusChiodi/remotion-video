"""Narração com a SUA voz: clonagem zero-shot com Qwen3-TTS (Apache 2.0) na GPU local.

Usa o faster-qwen3-tts, que captura cada passo de decodificação num CUDA graph:
o Qwen3-TTS padrão fica preso no overhead de CPU (~0,1x tempo real numa RTX 3060).

Cada fala é gerada em N takes; depois o modelo sai da VRAM e cada take é pontuado por
similaridade com a sua voz (ECAPA) e fidelidade ao texto (Whisper). Fica o melhor.

Chamado pelo voiceover.mjs quando o roteiro tem "engine": "clone".
Uso: .tts-env/Scripts/python scripts/clone_tts.py <voiceover.json> <pasta-saida>
Gera <pasta-saida>/<id>.raw.wav para cada fala.
"""

import difflib
import gc
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

os.add_dll_directory(str(Path(torch.__file__).parent / "lib"))
from faster_qwen3_tts import FasterQwen3TTS  # noqa: E402

script = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
out_dir = Path(sys.argv[2])
clone = script.get("clone", {})
ref = str(clone.get("ref", "voice/ref-2.clean.wav"))
ref_text = Path(clone.get("refText", "voice/ref-2.txt")).read_text(encoding="utf-8").strip()
model_id = clone.get("model", "Qwen/Qwen3-TTS-12Hz-1.7B-Base")
takes = int(clone.get("takes", 3))
takes_dir = out_dir / ".takes"
takes_dir.mkdir(parents=True, exist_ok=True)

# ── 1. Geração: N takes por fala ────────────────────────────────────────────
start = time.time()
model = FasterQwen3TTS.from_pretrained(model_id)
print(f"modelo pronto em {time.time() - start:.1f}s", flush=True)

lines = []
for index, line in enumerate(script["lines"]):
    line_id = line.get("id") or f"{index + 1:02d}"
    paths = []
    t0 = time.time()
    for take in range(takes):
        torch.manual_seed(script.get("seed", 7) * 100 + index * 10 + take)
        wavs, sr = model.generate_voice_clone(
            text=line["text"],
            language="Portuguese",
            ref_audio=ref,
            ref_text=ref_text,
            temperature=clone.get("temperature", 0.8),
            top_p=clone.get("topP", 0.9),
            append_silence=False,
        )
        path = takes_dir / f"{line_id}.take{take}.wav"
        sf.write(path, wavs[0], sr)
        paths.append(path)
    lines.append((line_id, line["text"], paths))
    print(f"  {line_id}: {takes} takes em {time.time() - t0:.1f}s", flush=True)

print(f"VRAM pico na geração: {torch.cuda.max_memory_allocated() / 1e9:.1f} GB", flush=True)
del model
gc.collect()
torch.cuda.empty_cache()

# ── 2. Seleção: parecido com você + fiel ao texto ───────────────────────────
from faster_whisper import WhisperModel  # noqa: E402
from speechbrain.inference.speaker import EncoderClassifier  # noqa: E402
from speechbrain.utils.fetching import LocalStrategy  # noqa: E402


def load16k(path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def normalize(text: str) -> str:
    return " ".join(re.sub(r"[^\w\s]", "", text.lower()).split())


encoder = EncoderClassifier.from_hparams(
    source="speechbrain/spkrec-ecapa-voxceleb",
    savedir=str(Path(".tts-env") / "ecapa"),
    run_opts={"device": "cuda"},
    local_strategy=LocalStrategy.COPY,
)
whisper = WhisperModel("small", device="cuda", compute_type="float16")


def embed(path) -> torch.Tensor:
    return encoder.encode_batch(torch.from_numpy(load16k(path)).unsqueeze(0).cuda()).squeeze()


ref_emb = embed(ref)
for line_id, text, paths in lines:
    best = None
    for path in paths:
        sim = torch.nn.functional.cosine_similarity(ref_emb, embed(path), dim=0).item()
        heard = " ".join(s.text for s in whisper.transcribe(load16k(path), language="pt")[0])
        match = difflib.SequenceMatcher(None, normalize(text), normalize(heard)).ratio()
        # Texto errado é pior que timbre um pouco diferente: fidelidade pesa mais
        score = match * 2 + sim
        if best is None or score > best[0]:
            best = (score, path, sim, match)
    _, path, sim, match = best
    data, sr = sf.read(path)
    sf.write(out_dir / f"{line_id}.raw.wav", data, sr)
    print(f"  {line_id}: {path.name}  voz={sim:.2f}  texto={match:.2f}", flush=True)
