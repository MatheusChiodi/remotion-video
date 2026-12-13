import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useVideoConfig } from "remotion";
import { Chio, ChioPose, poseAt } from "../../Chio/Chio";
import { C, font, useF } from "../components";
import { Landscape } from "../pixelworld";

// Cenários do vídeo "Quem é o Chio". Tudo em frames de 30 fps (useF) e desenhado em código.
export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const FLOOR = 1330; // linha dos pés do Chio; a legenda fica logo abaixo
export const CORAL = "#ff5555";
export const MINT = "#5ef0a8";
export const GOLD = "#ffd230";
export const INK = "#1b1f2e";

export const pop = (f: number, at: number, damping = 9) => spring({ frame: f - at, fps: 30, config: { damping, stiffness: 170, mass: 0.7 } });
export const lerp = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { easing: (x) => 1 - (1 - x) ** 2, ...CLAMP });
export const typed = (f: number, at: number, text: string, perFrame = 1.2) => text.slice(0, Math.max(0, Math.floor((f - at) * perFrame)));

/**
 * Chio em cena. `path` = [frame, x][]: enquanto x muda ele caminha (e vira para o lado certo);
 * parado, usa a pose de `steps`.
 */
export const Hero: React.FC<{
  f: number; amp: number; path: [number, number][]; steps: [number, ChioPose][]; px?: number; y?: number; flip?: boolean; treadmill?: boolean;
}> = ({ f, amp, path, steps, px = 18, y = FLOOR, flip, treadmill }) => {
  const at = (t: number) => (path.length === 1 ? path[0][1] : interpolate(t, path.map((p) => p[0]), path.map((p) => p[1]), CLAMP));
  const v = at(f + 0.5) - at(f - 0.5);
  const moving = treadmill || Math.abs(v) > 0.5;
  const { pose, since } = poseAt(f, steps);
  // ao parar de andar ele assenta: o squash conta do fim do trecho andado
  const stopped = f - Math.max(-99, ...path.filter(([t, px0], i) => t <= f && i > 0 && Math.abs(px0 - path[i - 1][1]) > 1).map(([t]) => t));
  return (
    <Chio x={at(f)} y={y} f={f} px={px} pose={moving ? "walk" : pose} since={moving ? 99 : Math.min(since, stopped)} talk={amp} flip={moving ? v < 0 : flip} lipSync />
  );
};

/** Retrato de um membro da equipe (SVG original do app). `k` 0..1 = entrada; `dark` = silhueta. */
export const Portrait: React.FC<{ slug: string; x: number; y: number; size: number; k?: number; dark?: boolean; tilt?: number }> = ({ slug, x, y, size, k = 1, dark, tilt = 0 }) => (
  <Img
    src={staticFile(`chio/equipe/${slug}.svg`)}
    style={{
      position: "absolute", left: x - size / 2, top: y - size, width: size, height: size, imageRendering: "pixelated",
      transform: `translateY(${(1 - k) * -160}px) scale(${0.6 + 0.4 * k}) rotate(${tilt}deg)`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2),
      filter: dark ? "brightness(0) drop-shadow(0 0 14px rgba(255,210,48,0.75))" : "drop-shadow(0 10px 0 rgba(0,0,0,0.35))",
    }}
  />
);

export const Tag: React.FC<{ children: React.ReactNode; color: string; k: number; y: number; x?: number; w?: number; size?: number }> = ({ children, color, k, y, x = 60, w = 880, size = 50 }) => (
  <div style={{ position: "absolute", top: y, left: x, width: w, textAlign: "center" }}>
    <div
      style={{
        display: "inline-block", padding: "12px 30px", background: "#0a0c18", border: `6px solid ${color}`, boxShadow: "0 8px 0 rgba(0,0,0,0.5)",
        fontFamily: font.sans, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: "#fff", transform: `translateY(${(1 - k) * 24}px) scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 2), whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  </div>
);

export const Big: React.FC<{ children: React.ReactNode; color: string; y: number; size: number; k?: number; left?: number; width?: number }> = ({ children, color, y, size, k = 1, left = 60, width = 880 }) => (
  <div
    style={{
      position: "absolute", top: y, left, width, textAlign: "center", fontFamily: font.impact, fontSize: size, lineHeight: 1, color,
      textShadow: "0 10px 0 rgba(0,0,0,0.55)", transform: `scale(${1.5 - 0.5 * k})`, opacity: Math.min(1, k * 2),
    }}
  >
    {children}
  </div>
);

export const Flash: React.FC<{ f: number; at: number; color?: string }> = ({ f, at, color = "#ffffff" }) => (
  <AbsoluteFill style={{ background: color, opacity: interpolate(f, [at, at + 2, at + 9], [0, 0.4, 0], CLAMP), pointerEvents: "none" }} />
);

// ───────── placa-mãe: o "dentro do PC" ─────────

const TRACES = Array.from({ length: 34 }, (_, i) => {
  const x = Math.round((random(`tx${i}`) * 1500) / 40) * 40 - 100;
  const y = Math.round((random(`ty${i}`) * 1250) / 40) * 40 + 60;
  const a = 80 + Math.round(random(`ta${i}`) * 6) * 40;
  const d = 40 + Math.round(random(`td${i}`) * 4) * 40;
  const s = random(`ts${i}`) > 0.5 ? 1 : -1;
  return { x, y, d: `M${x} ${y}h${a}l${d} ${d * s}v${s * a}`, ex: x + a + d, ey: y + s * (d + a) };
});

export const Board: React.FC<{ lit?: number; camX?: number; hue?: string }> = ({ lit = 1, camX = 0, hue = MINT }) => {
  const f = useF();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #06201f 0%, #0b3a36 70%, #0d4a43 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${-camX * 0.3} 0)`}>
          {TRACES.map((t, i) => (
            <g key={i} fill="none">
              <path d={t.d} stroke="#15594f" strokeWidth={8} />
              <path d={t.d} stroke={i % 4 ? hue : GOLD} strokeWidth={8} pathLength={100} strokeDasharray="7 200" strokeDashoffset={-((f * 1.6 + i * 23) % 130)} opacity={lit} />
              <circle cx={t.x} cy={t.y} r={13} stroke="#1f7466" strokeWidth={8} />
              <circle cx={t.ex} cy={t.ey} r={13} stroke="#1f7466" strokeWidth={8} />
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Chão da placa: borda com os contatos dourados. */
export const BoardFloor: React.FC<{ camX?: number }> = ({ camX = 0 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 8, height: 900, background: "linear-gradient(180deg, #0a2b29, #04110f 60%)", borderTop: "8px solid #1f7466" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 22, backgroundImage: "repeating-linear-gradient(90deg, #d9a52e 0 34px, transparent 34px 54px)", backgroundPosition: `${-camX}px 0` }} />
  </div>
);

/** Chip soldado na placa, com pinos. */
export const Chip: React.FC<{ x: number; y: number; w: number; h: number; label: string; lit?: number; color?: string }> = ({ x, y, w, h, label, lit = 1, color = MINT }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ position: "absolute", inset: "14px -22px", backgroundImage: "repeating-linear-gradient(180deg, #9fb0bd 0 14px, transparent 14px 34px)" }} />
    <div style={{ position: "absolute", inset: 0, background: "#141a26", border: "8px solid #2b3446", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.mono, fontWeight: 700, fontSize: 44, color: lit > 0.5 ? color : "#3a465c" }}>
      {label}
    </div>
  </div>
);

export const Fan: React.FC<{ x: number; y: number; r: number; spin: number }> = ({ x, y, r, spin }) => (
  <svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200" style={{ position: "absolute", left: x - r, top: y - r }}>
    <circle r={97} fill="#0b1220" stroke="#2b3446" strokeWidth={6} />
    <g transform={`rotate(${spin})`}>
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d="M0 0C10 -40 40 -62 62 -62C58 -34 34 -10 0 0Z" fill="#33415c" stroke="#465a80" strokeWidth={2} transform={`rotate(${(i * 360) / 7})`} />
      ))}
    </g>
    <circle r={20} fill={CORAL} stroke={INK} strokeWidth={5} />
  </svg>
);

/** Alavanca pixel: `on` 0..1 vira o cabo e acende a luz. */
export const Lever: React.FC<{ x: number; on: number; color?: string }> = ({ x, on, color = MINT }) => (
  <div style={{ position: "absolute", left: x - 70, top: FLOOR - 250, width: 140, height: 250 }}>
    <div style={{ position: "absolute", left: 60, bottom: 70, width: 22, height: 170, background: "#c7cdd6", border: `5px solid ${INK}`, transformOrigin: "50% 100%", transform: `rotate(${-42 + on * 84}deg)` }}>
      <div style={{ position: "absolute", left: -20, top: -34, width: 52, height: 52, background: CORAL, border: `6px solid ${INK}`, boxSizing: "border-box" }} />
    </div>
    <div style={{ position: "absolute", left: 10, bottom: 0, width: 120, height: 90, background: "#334155", border: `8px solid ${INK}`, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 38, top: 22, width: 28, height: 28, background: on > 0.5 ? color : "#5a2430", boxShadow: on > 0.5 ? `0 0 30px ${color}` : undefined }} />
    </div>
  </div>
);

// ───────── cidade: cada projeto é um prédio ─────────

const CITY: { name: string; h: number; color: string; cols: number; dirty?: boolean }[] = [
  { name: "lambda-bot", h: 560, color: "#3d4f8f", cols: 4 },
  { name: "kappa-ml", h: 440, color: "#7a3f6d", cols: 4 },
  { name: "iota-infra", h: 720, color: "#2f6a6a", cols: 4, dirty: true },
  { name: "eta-docs", h: 500, color: "#8a5a3a", cols: 4 },
  { name: "zeta-cli", h: 640, color: "#4b4a8c", cols: 4, dirty: true },
  { name: "theta-mobile", h: 470, color: "#8c4453", cols: 4 },
  { name: "delta-app", h: 690, color: "#356b92", cols: 4 },
];
const LOT = 400;

/**
 * Rua com prédios de projeto; as janelas acendem quando o Chio (na tela em heroX) chega perto.
 * Como no app: mais commits = prédio mais alto; cristal verde (`gem` 0..1) = tem trabalho sem commit.
 */
export const City: React.FC<{ camX: number; heroX: number; gem?: number }> = ({ camX, heroX, gem = 0 }) => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Landscape biome="night" camX={camX} />
      {CITY.map((b, i) => {
        const x = i * LOT + 40 - camX;
        if (x < -LOT || x > 1080) return null;
        const w = 340;
        const lit = interpolate(heroX - (x + 20), [0, 130], [0, 1], CLAMP);
        const rows = Math.floor((b.h - 190) / 100);
        return (
          <div key={b.name} style={{ position: "absolute", left: x, top: FLOOR - b.h, width: w, height: b.h, background: b.color, border: `10px solid ${INK}`, borderBottom: 0, boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: -10, right: -10, top: -10, height: 90, background: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.mono, fontWeight: 700, fontSize: 40, color: lit > 0.5 ? MINT : "#7f8db0" }}>
              {b.name}
            </div>
            {Array.from({ length: rows * b.cols }, (_, n) => {
              const on = lit * 1.4 > random(`${b.name}${n}`) && random(`o${b.name}${n}`) > 0.16;
              return (
                <div key={n} style={{ position: "absolute", left: 24 + (n % b.cols) * 74, top: 112 + Math.floor(n / b.cols) * 100, width: 48, height: 62, background: on ? (n % 5 === 0 ? C.cyan : GOLD) : "#1a2140", boxShadow: "inset 0 -10px 0 rgba(0,0,0,0.25)" }} />
              );
            })}
            {b.dirty && gem > 0 ? (
              <svg width={130} height={170} viewBox="0 0 13 17" shapeRendering="crispEdges" style={{ position: "absolute", left: w / 2 - 75, top: -210 + Math.sin(f / 7) * 10, transform: `scale(${gem})`, filter: `drop-shadow(0 0 30px ${MINT})` }}>
                <path d="M6 0h1v1h1v2h1v2h1v2h1v3h-1v2h-1v2h-1v2h-1v1h-1v-1h-1v-2h-1v-2h-1v-2h-1v-3h1v-2h1v-2h1v-2h1z" fill={MINT} />
                <path d="M6 2h1v12h-1z" fill="#d9ffe9" />
              </svg>
            ) : null}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 6, height: 900, background: "linear-gradient(180deg, #232a44, #0a0e1d 60%)", borderTop: "10px solid #46527d" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 240, height: 14, backgroundImage: "repeating-linear-gradient(90deg, #ffd230 0 70px, transparent 70px 140px)", backgroundPosition: `${-camX}px 0` }} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── taverna da guilda ─────────

export const Tavern: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill style={{ background: "#3a2313" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(180deg, #4c2f19 0 110px, #2c190c 110px 120px)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(90deg, transparent 0 350px, rgba(20,10,4,0.55) 350px 360px)" }} />
      {[90, 990].map((x, i) => {
        const k = 1 + Math.sin(f / 2.3 + i * 2) * 0.12;
        return (
          <div key={x}>
            <div style={{ position: "absolute", left: x - 260, top: 640, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,170,60,${0.4 * k}), rgba(255,170,60,0) 68%)` }} />
            <div style={{ position: "absolute", left: x - 12, top: 910, width: 24, height: 110, background: "#1d1008" }} />
            <div style={{ position: "absolute", left: x - 30, top: 850 - 20 * k, width: 60, height: 70 + 20 * k, background: "#ff8a2b" }} />
            <div style={{ position: "absolute", left: x - 16, top: 884, width: 32, height: 40, background: GOLD }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 6, height: 900, background: "linear-gradient(180deg, #5a3a20, #1a0e06 60%)", borderTop: "10px solid #7a5230" }} />
    </AbsoluteFill>
  );
};

export const Parchment: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; scale?: number; children?: React.ReactNode }> = ({ x, y, w, h, rot = 0, scale = 1, children }) => (
  <div
    style={{
      position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, background: "#f3deb0", border: `8px solid #6e4823`, boxSizing: "border-box",
      boxShadow: "0 12px 0 rgba(0,0,0,0.35)", transform: `rotate(${rot}deg) scale(${scale})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: font.sans, fontWeight: 800, color: "#3a2208", textAlign: "center", lineHeight: 1.1,
    }}
  >
    {children}
  </div>
);

// ───────── estrada e cancela do passo sensível ─────────

export const Road: React.FC<{ camX: number }> = ({ camX }) => (
  <AbsoluteFill>
    <Landscape biome="sunset" camX={camX} />
    <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 6, height: 900, background: "linear-gradient(180deg, #3b2a3f, #140b18 60%)", borderTop: "10px solid #7a4a63" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, height: 14, backgroundImage: "repeating-linear-gradient(90deg, #ffe9c9 0 70px, transparent 70px 150px)", backgroundPosition: `${-camX}px 0` }} />
    </div>
  </AbsoluteFill>
);

/** Cancela com semáforo: `open` 0..1 levanta o braço e troca a luz para verde. */
export const Gate: React.FC<{ x: number; open: number; scale?: number; arm?: number }> = ({ x, open, scale = 1, arm = 450 }) => {
  const f = useF();
  const blink = open < 0.5 && Math.floor(f / 8) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: x, top: FLOOR, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
      <div style={{ position: "absolute", left: -arm, top: -300, width: arm, height: 48, transformOrigin: "100% 50%", transform: `rotate(${open * 78}deg)`, backgroundImage: `repeating-linear-gradient(115deg, ${CORAL} 0 50px, #ffffff 50px 100px)`, border: `8px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: -24, top: -380, width: 70, height: 380, background: "#475569", border: `8px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: -50, top: -560, width: 122, height: 200, background: INK }}>
        <div style={{ position: "absolute", left: 26, top: 18, width: 70, height: 70, background: open < 0.5 ? CORAL : "#4a2029", opacity: blink ? 0.6 : 1, boxShadow: open < 0.5 ? `0 0 50px ${CORAL}` : undefined }} />
        <div style={{ position: "absolute", left: 26, top: 110, width: 70, height: 70, background: open >= 0.5 ? MINT : "#17402f", boxShadow: open >= 0.5 ? `0 0 60px ${MINT}` : undefined }} />
      </div>
    </div>
  );
};

export const Crate: React.FC<{ x: number; y: number; w: number; h: number; label: string; color: string; k: number }> = ({ x, y, w, h, label, color, k }) => (
  <div
    style={{
      position: "absolute", left: x, top: y - (1 - k) * 420, width: w, height: h, background: color, border: `8px solid ${INK}`, boxSizing: "border-box", opacity: Math.min(1, k * 3),
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.mono, fontWeight: 700, fontSize: 42, color: INK, boxShadow: "inset 0 -14px 0 rgba(0,0,0,0.18)",
    }}
  >
    {label}
  </div>
);

/**
 * Câmera da cena: zoom e deslocamento de `from` para `to` ao longo da cena, com um soco curto na entrada.
 * O quadro 0 já sai completo (sem fade).
 */
export type Cam = { z: number; x?: number; y?: number };
export const Scene: React.FC<{ bg: React.ReactNode; from?: Cam; to?: Cam; punch?: number; shakeAt?: number; children: React.ReactNode }> = ({
  bg, from = { z: 1 }, to = { z: 1.04 }, punch = 0.07, shakeAt, children,
}) => {
  const f = useF();
  const { durationInFrames, fps } = useVideoConfig();
  const t = interpolate(f, [0, (durationInFrames * 30) / fps], [0, 1], { easing: Easing.inOut(Easing.quad), ...CLAMP });
  const mix = (a: number, b: number) => a + (b - a) * t;
  const z = mix(from.z, to.z) * (1 + punch * (1 - lerp(f, 0, 9, 0, 1)));
  const s = shakeAt !== undefined && f >= shakeAt && f < shakeAt + 10 ? 1 - (f - shakeAt) / 10 : 0;
  const x = mix(from.x ?? 0, to.x ?? 0) + Math.sin(f * 3.1) * 14 * s;
  const y = mix(from.y ?? 0, to.y ?? 0) + Math.cos(f * 2.7) * 10 * s;
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${z})`, transformOrigin: "46% 55%" }}>
      {bg}
      {children}
    </AbsoluteFill>
  );
};
