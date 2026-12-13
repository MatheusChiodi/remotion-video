import { AbsoluteFill, interpolate, random, staticFile } from "remotion";
import { font, useF } from "./components";

/** Mundo 2D em pixel art com parallax. Tamanho do pixel global = PX (inteiro). */
export const PX = 10;
export const GROUND_Y = 1380; // topo do chão (px de tela)

export type Biome = "night" | "neon" | "day" | "sunset" | "cave" | "void";

const SKY: Record<Biome, { sky: string[]; far: string; mid: string; star: boolean }> = {
  night: { sky: ["#0b1026", "#121a3a", "#1b2650", "#26356a", "#334683"], far: "#1a2347", mid: "#223062", star: true },
  neon: { sky: ["#140826", "#240c40", "#3a125e", "#57187c", "#7a1f8f"], far: "#33104f", mid: "#4c1670", star: true },
  day: { sky: ["#4aa3ff", "#64b2ff", "#82c3ff", "#a4d4ff", "#c8e8ff"], far: "#6f8fc0", mid: "#4f9a4a", star: false },
  sunset: { sky: ["#241736", "#45204f", "#7a2d5c", "#c24a5c", "#ff8a5c"], far: "#3a1f45", mid: "#55294a", star: false },
  cave: { sky: ["#0d0909", "#160f0f", "#1f1414", "#291919", "#331f1f"], far: "#241616", mid: "#2e1c1c", star: false },
  void: { sky: ["#05060d", "#080a16", "#0b0e1f", "#0f1328", "#131832"], far: "#0d1024", mid: "#131833", star: true },
};

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Céu em faixas com transição pontilhada (dither) + estrelas que piscam. */
export const Sky: React.FC<{ biome: Biome }> = ({ biome }) => {
  const f = useF();
  const pal = SKY[biome];
  const bandH = 260;
  return (
    <AbsoluteFill style={{ background: pal.sky[0] }}>
      <svg width={1080} height={1920} shapeRendering="crispEdges" style={{ position: "absolute", inset: 0 }}>
        {pal.sky.map((c, i) => (
          <rect key={c} x={0} y={i * bandH + 200} width={1080} height={1920} fill={c} />
        ))}
        {/* dither nas bordas das faixas */}
        {pal.sky.slice(1).map((c, i) => {
          const y0 = (i + 1) * bandH + 200 - PX * 2;
          const cells: string[] = [];
          for (let x = 0; x < 1080; x += PX) for (let k = 0; k < 2; k++) if ((x / PX + k) % 2 === 0) cells.push(`M${x} ${y0 + k * PX}h${PX}v${PX}h-${PX}z`);
          return <path key={`d${i}`} d={cells.join("")} fill={c} />;
        })}
        {pal.star
          ? Array.from({ length: 40 }).map((_, i) => {
              const x = Math.floor((random(`sx${i}`) * 1080) / PX) * PX;
              const y = Math.floor((random(`sy${i}`) * 1000) / PX) * PX + 120;
              const on = Math.sin(f / 6 + i * 1.7) > -0.3;
              return <rect key={i} x={x} y={y} width={PX} height={PX} fill="#ffffff" opacity={on ? 0.85 : 0.25} />;
            })
          : null}
      </svg>
    </AbsoluteFill>
  );
};

/** Silhueta de montanhas/morros em colunas de PX, com parallax. */
export const Ridge: React.FC<{ color: string; base: number; amp: number; seed: number; camX: number; factor: number; detail?: number }> = ({
  color, base, amp, seed, camX, factor, detail = 1,
}) => {
  const cols: string[] = [];
  const off = camX * factor;
  for (let x = 0; x < 1080 + PX; x += PX) {
    const wx = (x + off) / 140;
    const h =
      Math.sin(wx * 0.9 * detail + seed) * 0.5 +
      Math.sin(wx * 2.3 * detail + seed * 2) * 0.25 +
      Math.sin(wx * 5.1 * detail + seed * 3) * 0.12;
    const top = Math.round((base - (h + 0.9) * amp) / PX) * PX;
    cols.push(`M${x} ${top}h${PX}V1920h-${PX}z`);
  }
  return (
    <svg width={1080} height={1920} shapeRendering="crispEdges" style={{ position: "absolute", inset: 0 }}>
      <path d={cols.join("")} fill={color} />
    </svg>
  );
};

/** Paisagem completa: céu + 2 camadas de relevo + nuvens. */
export const Landscape: React.FC<{ biome: Biome; camX?: number }> = ({ biome, camX = 0 }) => {
  const f = useF();
  const pal = SKY[biome];
  return (
    <>
      <Sky biome={biome} />
      <Ridge color={pal.far} base={1060} amp={260} seed={1.3} camX={camX} factor={0.15} />
      {biome !== "cave" && biome !== "void"
        ? Array.from({ length: 4 }).map((_, i) => {
            const x = ((random(`c${i}`) * 1400 - f * (0.6 + i * 0.2) - camX * 0.25) % 1400 + 1400) % 1400 - 200;
            return <Cloud key={i} x={Math.round(x / PX) * PX} y={260 + i * 120} />;
          })
        : null}
      <Ridge color={pal.mid} base={1260} amp={160} seed={4.1} camX={camX} factor={0.45} detail={1.6} />
    </>
  );
};

const Cloud: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={260} height={90} shapeRendering="crispEdges" style={{ position: "absolute", left: x, top: y, opacity: 0.85 }}>
    <path d="M20 40h220v30H20zM50 20h120v20H50zM90 0h50v20H90zM0 50h20v20H0zM240 50h20v20h-20z" fill="#e8f1ff" />
    <path d="M20 70h220v20H20z" fill="#b9cbea" />
  </svg>
);

/** Chão de blocos (grama + terra) a partir de GROUND_Y. */
export const Ground: React.FC<{ camX?: number; top?: "grass_side" | "neon" | "magic" | "stone" | "obsidian" }> = ({ camX = 0, top = "grass_side" }) => {
  const tile = PX * 16;
  const off = -(((camX % tile) + tile) % tile);
  const url = (n: string) => `url(${staticFile(`tiktok-mchiodi/tex/${n}.png`)})`;
  return (
    <div style={{ position: "absolute", left: 0, top: GROUND_Y, width: 1080, height: 1920 - GROUND_Y, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: off, top: 0, width: 1080 + tile * 2, height: tile, backgroundImage: url(top), backgroundSize: `${tile}px ${tile}px`, imageRendering: "pixelated" }} />
      <div style={{ position: "absolute", left: off, top: tile, width: 1080 + tile * 2, height: 600, backgroundImage: url("dirt"), backgroundSize: `${tile}px ${tile}px`, imageRendering: "pixelated", filter: "brightness(0.7)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 70%)" }} />
    </div>
  );
};

/** Bloco 2D texturizado (pixelado). */
export const Block: React.FC<{ tex: string; x: number; y: number; size?: number; glow?: string; style?: React.CSSProperties }> = ({ tex, x, y, size = PX * 16, glow, style }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: size, height: size,
      backgroundImage: `url(${staticFile(`tiktok-mchiodi/tex/${tex}.png`)})`, backgroundSize: "100% 100%", imageRendering: "pixelated",
      boxShadow: `inset -${PX}px -${PX}px 0 rgba(0,0,0,0.28), inset ${PX}px ${PX}px 0 rgba(255,255,255,0.12)${glow ? `, 0 0 50px ${glow}` : ""}`,
      ...style,
    }}
  />
);

/** Placa de madeira com texto. */
export const Sign: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; k?: number; color?: string }> = ({ x, y, w, children, k = 1, color = "#fff6dc" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, transformOrigin: "50% 100%", transform: `scale(${k})`, opacity: Math.min(1, k * 2) }}>
    <div
      style={{
        padding: `${PX * 2}px ${PX * 3}px`, background: "#9a6a37", border: `${PX}px solid #4a2f14`, boxShadow: `inset 0 -${PX}px 0 #7a5228, 0 ${PX}px 0 rgba(0,0,0,0.4)`,
        fontFamily: font.pixel, fontWeight: 700, fontSize: 52, color, textAlign: "center", lineHeight: 1.15, textShadow: `4px 4px 0 #4a2f14`,
      }}
    >
      {children}
    </div>
    <div style={{ margin: "0 auto", width: PX * 3, height: 120, background: "#6e4823", borderLeft: `${PX}px solid #4a2f14` }} />
  </div>
);

/** Monitor pixel (tela do Claude Code). */
export const Monitor: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; glow?: string }> = ({ x, y, w, h, children, glow = "#4be4ff" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div
      style={{
        width: w, height: h, background: "#0a1122", border: `${PX * 2}px solid #2c3446`, outline: `${PX}px solid #11151f`,
        boxShadow: `0 0 80px ${glow}55, inset 0 0 60px ${glow}22`, padding: PX * 3, boxSizing: "border-box", overflow: "hidden", position: "relative",
      }}
    >
      {children}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 6px)" }} />
    </div>
    <div style={{ margin: "0 auto", width: PX * 6, height: PX * 6, background: "#2c3446" }} />
    <div style={{ margin: "0 auto", width: PX * 18, height: PX * 2, background: "#2c3446" }} />
  </div>
);

/** Orbe de XP. */
export const Orb: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <div style={{ position: "absolute", left: Math.round(x / PX) * PX, top: Math.round(y / PX) * PX, width: PX * 3, height: PX * 3, background: "#b6ff5c",
    boxShadow: `0 0 24px #7dff6a, inset -${PX}px -${PX}px 0 #5fbf2a`, opacity: 0.6 + 0.4 * Math.sin(t / 3) }} />
);

/** Barra de itens estilo jogo. */
export const Hotbar: React.FC<{ items: { label: string; tex: string; k: number }[]; y: number; active?: number }> = ({ items, y, active = -1 }) => {
  const size = 200;
  return (
    <div style={{ position: "absolute", left: 540 - (items.length * (size + 12)) / 2, top: y, display: "flex", gap: 12 }}>
      {items.map((it, i) => (
        <div key={i} style={{ width: size, textAlign: "center" }}>
          <div style={{ width: size, height: size, background: "rgba(20,20,30,0.75)", border: `${PX}px solid ${i === active ? "#ffffff" : "#5a5a6a"}`, boxSizing: "border-box",
            display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Block tex={it.tex} x={0} y={0} size={120} style={{ position: "relative", transform: `scale(${it.k}) rotate(${(1 - it.k) * 90}deg)` }} />
          </div>
          <div style={{ fontFamily: font.pixel, fontWeight: 700, fontSize: 40, color: "#fff", marginTop: 8, opacity: it.k, textShadow: "4px 4px 0 #000" }}>{it.label}</div>
        </div>
      ))}
    </div>
  );
};

/** Faixa de título pixel (banner) que entra varrendo. */
export const Banner: React.FC<{ text: string; color?: string; at?: number; y?: number; size?: number }> = ({ text, color = "#ffe27a", at = 0, y = 230, size = 120 }) => {
  const f = useF();
  const k = interpolate(f, [at, at + 8], [0, 1], { easing: (x) => 1 - (1 - x) ** 3, ...CLAMP });
  const depth = Array.from({ length: 8 }, (_, i) => `${i + 1}px ${i + 1}px 0 #3a2208`).join(",");
  return (
    <div style={{ position: "absolute", top: y, left: 60, width: 900, textAlign: "center", clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
      <div style={{ fontFamily: font.pixel, fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: `${depth}, 0 0 40px rgba(0,0,0,0.6)` }}>{text}</div>
    </div>
  );
};

/** Partículas quadradas (poeira/brilho). */
export const Burst: React.FC<{ x: number; y: number; t: number; color?: string; n?: number; spread?: number }> = ({ x, y, t, color = "#ffffff", n = 12, spread = 260 }) => {
  if (t < 0 || t > 20) return null;
  const k = t / 20;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`b${i}`) * 0.4;
        const r = spread * k * (0.6 + random(`r${i}`) * 0.5);
        return (
          <div key={i} style={{ position: "absolute", left: Math.round((x + Math.cos(a) * r) / PX) * PX, top: Math.round((y + Math.sin(a) * r + k * k * 120) / PX) * PX,
            width: PX * 2, height: PX * 2, background: i % 3 ? color : "#ffffff", opacity: 1 - k }} />
        );
      })}
    </>
  );
};

/** Transição em blocos: quadrados cobrem e revelam a tela em diagonal (t em frames 30 relativos ao corte). */
export const BlockWipe: React.FC<{ t: number; color?: string }> = ({ t, color = "#05060d" }) => {
  if (t < -8 || t > 8) return null;
  const S = 120;
  const cols = 9;
  const rows = 16;
  const cells: string[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const d = (c + r * 0.6) / (cols + rows * 0.6); // 0..1 diagonal
      const local = t < 0 ? (t + 8) / 8 - d * 0.6 : 1 - (t / 8 - d * 0.6);
      const s = Math.max(0, Math.min(1, local * 2.5));
      if (s <= 0) continue;
      const size = Math.round((S * s) / PX) * PX;
      const o = (S - size) / 2;
      cells.push(`M${c * S + o} ${r * S + o}h${size}v${size}h-${size}z`);
    }
  return (
    <svg width={1080} height={1920} shapeRendering="crispEdges" style={{ position: "absolute", inset: 0 }}>
      <path d={cells.join("")} fill={color} />
    </svg>
  );
};
