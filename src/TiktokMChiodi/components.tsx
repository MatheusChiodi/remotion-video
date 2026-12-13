import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadPlus } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadPixel } from "@remotion/google-fonts/PixelifySans";
import { loadFont as loadBungee } from "@remotion/google-fonts/Bungee";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const jb = loadJetBrains("normal", { weights: ["500", "700"], subsets: ["latin"] });
const plus = loadPlus("normal", { weights: ["600", "800"], subsets: ["latin"] });
const pixel = loadPixel("normal", { weights: ["700"], subsets: ["latin"] });
const bungee = loadBungee("normal", { weights: ["400"], subsets: ["latin"] });

export const FPS = 60;
export const TOTAL_FRAMES = 3600; // 60 s exatos a 60 fps
export const W = 1080;
export const H = 1920;
/** Toda a animação foi autorada em "frames de 30 fps"; useF devolve o frame fracionário nessa escala → movimento liso a 60 fps. */
export const BASE_FPS = 30;
export const useF = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (f * BASE_FPS) / fps;
};

export const font = { mono: jb.fontFamily, sans: plus.fontFamily, pixel: pixel.fontFamily, impact: bungee.fontFamily };
export const C = {
  bg1: "#070f24",
  bg2: "#0f2d57",
  cyan: "#4be4ff",
  amber: "#ffb86c",
  coral: "#ff5555",
  green: "#7dffb2",
  text: "#f4f7ff",
  dim: "rgba(244,247,255,0.62)",
  panel: "#0b1220",
};

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** 0→1 com ease-out forte; começa em `start` (frames de 30 fps locais da cena). */
export const enter = (f: number, start: number, dur = 18) =>
  interpolate(f, [start, start + dur], [0, 1], { easing: ease, ...CLAMP });

/** Fundo: gradiente + feixes de luz + bokeh flutuante (determinístico). */
export const Backdrop: React.FC<{ hue?: string }> = ({ hue = C.cyan }) => {
  const f = useF();
  const drift = Math.sin(f / 90) * 50;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg1} 0%, ${C.bg2} 100%)` }}>
      <div
        style={{
          position: "absolute", left: 100 + drift, top: 200, width: 820, height: 820, borderRadius: "50%",
          background: `radial-gradient(circle, ${hue}38, ${hue}00 65%)`, filter: "blur(30px)",
        }}
      />
      <div
        style={{
          position: "absolute", left: -200 - drift, top: 900, width: 900, height: 900, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,184,108,0.16), rgba(255,184,108,0) 65%)", filter: "blur(40px)",
        }}
      />
      {Array.from({ length: 22 }).map((_, i) => {
        const x = random(`bx${i}`) * W;
        const size = 10 + random(`bs${i}`) * 46;
        const speed = 0.25 + random(`bv${i}`) * 0.7;
        const y = H + 80 - ((f * speed * 2 + random(`by${i}`) * H * 1.4) % (H + 160));
        const o = 0.07 + random(`bo${i}`) * 0.16;
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: x + Math.sin(f / 40 + i) * 20, top: y, width: size, height: size,
              borderRadius: "50%", background: i % 3 ? C.cyan : C.amber, opacity: o, filter: `blur(${size > 30 ? 6 : 1}px)`,
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute", inset: 0,
          backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 2px, transparent 2px)",
          backgroundSize: "54px 54px", backgroundPosition: `0 ${(f * 0.4) % 54}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Acabamento de cinema: vinheta, grão de filme tremendo e leve split de cor nas bordas. */
export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  const jx = Math.floor(random(`gx${Math.floor(frame / 2)}`) * 256);
  const jy = Math.floor(random(`gy${Math.floor(frame / 2)}`) * 256);
  return (
    <>
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("tiktok-mchiodi/grain.png")})`,
          backgroundPosition: `${jx}px ${jy}px`,
          mixBlendMode: "overlay",
          opacity: 0.16,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(2,6,18,0.55) 100%)",
          pointerEvents: "none",
        }}
      />
    </>
  );
};

export const Watermark: React.FC = () => (
  <div
    style={{
      position: "absolute", left: 60, top: 140, display: "flex", alignItems: "center", gap: 12,
      opacity: 0.4, fontFamily: font.sans, fontWeight: 800, fontSize: 34, color: C.text,
    }}
  >
    <Img src={staticFile("logo.png")} style={{ width: 52, height: 44, objectFit: "contain" }} />
    MChiodi
  </div>
);

/** Câmera virtual por cena: entrada com zoom+blur que assenta, depois push-in lento. */
export const SceneCam: React.FC<{ children: React.ReactNode; shakeAt?: number }> = ({ children, shakeAt }) => {
  const f = useF();
  const { durationInFrames, fps } = useVideoConfig();
  const total = (durationInFrames * BASE_FPS) / fps;
  const e = interpolate(f, [0, 10], [0, 1], { easing: ease, ...CLAMP });
  const push = interpolate(f, [0, total], [1, 1.055], { ...CLAMP });
  const scale = push * (1 + (1 - e) * 0.1);
  const blur = (1 - e) * 14;
  const ox = Math.sin(f / 50) * 6;
  const oy = Math.cos(f / 60) * 5 - (1 - e) * 30;
  let sx = 0;
  let sy = 0;
  if (shakeAt !== undefined && f >= shakeAt && f < shakeAt + 10) {
    const k = 1 - (f - shakeAt) / 10;
    sx = Math.sin(f * 3.1) * 16 * k;
    sy = Math.cos(f * 2.7) * 12 * k;
  }
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, e * 1.4),
        transform: `translate(${ox + sx}px, ${oy + sy}px) scale(${scale})`,
        transformOrigin: "50% 40%",
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Área segura do painel de conteúdo: x 60–960, y 200–1060. */
export const Panel: React.FC<{
  children: React.ReactNode;
  title?: string;
  accent?: string;
  style?: React.CSSProperties;
}> = ({ children, title, accent = C.cyan, style }) => {
  const f = useF();
  const pop = spring({ frame: f, fps: BASE_FPS, config: { damping: 200 } });
  const sweep = interpolate(f, [4, 34], [-40, 140], CLAMP);
  return (
    <div
      style={{
        position: "absolute", left: 60, top: 220, width: 900, height: 700, borderRadius: 36,
        background: "rgba(11,18,32,0.82)",
        border: `2px solid ${accent}66`,
        boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 70px ${accent}2a`,
        padding: 44, boxSizing: "border-box", overflow: "hidden",
        opacity: pop, transform: `translateY(${(1 - pop) * 60}px) scale(${0.96 + pop * 0.04})`,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: "24%",
          background: `linear-gradient(100deg, transparent, ${accent}30, transparent)`,
          transform: "skewX(-18deg)", pointerEvents: "none",
        }}
      />
      {title ? (
        <div
          style={{
            fontFamily: font.sans, fontWeight: 800, fontSize: 40, color: accent, letterSpacing: 1,
            textTransform: "uppercase", marginBottom: 28,
          }}
        >
          {title}
        </div>
      ) : null}
      {children}
    </div>
  );
};

export type Word = { text: string; start: number; end: number };

/** Legenda karaokê: até 3 palavras, a palavra falada "pula" e brilha. */
export const Captions: React.FC<{ words: Word[]; frame: number }> = ({ words, frame }) => {
  const t = frame / FPS;
  const idx = words.findIndex((w) => t >= w.start && t < w.end);
  if (idx < 0) return null;
  const chunk = Math.floor(idx / 3);
  const slice = words.slice(chunk * 3, chunk * 3 + 3);
  return (
    <div
      style={{
        position: "absolute", left: 40, width: 920, top: 1490, display: "flex", justifyContent: "center",
        gap: 34, fontFamily: font.sans, fontWeight: 800, fontSize: 78,
        WebkitTextStroke: "2px rgba(5,10,25,0.9)", paintOrder: "stroke fill",
      }}
    >
      {slice.map((w, i) => {
        const gi = chunk * 3 + i;
        const active = gi === idx;
        const since = (t - w.start) * 30;
        const bounce = active ? 1 + Math.max(0, 0.05 - since * 0.01) : 1;
        return (
          <span
            key={gi}
            style={{
              color: active ? C.cyan : C.text,
              display: "inline-block",
              transform: `scale(${active ? 1.04 * bounce : 1}) translateY(${active ? -4 : 0}px)`,
              textShadow: active
                ? `0 4px 0 rgba(0,0,0,0.6), 0 0 28px ${C.cyan}aa`
                : "0 4px 0 rgba(0,0,0,0.6)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/** Texto de código colorido, revelado por nº de caracteres. */
export type Seg = [text: string, color?: string];
export const Code: React.FC<{ lines: Seg[][]; chars: number; size?: number }> = ({ lines, chars, size = 36 }) => {
  let left = chars;
  return (
    <div style={{ fontFamily: font.mono, fontWeight: 500, fontSize: size, lineHeight: 1.45, color: C.text, whiteSpace: "pre" }}>
      {lines.map((segs, li) => {
        const out = segs.map(([text, color], si) => {
          const take = Math.max(0, Math.min(text.length, left));
          left -= take;
          return (
            <span key={si} style={{ color: color ?? C.text }}>
              {text.slice(0, take)}
            </span>
          );
        });
        left -= 1;
        return <div key={li} style={{ minHeight: size * 1.45 }}>{out}</div>;
      })}
    </div>
  );
};

export const totalChars = (lines: Seg[][]) =>
  lines.reduce((n, l) => n + l.reduce((m, [t]) => m + t.length, 0) + 1, 0);
