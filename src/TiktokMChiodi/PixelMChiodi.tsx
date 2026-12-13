import { useMemo } from "react";

/**
 * MChiodi em pixel art, montado em tempo real: cabeça/tronco em bitmap (metade espelhada)
 * + braços e pernas paramétricos (ângulos por pose) → anima andar, acenar, apontar, pular, digitar…
 * Grade 32 x 52. Renderizado como SVG com crispEdges; escala inteira.
 */

export type PixelPose =
  | "idle" | "wave" | "point" | "think" | "shrug" | "shock" | "walk" | "jump" | "type" | "celebrate";

const PAL: Record<string, string> = {
  k: "#1b1530", // contorno
  H: "#2a2420", // cabelo
  h: "#4a3d36", // brilho do cabelo
  f: "#6b5648", // degradê (fade) lateral
  S: "#f3b98c", // pele
  s: "#d99a6c", // sombra da pele
  B: "#2a201b", // bigode
  b: "#6a5446", // barba rala
  G: "#101015", // armação dos óculos
  W: "#ffffff", // olho
  P: "#16121e", // pupila
  M: "#7a2230", // boca
  T: "#1e1e24", // camiseta
  t: "#34343e", // dobra da camiseta
  C: "#cfd3dd", // corrente/plaquinha
  J: "#2c3e66", // jeans
  j: "#22305a", // jeans sombra
  X: "#ececf2", // tênis
  x: "#9aa3b5", // sola
  R: "#0f0f14", // relógio
  O: "#111111", // alargador
  L: "#7fd3ff", // reflexo da lente
};

const W = 32;
const H = 52;

// Metade esquerda (16 colunas); a direita é espelhada.
const HALF = [
  "...........k.kkk", // 0
  "..........kHkHHH",
  "........kkHHHHHH",
  ".......kHHHHHHhH",
  "......kHHHHhHHHH",
  "......kHHHHHHHHH", // 5
  ".....kfHHHHHHHHH",
  ".....kffHHHHHHHH",
  ".....kfSSSSSSSSS",
  ".....kfSSHHHHSSS",
  "....kSSGGGGGGGGG", // 10
  "...kSSSGLWWWWWGS",
  "...kSSSGWWWPPWGS",
  "...kSSSGWWWPPWGS",
  "....kSSGGGGGGGGS",
  "....kSSSSSSSSSsS", // 15
  "....kbSSSSSSSSSB",
  "....kbbSSBBBBBBB",
  "....kbbbbSbbbMMM",
  ".....kbbbbbbbbbb",
  "......kbbbbbbbbb", // 20
  ".......kkbbbbbbb",
  ".........kkkSSSS",
  "......kkkkTTTSSS",
  ".....kTTTTTTTCTT",
  "....kTTTTTTTTTCT", // 25
  "....kTTTTTTTTTTC",
  "....kTTTTTTTTTTC",
  "....kTTtTTTTTTTC",
  "....kTTtTTTTTTTT",
  "....kTTTTTTTTTTT", // 30
  "....kTTTTTTTTTTT",
  ".....kTTTTTTTTTT",
  ".....kTTTTTTTTTT",
  ".....kJJJJJJJJJJ",
  ".....kJJJJJJJJJJ", // 35
];

type Grid = string[][];

const baseGrid = (): Grid => {
  const g: Grid = Array.from({ length: H }, () => Array(W).fill("."));
  HALF.forEach((row, y) => {
    [...row].forEach((c, x) => {
      g[y][x] = c;
      g[y][W - 1 - x] = c;
    });
  });
  // assimetrias: alargador na orelha esquerda, mecha do cabelo
  g[14][3] = "O";
  g[15][4] = "O";
  g[2][20] = "k";
  g[1][19] = "H";
  // reflexo só na lente esquerda: tira o da direita
  g[11][W - 1 - 8] = "W";
  return g;
};

type Face = { blink: boolean; mouth: "closed" | "open" | "wide" | "smile"; look: number; brow: "normal" | "up" | "angry" };

const applyFace = (g: Grid, face: Face) => {
  // pupilas (olhar: -1 esquerda … 1 direita)
  for (const [lx] of [[8], [W - 1 - 13]]) {
    for (let y = 11; y <= 13; y++) for (let x = lx; x < lx + 6; x++) if (g[y][x] === "P") g[y][x] = "W";
    if (face.blink) {
      for (let y = 11; y <= 13; y++) for (let x = lx; x < lx + 6; x++) g[y][x] = y === 12 ? "P" : "S";
      continue;
    }
    const px = lx + 2 + Math.round(face.look);
    g[12][px] = "P"; g[12][px + 1] = "P"; g[13][px] = "P"; g[13][px + 1] = "P";
  }
  // sobrancelhas
  if (face.brow !== "normal") {
    for (const x0 of [9, W - 1 - 12]) for (let x = x0; x < x0 + 4; x++) g[9][x] = "S";
    if (face.brow === "up") {
      for (const x0 of [9, W - 1 - 12]) for (let x = x0; x < x0 + 4; x++) g[8][x] = "H";
    } else {
      g[9][9] = "H"; g[9][10] = "H"; g[10][11] = "H"; g[10][12] = "H";
      g[9][W - 1 - 9] = "H"; g[9][W - 1 - 10] = "H"; g[10][W - 1 - 11] = "H"; g[10][W - 1 - 12] = "H";
    }
  }
  // boca
  const mx0 = 13;
  const mx1 = W - 1 - 13;
  if (face.mouth === "open" || face.mouth === "wide") {
    for (let x = mx0; x <= mx1; x++) g[19][x] = "M";
    if (face.mouth === "wide") for (let x = mx0 + 1; x < mx1; x++) g[20][x] = "M";
    g[18][mx0] = "W"; g[18][mx1] = "W";
  } else if (face.mouth === "smile") {
    g[18][mx0 - 1] = "M"; g[18][mx1 + 1] = "M";
    for (let x = mx0; x <= mx1; x++) g[18][x] = "W";
    for (let x = mx0; x <= mx1; x++) g[19][x] = "M";
  }
};

type V = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;

/** Carimba um segmento grosso. `fill(x,y)` recebe a cor por posição ao longo (t 0..1). */
const stroke = (cells: Map<string, string>, a: V, b: V, r: number, color: (t: number) => string) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const steps = Math.max(1, Math.ceil(len * 3));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r + 0.6) continue;
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        cells.set(`${x},${y}`, color(t));
      }
  }
};

type Limb = { up: number; fore: number; hand?: "open" | "fist" | "point" };
type PoseDef = { L: Limb; R: Limb; legs: "stand" | "walk" | "jump" | "wide"; face: Partial<Face>; lift?: number };

const POSES: Record<PixelPose, (f: number) => PoseDef> = {
  idle: (f) => ({ L: { up: 10, fore: 6 + Math.sin(f / 14) * 3 }, R: { up: 10, fore: 6 + Math.sin(f / 14 + 1) * 3 }, legs: "stand", face: {} }),
  wave: (f) => ({ L: { up: 10, fore: 6 }, R: { up: 135, fore: 170 + Math.sin(f / 3) * 28, hand: "open" }, legs: "stand", face: { mouth: "smile", brow: "up" } }),
  point: () => ({ L: { up: 10, fore: 6 }, R: { up: 115, fore: 178, hand: "point" }, legs: "stand", face: { brow: "up" } }),
  think: (f) => ({ L: { up: 12, fore: -60 }, R: { up: 25, fore: -150, hand: "fist" }, legs: "stand", face: { look: 1 + Math.round(Math.sin(f / 20)), brow: "angry" } }),
  shrug: () => ({ L: { up: 55, fore: 130, hand: "open" }, R: { up: 55, fore: 130, hand: "open" }, legs: "wide", face: { mouth: "smile", brow: "up" }, lift: 1 }),
  shock: () => ({ L: { up: 30, fore: -160, hand: "open" }, R: { up: 30, fore: -160, hand: "open" }, legs: "wide", face: { mouth: "wide", brow: "up" } }),
  walk: (f) => {
    const s = Math.sin(f / 4);
    return { L: { up: 4 + s * 26, fore: 10 + s * 20 }, R: { up: 4 - s * 26, fore: 10 - s * 20 }, legs: "walk", face: {} };
  },
  jump: () => ({ L: { up: 150, fore: 165, hand: "fist" }, R: { up: 150, fore: 165, hand: "fist" }, legs: "jump", face: { mouth: "smile", brow: "up" } }),
  type: (f) => ({
    L: { up: 25, fore: -95 + Math.sin(f * 1.3) * 10 },
    R: { up: 25, fore: -95 + Math.cos(f * 1.1) * 10 },
    legs: "stand",
    face: { look: 0, brow: "normal" },
  }),
  celebrate: (f) => ({
    L: { up: 150 + Math.sin(f / 3) * 15, fore: 170, hand: "fist" },
    R: { up: 150 - Math.sin(f / 3) * 15, fore: 170, hand: "fist" },
    legs: "wide",
    face: { mouth: "wide", brow: "up" },
  }),
};

const SHOULDER_L: V = [6, 25];
const SHOULDER_R: V = [W - 7, 25];
const UP = 7.5;
const FORE = 7;

const addArm = (cells: Map<string, string>, shoulder: V, side: -1 | 1, limb: Limb, watch: boolean) => {
  const d1: V = [Math.sin(rad(limb.up)) * side, Math.cos(rad(limb.up))];
  const elbow: V = [shoulder[0] + d1[0] * UP, shoulder[1] + d1[1] * UP];
  const d2: V = [Math.sin(rad(limb.fore)) * side, Math.cos(rad(limb.fore))];
  const wrist: V = [elbow[0] + d2[0] * FORE, elbow[1] + d2[1] * FORE];
  stroke(cells, shoulder, elbow, 2, (t) => (t < 0.5 ? "T" : "S"));
  stroke(cells, elbow, wrist, 2, (t) => (watch && t > 0.72 ? "R" : "S"));
  const hand: V = [wrist[0] + d2[0] * 2, wrist[1] + d2[1] * 2];
  stroke(cells, wrist, hand, 2, () => "S");
  if (limb.hand === "point") {
    const tip: V = [hand[0] + d2[0] * 4, hand[1] + d2[1] * 4];
    stroke(cells, hand, tip, 0.8, () => "S");
  } else if (limb.hand === "open") {
    const nx = -d2[1];
    const ny = d2[0];
    for (const o of [-2, 0, 2]) {
      const base: V = [hand[0] + nx * o, hand[1] + ny * o];
      stroke(cells, base, [base[0] + d2[0] * 3, base[1] + d2[1] * 3], 0.6, () => "S");
    }
  }
};

const addLegs = (cells: Map<string, string>, legs: PoseDef["legs"], f: number) => {
  const hipL: V = [11, 36];
  const hipR: V = [W - 12, 36];
  let footL: V = [10, 47];
  let footR: V = [W - 11, 47];
  if (legs === "walk") {
    const s = Math.sin(f / 4);
    footL = [11 + s * 4, 47 - Math.max(0, s) * 2];
    footR = [W - 12 - s * 4, 47 - Math.max(0, -s) * 2];
  } else if (legs === "jump") {
    footL = [9, 44];
    footR = [W - 10, 44];
  } else if (legs === "wide") {
    footL = [8, 47];
    footR = [W - 9, 47];
  }
  for (const [hip, foot, sgn] of [[hipL, footL, -1], [hipR, footR, 1]] as [V, V, number][]) {
    stroke(cells, hip, foot, 2.6, (t) => (t > 0.55 && t < 0.62 ? "j" : "J"));
    // tênis
    for (let dx = -3; dx <= 3; dx++) {
      cells.set(`${Math.round(foot[0] + dx + sgn)},${Math.round(foot[1]) + 2}`, "X");
      cells.set(`${Math.round(foot[0] + dx + sgn)},${Math.round(foot[1]) + 3}`, "x");
    }
  }
};

/** Monta a grade do frame. */
export const buildSprite = (pose: PixelPose, f: number, talk: number, look = 0): Grid => {
  const g = baseGrid();
  // remove pernas/tronco inferior do bitmap acima da linha 36 já está ok; pernas e braços são paramétricos
  const def = POSES[pose](f);
  const blink = f % 96 < 4;
  const mouthTalk = talk > 0.12 ? (talk > 0.5 && Math.sin(f * 1.7) > -0.3 ? "wide" : Math.sin(f * 2.1) > -0.2 ? "open" : "closed") : null;
  applyFace(g, {
    blink,
    mouth: (def.face.mouth ?? mouthTalk ?? "closed") as Face["mouth"],
    look: def.face.look ?? look,
    brow: def.face.brow ?? "normal",
  });

  const cells = new Map<string, string>();
  addLegs(cells, def.legs, f);
  const legLayer = new Map(cells);
  cells.clear();
  addArm(cells, SHOULDER_L, -1, def.L, false);
  addArm(cells, SHOULDER_R, 1, def.R, true);

  const put = (layer: Map<string, string>) => {
    // contorno da camada
    const outline = new Set<string>();
    for (const key of layer.keys()) {
      const [x, y] = key.split(",").map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k2 = `${x + dx},${y + dy}`;
        if (!layer.has(k2)) outline.add(k2);
      }
    }
    for (const k2 of outline) {
      const [x, y] = k2.split(",").map(Number);
      if (y >= 0 && y < H && x >= 0 && x < W) g[y][x] = "k";
    }
    for (const [key, c] of layer) {
      const [x, y] = key.split(",").map(Number);
      if (y >= 0 && y < H && x >= 0 && x < W) g[y][x] = c;
    }
  };
  put(legLayer);
  // tronco por cima das pernas (cintura)
  HALF.slice(32).forEach((row, i) => {
    [...row].forEach((c, x) => {
      if (c === ".") return;
      g[32 + i][x] = c;
      g[32 + i][W - 1 - x] = c;
    });
  });
  put(cells);
  return g;
};

/** Converte a grade em paths SVG agrupados por cor. */
const toPaths = (g: Grid) => {
  const byColor: Record<string, string[]> = {};
  g.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c === ".") return;
      (byColor[c] ??= []).push(`M${x} ${y}h1v1h-1z`);
    }),
  );
  return byColor;
};

export const PixelMChiodi: React.FC<{
  pose: PixelPose;
  f: number; // frame em escala 30 fps
  talk?: number;
  px?: number; // tamanho do pixel na tela (inteiro)
  flip?: boolean;
  look?: number;
  style?: React.CSSProperties;
}> = ({ pose, f, talk = 0, px = 12, flip = false, look = 0, style }) => {
  const fi = Math.floor(f); // animação em passos (cara de pixel art)
  const paths = useMemo(() => toPaths(buildSprite(pose, fi, talk, look)), [pose, fi, talk, look]);
  const lift = pose === "jump" ? -Math.abs(Math.sin(fi / 5)) * 10 : 0;
  return (
    <svg
      width={W * px}
      height={(H + 12) * px}
      viewBox={`0 ${-12 + lift} ${W} ${H + 12}`}
      shapeRendering="crispEdges"
      style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined, ...style }}
    >
      <ellipse cx={W / 2} cy={H - 1.5 - lift} rx={11} ry={1.6} fill="rgba(0,0,0,0.35)" />
      {Object.entries(paths).map(([c, d]) => (
        <path key={c} d={d.join("")} fill={PAL[c] ?? "#f0f"} />
      ))}
    </svg>
  );
};
