"""Extrai os sprites pixel art do Chio de personagem/Chio.html para src/Chio/sprites.ts.

O Chio.html é um bundle de 2 níveis (manifest base64+gzip -> páginas -> template HTML).
Cada pose é um <svg> com <rect> numa grade 28x28. Saída: paleta + lista de retângulos por pose.

Uso: python scripts/extract_chio.py
"""
import base64
import gzip
import json
import re
import unicodedata
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "personagem" / "Chio.html"
OUT = ROOT / "src" / "Chio" / "sprites.ts"


def unpack(html: str) -> list[tuple[str, bytes]]:
    m = re.search(r'<script type="__bundler/manifest">(.*?)</script>', html, re.S)
    manifest = json.loads(m.group(1))
    out = []
    for key, v in manifest.items():
        raw = base64.b64decode(v["data"])
        if v.get("compressed"):
            try:
                raw = gzip.decompress(raw)
            except OSError:
                raw = zlib.decompress(raw, -15)
        out.append((v["mime"], raw))
    return out


def template(html: str) -> str:
    m = re.search(r'<script type="__bundler/template">(.*?)</script>', html, re.S)
    return json.loads(m.group(1))


def slug(label: str) -> str:
    s = unicodedata.normalize("NFD", label).encode("ascii", "ignore").decode()
    return s.lower()


# rótulo da prancha -> (nome da animação, é cabeça recortada)
NAMES = [
    (r"^chio andando, quadro (\d+)$", "walk"),
    (r"^chio respirando, quadro (\d+)$", "idle"),
    (r"^chio falando, quadro (\d+)$", "talk"),
    (r"^chio acenando, quadro (\d+)$", "wave"),
    (r"^chio comemorando, quadro (\d+)$", "celebrate"),
    (r"^chio pensando, quadro (\d+)$", "pondering"),
    (r"^chio girando, quadro (\d+)$", "spin"),
    (r"^chio bug!, quadro (\d+)$", "bug"),
]
SINGLE = {
    "chio frente": "front",
    "chio 3/4 direita": "q34r",
    "chio perfil direito": "sideR",
    "chio costas": "back",
    "chio perfil esquerdo": "sideL",
    "chio 3/4 esquerda": "q34l",
    "chio apontando para o codigo": "pointCode",
    "chio explicando": "explain",
    "chio apontando": "point",
    "chio joinha": "thumbs",
    "chio pensando": "think",
    "chio maos na cintura": "hips",
    "chio comemorando": "cheer",
    "chio nao sei": "shrug",
    "chio facepalm": "facepalm",
    "chio olha isso!": "look",
}
FACES = {
    "neutro": "neutral", "feliz": "happy", "rindo": "laugh", "triste": "sad", "bravo": "angry",
    "surpreso": "surprised", "apaixonado": "love", "pensando": "thinking", "cetico": "skeptic",
    "piscadinha": "wink", "dormindo": "sleep", "erro": "error", "carregando": "loading",
    "confuso": "confused", "determinado": "determined", "glitch": "glitch",
}


def main() -> None:
    outer = SRC.read_text(encoding="utf-8")
    pages = [raw.decode("utf-8") for mime, raw in unpack(outer) if mime == "text/html"]
    palette: list[str] = []
    sprites: dict[str, list[list[int]]] = {}
    for page in pages:
        tpl = template(page)
        for m in re.finditer(r"<svg([^>]*)>(.*?)</svg>", tpl, re.S):
            attrs, body = m.group(1), m.group(2)
            lab = re.search(r'aria-label="([^"]*)"', attrs)
            vb = re.search(r'view-box="([^"]*)"', attrs)
            if not lab or not vb or body.count("<rect") < 5:
                continue
            label = slug(lab.group(1))
            name = None
            if vb.group(1) == "5 2 18 18":
                key = label.replace("chio ", "", 1)
                if key in FACES:
                    name = "face_" + FACES[key]
            else:
                for pat, base in NAMES:
                    mm = re.match(pat, label)
                    if mm:
                        name = f"{base}{int(mm.group(1))}"
                        break
                else:
                    name = SINGLE.get(label)
            if not name or name in sprites:
                continue
            rects = []
            for r in re.finditer(r"<rect([^>]*)>", body):
                a = dict(re.findall(r'([a-z-]+)="([^"]*)"', r.group(1)))
                fill = a.get("fill", "#000000").lower()
                if fill not in palette:
                    palette.append(fill)
                rects.append([int(a["x"]), int(a["y"]), int(a["width"]), int(a["height"]), palette.index(fill)])
            sprites[name] = rects

    OUT.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "// Gerado por scripts/extract_chio.py a partir de personagem/Chio.html. Não editar à mão.",
        "// Cada retângulo: [x, y, w, h, índice na paleta], grade 28x28.",
        "export type Rect = [number, number, number, number, number];",
        f"export const PALETTE = {json.dumps(palette)} as const;",
        "export const SPRITES: Record<string, Rect[]> = {",
    ]
    for k, v in sprites.items():
        lines.append(f"  {json.dumps(k)}: {json.dumps(v, separators=(',', ':'))},")
    lines.append("};")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(sprites)} sprites, {len(palette)} cores -> {OUT.relative_to(ROOT)}")
    print(" ".join(sprites))


if __name__ == "__main__":
    main()
