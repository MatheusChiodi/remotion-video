"""Recorta as poses da folha personagem/personagem_MChiodi.webp para public/mchiodi/<pose>.png
(PNG transparente: fundo azul removido por flood-fill a partir das bordas + maior componente).
Uso: .tts-env/Scripts/python -I scripts/slice_character.py
Caixas (x0, y0, x1, y1) em pixels da folha 687x1024. Ajuste e rode de novo se cortar errado."""
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SRC = Path("personagem/personagem_MChiodi.webp")
OUT = Path("public/mchiodi")
BOXES = {
    "front": (15, 55, 225, 398),
    "three": (225, 55, 410, 398),
    "side": (395, 55, 520, 398),
    "back": (505, 55, 687, 398),
    "wave": (0, 465, 270, 755),
    "point": (270, 465, 510, 755),
    "chin": (500, 465, 687, 755),
    "think": (20, 735, 265, 1024),
    "shock": (255, 735, 418, 1024),
    "shrug": (406, 735, 687, 1024),
}


def cutout(rgb: Image.Image) -> Image.Image:
    a = np.asarray(rgb).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bgish = (b - r > 18) & (b > 30)  # fundo azul-marinho; pele (r>b), camisa/cabelo (neutros) ficam
    h, w = bgish.shape
    bg = np.zeros_like(bgish)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bgish[y, x] and not bg[y, x]:
                bg[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bgish[y, x] and not bg[y, x]:
                bg[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and bgish[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = True; q.append((ny, nx))
    fg = ~bg
    # maior componente conexo do primeiro plano (descarta restos de poses vizinhas)
    seen = np.zeros_like(fg); best = []; 
    for sy in range(h):
        for sx in range(w):
            if fg[sy, sx] and not seen[sy, sx]:
                comp = []; q = deque([(sy, sx)]); seen[sy, sx] = True
                while q:
                    y, x = q.popleft(); comp.append((y, x))
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and fg[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True; q.append((ny, nx))
                if len(comp) > len(best): best = comp
    mask = np.zeros((h, w), dtype=np.uint8)
    for y, x in best: mask[y, x] = 255
    m = Image.fromarray(mask).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = rgb.convert("RGBA"); out.putalpha(m)
    return out.crop(out.getbbox())


OUT.mkdir(parents=True, exist_ok=True)
sheet = Image.open(SRC).convert("RGB")
for name, box in BOXES.items():
    img = cutout(sheet.crop(box))
    img.save(OUT / f"{name}.png")
    print(name, img.size)
