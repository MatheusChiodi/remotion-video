"""Texturas de bloco 16x16 procedurais (estilo voxel genérico) para public/tiktok-mchiodi/tex/.
Uso: .tts-env/Scripts/python -I scripts/voxel_textures.py"""
from pathlib import Path
import random
from PIL import Image

OUT = Path("public/tiktok-mchiodi/tex")
OUT.mkdir(parents=True, exist_ok=True)
rng = random.Random(7)

def noise(pal, name, weights=None):
    im = Image.new("RGB", (16, 16))
    for y in range(16):
        for x in range(16):
            im.putpixel((x, y), rng.choices(pal, weights=weights)[0])
    im.save(OUT / f"{name}.png")
    return im

hex2 = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
P = lambda *hs: [hex2(h) for h in hs]

noise(P("#5fbf3f", "#4fa834", "#6fd04a", "#3f8f2a"), "grass_top", [4, 3, 2, 1])
dirt = P("#8a5a3b", "#7a4e33", "#9b6a47", "#6b432c")
noise(dirt, "dirt", [4, 3, 2, 1])
side = noise(dirt, "grass_side", [4, 3, 2, 1])
g = P("#5fbf3f", "#4fa834", "#6fd04a")
for x in range(16):
    depth = 3 + rng.randint(0, 2)
    for y in range(depth):
        side.putpixel((x, y), rng.choice(g))
side.save(OUT / "grass_side.png")
noise(P("#8c8f99", "#7a7d86", "#9da0aa", "#6c6f78"), "stone", [4, 3, 2, 1])
# madeira (tábuas)
wood = Image.new("RGB", (16, 16))
for y in range(16):
    for x in range(16):
        base = rng.choice(P("#a8763f", "#9a6a37", "#b5824a"))
        if y % 4 == 3:
            base = hex2("#6e4823")
        wood.putpixel((x, y), base)
wood.save(OUT / "wood.png")
# baú
chest = wood.copy()
for x in range(16):
    chest.putpixel((x, 6), hex2("#3b2612"))
for y in range(5, 10):
    for x in range(7, 9):
        chest.putpixel((x, y), hex2("#d9d9e0"))
chest.save(OUT / "chest.png")
# bloco explosivo genérico (vermelho com faixa)
boom = Image.new("RGB", (16, 16))
for y in range(16):
    for x in range(16):
        c = rng.choice(P("#d8352f", "#c22b26", "#e8463f"))
        if 6 <= y <= 9:
            c = rng.choice(P("#f2f2f2", "#dcdcdc"))
        boom.putpixel((x, y), c)
boom.save(OUT / "boom.png")
noise(P("#ff4a3d", "#d8251c", "#ff7a5a"), "redstone", [3, 2, 1])
noise(P("#38e0ff", "#1fb6d8", "#7ff0ff", "#159ab8"), "neon", [4, 3, 2, 1])
noise(P("#ffd24a", "#f2b632", "#ffe27a", "#d89a1f"), "gold", [4, 3, 2, 1])
noise(P("#b05cff", "#9440e6", "#c88aff", "#7a2fcc"), "magic", [4, 3, 2, 1])
noise(P("#2b2f3a", "#232733", "#343948"), "obsidian", [3, 2, 1])
print(sorted(p.name for p in OUT.iterdir()))
