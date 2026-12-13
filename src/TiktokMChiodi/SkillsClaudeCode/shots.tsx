import { Img, interpolate, random, spring, staticFile } from "remotion";
import { Chio, ChioPose, poseAt } from "../../Chio/Chio";
import { Backdrop, C, Code, SceneCam, Seg, font, totalChars, useF } from "../components";
import { Banner, Burst } from "../pixelworld";

/** w("palavra") → frame local (30 fps) da palavra dentro desta cena; amp = amplitude da voz. */
export type ShotProps = { w: (needle: string) => number; amp: number };

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FLOOR = 1440; // linha dos pés do Chio
const CORAL = "#ff5555";
const MINT = "#5ef0a8";
const GOLD = "#ffd230";

const pop = (f: number, at: number, damping = 9) =>
  spring({ frame: f - at, fps: 30, config: { damping, stiffness: 170, mass: 0.7 } });
const typed = (f: number, start: number, total: number, perFrame = 1.6) =>
  Math.max(0, Math.min(total, Math.floor((f - start) * perFrame)));
const lerp = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { easing: (x) => 1 - (1 - x) ** 2, ...CLAMP });

// ───────── peças do cenário ─────────

/** Chio com os pés em (x, FLOOR); a pose muda nos frames de `steps`. */
const Hero: React.FC<{ f: number; amp: number; x: number; steps: [number, ChioPose][]; flip?: boolean; y?: number; px?: number }> = ({
  f, amp, x, steps, flip, y = FLOOR, px = 20,
}) => {
  const { pose, since } = poseAt(f, steps);
  return <Chio x={x} y={y} f={f} pose={pose} since={since} talk={pose === "walk" ? 0 : amp} flip={flip} px={px} />;
};

/** Ramos e nós apagados da árvore de habilidades ao fundo; `lit` 0..1 acende tudo. */
const TREE: [number, number][] = [
  [540, 330], [260, 520], [820, 520], [160, 760], [420, 760], [680, 760], [920, 760], [300, 1000], [780, 1000],
];
const LINKS: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [4, 7], [5, 8]];
const TreeBG: React.FC<{ lit?: number }> = ({ lit = 0 }) => {
  const f = useF();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.55 }}>
      {LINKS.map(([a, b], i) => (
        <line key={i} x1={TREE[a][0]} y1={TREE[a][1]} x2={TREE[b][0]} y2={TREE[b][1]}
          stroke={lit > i / LINKS.length ? MINT : "#2c4170"} strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-f * 1.5} />
      ))}
      {TREE.map(([x, y], i) => (
        <polygon key={i} points={hex(x, y, 46)} fill={lit > i / TREE.length ? "#1f5d4a" : "#16244a"} stroke={lit > i / TREE.length ? MINT : "#2c4170"} strokeWidth={6} />
      ))}
    </svg>
  );
};
const hex = (x: number, y: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`;
  }).join(" ");

/** Chão: faixa escura com brilho coral (o Chio pisa aqui). */
const Floor: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 6, height: 480, background: "linear-gradient(180deg, #13244a, #070f24 70%)", borderTop: `6px solid ${CORAL}55` }} />
);

const Stage: React.FC<{ hue?: string; lit?: number; shakeAt?: number; children: React.ReactNode }> = ({ hue = C.cyan, lit = 0, shakeAt, children }) => (
  <SceneCam shakeAt={shakeAt}>
    <Backdrop hue={hue} />
    <TreeBG lit={lit} />
    <Floor />
    {children}
  </SceneCam>
);

/** Nó hexagonal de skill: `k` 0 = trancado, 1 = desbloqueado (cresce, acende, cadeado some). */
const Node: React.FC<{ x: number; y: number; r?: number; label: string; k: number; color?: string; sub?: string; appear?: number }> = ({
  x, y, r = 120, label, k, color = MINT, sub, appear = 1,
}) => {
  const f = useF();
  const lockOut = interpolate(k, [0, 0.4], [1, 0], CLAMP);
  const s = (0.86 + 0.14 * k) * appear;
  const pulse = k > 0.9 ? 1 + Math.sin(f / 6) * 0.025 : 1;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, transform: `scale(${s * pulse})`, opacity: Math.min(1, appear * 2) }}>
      <svg width={r * 2} height={r * 2} style={{ position: "absolute", inset: 0, overflow: "visible", filter: k > 0.5 ? `drop-shadow(0 0 ${30 * k}px ${color})` : undefined }}>
        <polygon points={hex(r, r, r - 6)} fill={k > 0.5 ? `${color}33` : "#1a2547"} stroke={k > 0.5 ? color : "#3b4f80"} strokeWidth={10} />
        <polygon points={hex(r, r, r - 26)} fill={k > 0.5 ? `${color}22` : "#121b38"} />
      </svg>
      {lockOut > 0 ? <Lock x={r} y={r - 10} s={r / 120} o={lockOut} /> : null}
      <div style={{ position: "absolute", left: -120, right: -120, top: r * 2 + 8, textAlign: "center", fontFamily: font.pixel, fontWeight: 700, fontSize: 44, color: k > 0.5 ? color : "#8fa2cf", textShadow: "0 4px 0 rgba(0,0,0,0.6)" }}>
        {label}
      </div>
      {sub ? (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.impact, fontSize: r * 0.42, color: k > 0.5 ? "#fff" : "#55648f", opacity: 1 - lockOut }}>
          {sub}
        </div>
      ) : null}
    </div>
  );
};

/** Cadeado pixel (desenhado em código). */
const Lock: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => {
  const p = 9 * s;
  const shackle = "..XXXX..|.X....X.|.X....X.|.X....X.".split("|");
  const body = "XXXXXXXX|XXXX.XXX|XXX..XXX|XXXX.XXX|XXXXXXXX".split("|");
  const rows = [...shackle, ...body];
  return (
    <svg width={8 * p} height={rows.length * p} style={{ position: "absolute", left: x - 4 * p, top: y - (rows.length * p) / 2 + (1 - o) * -40, opacity: o }} shapeRendering="crispEdges">
      {rows.flatMap((row, ry) =>
        [...row].map((c, rx) => (c === "X" ? <rect key={`${rx}-${ry}`} x={rx * p} y={ry * p} width={p} height={p} fill={ry < 4 ? "#c7cdd6" : GOLD} /> : null)),
      )}
    </svg>
  );
};

/** Barra de nível (HUD de jogo). */
const Hud: React.FC<{ fill: number; label: string; y?: number; color?: string }> = ({ fill, label, y = 250, color = MINT }) => (
  <div style={{ position: "absolute", left: 140, width: 800, top: y, display: "flex", alignItems: "center", gap: 24 }}>
    <div style={{ fontFamily: font.impact, fontSize: 56, color: "#fff", textShadow: "0 5px 0 rgba(0,0,0,0.6)", minWidth: 210 }}>{label}</div>
    <div style={{ flex: 1, height: 48, border: "6px solid #fff", background: "#0b1220", padding: 6, boxShadow: "0 6px 0 rgba(0,0,0,0.5)" }}>
      <div style={{ width: `${Math.max(0, Math.min(1, fill)) * 100}%`, height: "100%", background: `repeating-linear-gradient(90deg, ${color} 0 26px, ${color}bb 26px 32px)`, boxShadow: `0 0 24px ${color}` }} />
    </div>
  </div>
);

const Chip: React.FC<{ children: React.ReactNode; color: string; k: number; y: number; size?: number }> = ({ children, color, k, y, size = 50 }) => (
  <div style={{ position: "absolute", top: y, left: 60, width: 900, textAlign: "center" }}>
    <div
      style={{
        display: "inline-block", padding: "14px 34px", background: "rgba(10,12,24,0.88)", border: `6px solid ${color}`,
        boxShadow: `0 8px 0 rgba(0,0,0,0.5), 0 0 40px ${color}55`, fontFamily: font.pixel, fontWeight: 700, fontSize: size, color: "#fff",
        transform: `scale(${0.3 + 0.7 * k})`, opacity: Math.min(1, k * 1.5),
      }}
    >
      {children}
    </div>
  </div>
);

const Stamp: React.FC<{ f: number; at: number; text: string; color: string; y: number; size?: number }> = ({ f, at, text, color, y, size = 92 }) => {
  if (f < at) return null;
  const k = pop(f, at, 7);
  return (
    <div style={{ position: "absolute", top: y, left: 60, width: 900, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: font.impact, fontSize: size, color, border: `8px solid ${color}`, padding: "4px 30px", transform: `rotate(-7deg) scale(${2.3 - 1.3 * k})`, background: "rgba(10,5,10,0.78)", boxShadow: `0 0 60px ${color}99` }}>
        {text}
      </div>
    </div>
  );
};

const Flash: React.FC<{ f: number; at: number; color?: string }> = ({ f, at, color = "#ffffff" }) => (
  <div style={{ position: "absolute", inset: 0, background: color, opacity: interpolate(f, [at, at + 2, at + 9], [0, 0.45, 0], CLAMP), pointerEvents: "none" }} />
);

/** Janela de vidro com barra de título (arquivo, terminal, navegador). */
const Win: React.FC<{ x: number; y: number; w: number; h: number; title: string; k: number; accent?: string; children?: React.ReactNode }> = ({
  x, y, w, h, title, k, accent = C.cyan, children,
}) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26, background: "rgba(11,18,32,0.92)",
      border: `3px solid ${accent}88`, boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 60px ${accent}33`, overflow: "hidden",
      transform: `translateY(${(1 - k) * 80}px) scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 1.6),
    }}
  >
    <div style={{ height: 64, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", background: "rgba(255,255,255,0.05)", borderBottom: "2px solid rgba(255,255,255,0.08)" }}>
      {[CORAL, GOLD, MINT].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />)}
      <div style={{ marginLeft: 14, fontFamily: font.mono, fontWeight: 700, fontSize: 30, color: C.dim }}>{title}</div>
    </div>
    <div style={{ padding: 30 }}>{children}</div>
  </div>
);

/** Pasta pixel com tampa que abre (k 0..1). */
const Folder: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <div style={{ position: "absolute", left: x - 170, top: y - 120, width: 340, height: 240 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 140, height: 50, background: "#c98a2b", border: "6px solid #1b1f2e" }} />
    <div style={{ position: "absolute", left: 0, top: 36, width: 340, height: 204, background: "#e0a43a", border: "6px solid #1b1f2e" }} />
    <div style={{ position: "absolute", left: 0, top: 70, width: 340, height: 170, background: "#ffc24d", border: "6px solid #1b1f2e", transformOrigin: "50% 100%", transform: `perspective(600px) rotateX(${-k * 55}deg)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 254, textAlign: "center", fontFamily: font.mono, fontWeight: 700, fontSize: 34, color: "#fff" }}>minha-skill/</div>
  </div>
);

/** NPC genérico (cinza, sem rosto), desenhado em código. */
const Npc: React.FC<{ x: number; f: number; flip?: boolean }> = ({ x, f, flip }) => {
  const p = 14;
  const rows = "..XXXX..|.XOOOOX.|.XOOOOX.|..XXXX..|.XXXXXX.|XXXXXXXX|X.XXXX.X|..XXXX..|..X..X..|..X..X..|.XX..XX.".split("|");
  const bob = Math.abs(Math.sin(f / 3)) * 10;
  return (
    <svg width={8 * p} height={rows.length * p} shapeRendering="crispEdges" style={{ position: "absolute", left: x - 4 * p, top: FLOOR - rows.length * p - bob, transform: flip ? "scaleX(-1)" : undefined }}>
      {rows.flatMap((row, ry) =>
        [...row].map((c, rx) => (c === "." ? null : <rect key={`${rx}-${ry}`} x={rx * p} y={ry * p} width={p} height={p} fill={c === "O" ? "#9aa6bf" : "#5d6b8a"} />)),
      )}
    </svg>
  );
};

/** "+XP" subindo. */
const XpPop: React.FC<{ f: number; at: number; x: number; y: number; text?: string; color?: string }> = ({ f, at, x, y, text = "+XP", color = MINT }) => {
  const t = f - at;
  if (t < 0 || t > 30) return null;
  return (
    <div style={{ position: "absolute", left: x - 100, width: 200, top: y - t * 6, textAlign: "center", fontFamily: font.impact, fontSize: 54, color, opacity: 1 - t / 30, textShadow: "0 5px 0 rgba(0,0,0,0.6)" }}>
      {text}
    </div>
  );
};

// ───────── 1 · Gancho ─────────
export const S1: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const x = lerp(f, 0, 22, -160, 330);
  const blink = Math.floor(f / 6) % 2 ? 1 : 0.35;
  return (
    <Stage hue={CORAL}>
      <Hud fill={0.06} label="LVL 1" color={CORAL} />
      <div style={{ opacity: blink }}><Banner text="NÍVEL 1?" size={150} y={420} at={4} color={CORAL} /></div>
      <Chip color={C.cyan} k={pop(f, w("claude"))} y={640}>seu Claude Code</Chip>
      <Hero f={f} amp={amp} x={x} steps={[[0, "walk"], [22, "look"], [w("nível") + 6, "face_skeptic"]]} />
    </Stage>
  );
};

export const S2: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const fill = lerp(f, 4, 30, 0.06, 0.42);
  return (
    <Stage hue={MINT} lit={0.25} shakeAt={2}>
      <Hud fill={fill} label="LVL 2" />
      <Banner text="+ SKILLS" size={170} y={420} at={0} color={MINT} />
      {[0, 8, 16, 24].map((t, i) => <XpPop key={i} f={f} at={t} x={260 + i * 190} y={900} />)}
      <Burst x={540} y={1100} t={f - 2} color={MINT} n={18} spread={460} />
      <Hero f={f} amp={amp} x={540} steps={[[0, "celebrate"], [w("skills") + 10, "thumbs"]]} />
      <Flash f={f} at={0} color="#c9ffe4" />
    </Stage>
  );
};

// ───────── 2 · O que é uma skill ─────────
export const S3: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const open = lerp(f, 6, 16, 0, 1);
  const out = pop(f, w("skillmd") - 2);
  return (
    <Stage hue={GOLD}>
      <Banner text="SKILL =" size={120} y={250} at={0} color={GOLD} />
      <Folder x={700} y={900} k={open} />
      <div style={{ position: "absolute", left: 560, top: 560 + (1 - out) * 300, width: 300, height: 190, transform: `scale(${out}) rotate(${(1 - out) * 20 - 4}deg)`, background: "#f4f7ff", border: "6px solid #1b1f2e", boxShadow: `0 0 50px ${GOLD}88`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.mono, fontWeight: 700, fontSize: 46, color: "#1b1f2e" }}>
        SKILL.md
      </div>
      <Chip color={GOLD} k={pop(f, w("pasta"))} y={420} size={46}>uma pasta + um arquivo</Chip>
      <Hero f={f} amp={amp} x={280} steps={[[0, "explain"], [w("skillmd"), "look"]]} />
    </Stage>
  );
};

const SKILL_MD: Seg[][] = [
  [["---", C.dim]],
  [["name: ", C.cyan], ["deploy-seguro"]],
  [["description: ", C.cyan], ["use quando", GOLD]],
  [["  for fazer deploy", GOLD]],
  [["---", C.dim]],
  [["1. rode os testes"]],
  [["2. gere o build"]],
  [["3. publique"]],
];
export const S4: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const chars = typed(f, 2, totalChars(SKILL_MD), 3.2);
  const hl = pop(f, w("quando"));
  return (
    <Stage hue={GOLD}>
      <Win x={60} y={220} w={720} h={640} title="SKILL.md" k={pop(f, 0)} accent={GOLD}>
        <div style={{ position: "absolute", left: 20, top: 64 + 30 + 2 * 52 - 6, width: 680, height: 112, borderRadius: 14, background: `${GOLD}22`, border: `3px solid ${GOLD}`, opacity: hl, transform: `scaleX(${hl})`, transformOrigin: "0 50%" }} />
        <Code lines={SKILL_MD} chars={chars} size={36} />
      </Win>
      <Chip color={MINT} k={pop(f, w("só"))} y={880} size={42}>carrega só quando precisa</Chip>
      <Hero f={f} amp={amp} x={860} flip steps={[[0, "pondering"], [w("quando") - 4, "point"]]} />
    </Stage>
  );
};

// ───────── 3 · /init ─────────
export const S5: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const at = w("init");
  const k = lerp(f, at, at + 10, 0, 1);
  const x = lerp(f, 0, 20, 1180, 760);
  const cmd = "> /init";
  return (
    <Stage hue={C.cyan} shakeAt={at}>
      <Chip color={C.cyan} k={pop(f, 2)} y={240} size={46}>antes de tudo</Chip>
      <Node x={360} y={640} r={150} label="/init" k={k} color={C.cyan} sub="0" />
      <Burst x={360} y={640} t={f - at} color={C.cyan} n={20} spread={420} />
      <div style={{ position: "absolute", left: 120, top: 980, width: 520, padding: "18px 26px", borderRadius: 18, background: C.panel, border: `3px solid ${C.cyan}66`, fontFamily: font.mono, fontWeight: 700, fontSize: 46, color: MINT, opacity: k }}>
        {cmd.slice(0, typed(f, at, cmd.length, 0.8))}
        <span style={{ opacity: Math.floor(f / 8) % 2 }}>█</span>
      </div>
      <Hero f={f} amp={amp} x={x} flip={f < 20} steps={[[0, "walk"], [20, "pointCode"], [at + 12, "face_happy"]]} />
      <Flash f={f} at={at} color="#bff6ff" />
    </Stage>
  );
};

const CLAUDE_MD: Seg[][] = [
  [["# CLAUDE.md", CORAL]],
  [["## Stack", C.cyan]],
  [["React + Remotion"]],
  [["## Comandos", C.cyan]],
  [["npm run dev"]],
  [["## Regras", C.cyan]],
  [["commits em pt-BR"]],
];
export const S6: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  return (
    <Stage hue={C.cyan} lit={0.12}>
      <Win x={60} y={220} w={700} h={700} title="CLAUDE.md" k={pop(f, 0)}>
        <Code lines={CLAUDE_MD} chars={typed(f, 3, totalChars(CLAUDE_MD), 3)} size={42} />
      </Win>
      <Chip color={C.cyan} k={pop(f, w("claudemd") + 4)} y={960} size={44}>o manual do seu projeto</Chip>
      <Hero f={f} amp={amp} x={860} steps={[[0, "face_happy"], [w("claudemd"), "thumbs"]]} />
    </Stage>
  );
};

// ───────── 4 · Superpowers ─────────
const MINIS: [string, string, number][] = [
  ["brainstorm", "brainstorming", 200],
  ["plano", "plano", 430],
  ["TDD", "teste", 660],
  ["debug", "debug", 880],
];
export const S7: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const at = w("superpowers");
  const k = lerp(f, at, at + 8, 0, 1);
  return (
    <Stage hue={CORAL} lit={0.4} shakeAt={at}>
      <Chip color={CORAL} k={pop(f, 0)} y={220} size={46}>nó 1</Chip>
      <Node x={540} y={500} r={150} label="Superpowers" k={k} color={CORAL} sub="1" />
      <Burst x={540} y={500} t={f - at} color={CORAL} n={22} spread={480} />
      {MINIS.map(([label, word, x], i) => {
        const a = w(word);
        return <Node key={label} x={x} y={880} r={62} label={label} k={lerp(f, a, a + 6, 0, 1)} appear={pop(f, a - 4)} color={i % 2 ? C.cyan : MINT} />;
      })}
      <Hero f={f} amp={amp} x={540} px={18} steps={[[0, "hips"], [at, "celebrate"], [at + 26, "explain"], [w("debug") + 4, "face_determined"]]} />
      <Flash f={f} at={at} color="#ffd6d6" />
    </Stage>
  );
};

// ───────── 5 · NPC sem rota ─────────
export const S8: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const route = w("rota");
  const draw = lerp(f, route, route + 14, 0, 1);
  const lost = 640 + Math.sin(f / 9) * 140;
  const straight = lerp(f, route + 10, route + 40, 640, 930);
  const npcX = f < route + 10 ? lost : straight;
  return (
    <Stage hue={C.amber}>
      <Banner text="NPC SEM ROTA" size={110} y={240} at={w("npc") - 4} color={C.amber} />
      <Chip color={CORAL} k={pop(f, 2)} y={430} size={44}>sai codando sem plano</Chip>
      {f < route + 10 ? (
        <div style={{ position: "absolute", left: lost - 30, top: FLOOR - 260 - Math.abs(Math.sin(f / 5)) * 16, fontFamily: font.impact, fontSize: 90, color: C.amber }}>?</div>
      ) : null}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M 560 ${FLOOR + 30} L 960 ${FLOOR + 30}`} stroke={MINT} strokeWidth={10} strokeDasharray="30 18" pathLength={1} strokeDashoffset={0} style={{ clipPath: `inset(0 ${(1 - draw) * 100}% 0 0)` }} />
      </svg>
      <div style={{ position: "absolute", left: 930, top: FLOOR - 200, width: 12, height: 200, background: "#c7cdd6", opacity: draw }}>
        <div style={{ position: "absolute", left: 12, top: 0, width: 80, height: 56, background: MINT }} />
      </div>
      <Npc x={npcX} f={f} flip={f < route + 10 ? Math.cos(f / 9) < 0 : false} />
      <Hero f={f} amp={amp} x={240} px={18} steps={[[0, "hips"], [w("npc"), "facepalm"], [route + 6, "thumbs"]]} />
    </Stage>
  );
};

// ───────── 6 · frontend-design ─────────
export const S9: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const swap = lerp(f, w("produto") - 2, w("produto") + 10, 0, 1);
  const k = lerp(f, w("frontend") , w("frontend") + 8, 0, 1);
  return (
    <Stage hue={C.cyan} lit={0.55}>
      <Node x={540} y={330} r={86} label="frontend-design" k={k} color={C.cyan} sub="2" />
      <div style={{ position: "absolute", left: 90, top: 560, width: 660, height: 520, borderRadius: 22, overflow: "hidden", border: "4px solid #3b4f80" }}>
        {/* template genérico */}
        <div style={{ position: "absolute", inset: 0, background: "#d9dde5", padding: 30, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ height: 50, background: "#b4bac6" }} />
          <div style={{ height: 160, background: "#c4c9d3" }} />
          <div style={{ display: "flex", gap: 20 }}>{[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: 160, background: "#b4bac6" }} />)}</div>
        </div>
        {/* cara de produto */}
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - swap) * 100}% 0 0)`, background: "linear-gradient(160deg,#0f1530,#1d1240)", padding: 34 }}>
          <div style={{ fontFamily: font.impact, fontSize: 60, color: "#fff" }}>Seu App</div>
          <div style={{ marginTop: 8, fontFamily: font.sans, fontWeight: 600, fontSize: 30, color: C.dim }}>Tudo num lugar só.</div>
          <div style={{ marginTop: 28, display: "inline-block", padding: "16px 34px", borderRadius: 999, background: CORAL, fontFamily: font.sans, fontWeight: 800, fontSize: 32, color: "#fff", boxShadow: `0 0 40px ${CORAL}` }}>Começar</div>
          <div style={{ marginTop: 34, display: "flex", gap: 18 }}>
            {[C.cyan, MINT, GOLD].map((c) => <div key={c} style={{ flex: 1, height: 120, borderRadius: 18, background: "rgba(255,255,255,0.07)", border: `2px solid ${c}88`, boxShadow: `0 0 30px ${c}33` }} />)}
          </div>
        </div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${swap * 100}%`, width: 10, background: "#fff", boxShadow: "0 0 30px #fff", opacity: swap > 0 && swap < 1 ? 1 : 0 }} />
      </div>
      <Stamp f={f} at={w("template")} text="TEMPLATE ✗" color={CORAL} y={1110} size={70} />
      <Hero f={f} amp={amp} x={890} px={17} flip steps={[[0, "explain"], [w("produto"), "look"], [w("template"), "face_skeptic"]]} />
    </Stage>
  );
};

// ───────── 7 · webapp-testing ─────────
const CHECKS = ["página carrega", "botão salva", "console sem erro"];
export const S10: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const k = lerp(f, w("webapp"), w("webapp") + 8, 0, 1);
  const open = pop(f, w("abre"));
  const click = w("testa");
  const cx = lerp(f, w("abre") + 6, click, 700, 330);
  const cy = lerp(f, w("abre") + 6, click, 1000, 640);
  const pressed = f >= click && f < click + 5;
  return (
    <Stage hue={MINT} lit={0.7}>
      <Node x={540} y={300} r={80} label="webapp-testing" k={k} color={MINT} sub="3" />
      <Win x={60} y={480} w={720} h={640} title="localhost:3000" k={open} accent={MINT}>
        <div style={{ display: "inline-block", padding: "18px 40px", borderRadius: 16, background: pressed ? "#c43d3d" : CORAL, fontFamily: font.sans, fontWeight: 800, fontSize: 36, color: "#fff", transform: `scale(${pressed ? 0.92 : 1})` }}>Salvar</div>
        <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 18 }}>
          {CHECKS.map((c, i) => {
            const ck = pop(f, click + 6 + i * 7);
            return (
              <div key={c} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: font.mono, fontWeight: 700, fontSize: 36, color: C.text, opacity: Math.min(1, ck * 1.5), transform: `translateX(${(1 - ck) * -60}px)` }}>
                <span style={{ color: MINT, fontSize: 44 }}>✓</span>{c}
              </div>
            );
          })}
        </div>
      </Win>
      {open > 0.5 ? (
        <svg width={60} height={80} style={{ position: "absolute", left: cx, top: cy, transform: `scale(${pressed ? 0.85 : 1})` }}>
          <path d="M4 4 L4 64 L20 50 L32 76 L42 72 L30 46 L52 46 Z" fill="#fff" stroke="#1b1f2e" strokeWidth={5} />
        </svg>
      ) : null}
      <Hero f={f} amp={amp} x={890} px={17} steps={[[0, "pointCode"], [click + 24, "cheer"]]} />
    </Stage>
  );
};

// ───────── 8 · skill-creator (virada) ─────────
export const S11: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const at = w("skillcreator");
  const k = lerp(f, at, at + 10, 0, 1);
  return (
    <Stage hue={GOLD} lit={0.8} shakeAt={w("forte")}>
      <Banner text="A MAIS FORTE" size={110} y={230} at={w("forte") - 4} color={GOLD} />
      <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 + f / 40;
          return <line key={i} x1={540} y1={680} x2={540 + Math.cos(a) * 520} y2={680 + Math.sin(a) * 520} stroke={GOLD} strokeOpacity={0.25} strokeWidth={30} />;
        })}
      </svg>
      <Node x={540} y={680} r={170} label="skill-creator" k={k} color={GOLD} sub="★" />
      <Burst x={540} y={680} t={f - at} color={GOLD} n={24} spread={520} />
      <Hero f={f} amp={amp} x={540} px={17} steps={[[0, "face_surprised"], [at + 4, "look"]]} />
      <Flash f={f} at={at} color="#fff3c4" />
    </Stage>
  );
};

export const S12: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const teach = w("ensina");
  const forge = w("jeito");
  const fly = lerp(f, teach, teach + 14, 0, 1);
  const made = pop(f, forge);
  return (
    <Stage hue={GOLD} lit={0.85} shakeAt={forge}>
      <Chip color={GOLD} k={pop(f, teach)} y={230} size={46}>ensina 1x → roda sempre</Chip>
      {/* bigorna pixel */}
      <div style={{ position: "absolute", left: 240, top: 980, width: 380, height: 90, background: "#45556c", border: "8px solid #1b1f2e" }} />
      <div style={{ position: "absolute", left: 340, top: 1070, width: 180, height: 120, background: "#314158", border: "8px solid #1b1f2e" }} />
      <div style={{ position: "absolute", left: 280, top: 1190, width: 300, height: 50, background: "#45556c", border: "8px solid #1b1f2e" }} />
      {/* receita indo pra bigorna */}
      {fly < 1 ? (
        <div style={{ position: "absolute", left: lerp(fly, 0, 1, 640, 330), top: lerp(fly, 0, 1, 460, 880), width: 220, padding: 18, background: "#f4f7ff", border: "6px solid #1b1f2e", fontFamily: font.mono, fontWeight: 700, fontSize: 28, color: "#1b1f2e", transform: `rotate(${fly * -14}deg) scale(${1 - fly * 0.4})`, opacity: f >= teach ? 1 : 0 }}>
          como eu faço deploy
        </div>
      ) : null}
      <Node x={430} y={640} r={110 * made} label="sua skill" k={made} color={GOLD} sub="✦" appear={made} />
      <Burst x={430} y={980} t={f - forge} color={GOLD} n={20} spread={360} />
      <Hero f={f} amp={amp} x={850} px={18} flip steps={[[0, "explain"], [forge, "spin"], [forge + 14, "face_happy"], [w("sempre"), "thumbs"]]} />
      <Flash f={f} at={forge} color="#fff3c4" />
    </Stage>
  );
};

// ───────── 9 · tudo vira skill ─────────
const MINE: [string, string, number, number][] = [
  ["deploy", "deploy", 250, 520],
  ["commits", "commit", 680, 560],
  ["seu estilo", "escrever", 420, 860],
];
export const S13: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const all = w("skill");
  const steps: [number, ChioPose][] = [[0, "explain"], ...MINE.map(([, word]) => [w(word), "point"] as [number, ChioPose]), [all, "cheer"]];
  return (
    <Stage hue={MINT} lit={0.9}>
      {MINE.map(([label, word, x, y], i) => {
        const a = w(word);
        return (
          <div key={label}>
            <Node x={x} y={y} r={96} label={label} k={lerp(f, a, a + 6, 0, 1)} appear={pop(f, a - 3)} color={[C.cyan, CORAL, GOLD][i]} />
            <XpPop f={f} at={a} x={x} y={y - 140} />
          </div>
        );
      })}
      <Stamp f={f} at={all} text="TUDO VIRA SKILL" color={MINT} y={240} size={78} />
      <Hero f={f} amp={amp} x={900} px={17} flip steps={steps} />
    </Stage>
  );
};

// ───────── 10 · fecho + CTA ─────────
export const S14: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const at = w("completa");
  const fill = lerp(f, 0, at + 10, 0.42, 1);
  return (
    <Stage hue={MINT} lit={1} shakeAt={at}>
      <Hud fill={fill} label={fill >= 1 ? "MAX" : "LVL 9"} y={250} />
      <Banner text="LEVEL UP!" size={150} y={430} at={at - 2} color={MINT} />
      {Array.from({ length: 6 }).map((_, i) => <XpPop key={i} f={f} at={at + i * 4} x={180 + random(`xp${i}`) * 720} y={1000} text={i % 2 ? "+XP" : "★"} color={i % 2 ? MINT : GOLD} />)}
      <Burst x={540} y={900} t={f - at} color={MINT} n={26} spread={540} />
      <Hero f={f} amp={amp} x={540} steps={[[0, "celebrate"], [at + 30, "face_happy"]]} />
      <Flash f={f} at={at} color="#7dffb2" />
    </Stage>
  );
};

export const S15: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  return (
    <Stage hue={CORAL} lit={1}>
      <Chip color={GOLD} k={pop(f, 0)} y={260} size={46}>qual skill você cria primeiro?</Chip>
      <div style={{ position: "absolute", left: 60, width: 900, top: 400, textAlign: "center", transform: `scale(${pop(f, w("segue"))})` }}>
        <Img src={staticFile("logo.png")} style={{ width: 180, height: 150, objectFit: "contain", display: "block", margin: "0 auto 10px" }} />
        <div style={{ fontFamily: font.impact, fontSize: 120, color: "#fff", textShadow: `0 8px 0 rgba(0,0,0,0.6), 0 0 50px ${CORAL}` }}>@MChiodi</div>
        <div style={{ marginTop: 26, display: "inline-block", padding: "18px 50px", borderRadius: 999, background: CORAL, fontFamily: font.sans, fontWeight: 800, fontSize: 48, color: "#fff", boxShadow: `0 0 50px ${CORAL}` }}>SEGUE ➜</div>
      </div>
      <Chip color={C.cyan} k={pop(f, w("comenta"))} y={880} size={46}>comenta aí 👇</Chip>
      <Hero f={f} amp={amp} x={540} steps={[[0, "wave"], [w("segue"), "thumbs"], [w("mchiodi") + 10, "wave"]]} />
    </Stage>
  );
};
