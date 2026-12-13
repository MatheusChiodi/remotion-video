import { loadFont as loadDisplay } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { palette } from "./repo";

// Serifa + sans + mono, o mesmo trio tipográfico do hero.svg do README
const display = loadDisplay("normal", { weights: ["400"], subsets: ["latin"] });
const displayItalic = loadDisplay("italic", { weights: ["400"], subsets: ["latin"] });
const sans = loadSans("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["400", "700"], subsets: ["latin"] });

export const fonts = {
  display: display.fontFamily,
  displayItalic: displayItalic.fontFamily,
  body: sans.fontFamily,
  mono: mono.fontFamily,
};

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const DESIGN = { width: 1080, height: 1350 };

export const pop = (frame: number, fps: number, delay = 0) =>
  spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 160 } });

export const rise = (progress: number, distance = 40) => ({
  opacity: progress,
  transform: `translateY(${(1 - progress) * distance}px)`,
});

export const typed = (text: string, frame: number, start: number, perFrame = 1.4) =>
  text.slice(0, Math.max(0, Math.floor((frame - start) * perFrame)));

export type Tone = keyof typeof palette;

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  const scale = Math.min(width / DESIGN.width, height / DESIGN.height);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: DESIGN.width,
          height: DESIGN.height,
          transform: `scale(${scale})`,
          flexShrink: 0,
          position: "relative",
          fontFamily: fonts.body,
          color: palette.bright,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Fundo de mesa de edição: régua de timecode correndo e vinheta
export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = (frame * 1.2) % 80;
  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(90deg, ${palette.border}55 0 1px, transparent 1px 80px), repeating-linear-gradient(90deg, ${palette.border}26 0 1px, transparent 1px 16px)`,
          backgroundPosition: `${-drift}px 0`,
          maskImage: "linear-gradient(180deg, transparent 0%, black 30%, black 70%, transparent 100%)",
          opacity: 0.5,
        }}
      />
      <AbsoluteFill
        style={{ background: `radial-gradient(circle at 50% 30%, ${palette.accent}24, transparent 55%)` }}
      />
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, #000b 100%)" }}
      />
    </AbsoluteFill>
  );
};

export const Title: React.FC<{
  children: React.ReactNode;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 88, style }) => (
  <div
    style={{
      fontFamily: fonts.display,
      fontSize: size,
      lineHeight: 1.04,
      letterSpacing: -1,
      textAlign: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

// Destaque em itálico laranja, como no hero do README
export const Accent: React.FC<{ children: React.ReactNode; tone?: Tone }> = ({
  children,
  tone = "accent",
}) => (
  <span style={{ color: palette[tone], fontFamily: fonts.displayItalic, fontStyle: "italic" }}>
    {children}
  </span>
);

export const Center: React.FC<{
  children: React.ReactNode;
  gap?: number;
  style?: React.CSSProperties;
}> = ({ children, gap = 40, style }) => (
  <AbsoluteFill
    style={{
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      gap,
      padding: 70,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

export const Window: React.FC<{
  title: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, children, style }) => (
  <div
    style={{
      width: 940,
      borderRadius: 22,
      overflow: "hidden",
      background: palette.panel,
      border: `1.5px solid ${palette.border}`,
      boxShadow: `0 40px 120px #000b, 0 0 80px ${palette.accent}14`,
      ...style,
    }}
  >
    <div
      style={{
        height: 52,
        background: palette.chrome,
        display: "flex",
        alignItems: "center",
        padding: "0 22px",
        gap: 10,
      }}
    >
      {["#f07b7b", "#e8bd6a", palette.ok].map((c) => (
        <div key={c} style={{ width: 14, height: 14, borderRadius: 99, background: c }} />
      ))}
      <div
        style={{
          flex: 1,
          textAlign: "center",
          marginRight: 70,
          fontFamily: fonts.mono,
          fontSize: 19,
          color: palette.dim,
        }}
      >
        {title}
      </div>
    </div>
    {children}
  </div>
);

export const Cursor: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <span style={{ color: palette.accent, opacity: Math.floor(frame / 15) % 2 === 0 ? 1 : 0 }}>█</span>
  );
};

// Marca do repo: claquete estilizada (play dentro de um quadro com cantos de corte)
export const Mark: React.FC<{ size: number; progress: number; glow?: number }> = ({
  size,
  progress,
  glow = 0,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    style={{ overflow: "visible", filter: `drop-shadow(0 0 ${30 * glow}px ${palette.accent}aa)` }}
  >
    <rect
      x={8}
      y={8}
      width={104}
      height={104}
      rx={26}
      fill={palette.panel}
      stroke={palette.border}
      strokeWidth={2}
      opacity={progress}
      transform={`rotate(${(1 - progress) * -30} 60 60)`}
    />
    <path
      d="M48 38 L84 60 L48 82 Z"
      fill={palette.accent}
      strokeLinejoin="round"
      stroke={palette.accent}
      strokeWidth={6}
      transform={`translate(${(1 - progress) * -40} 0)`}
      opacity={progress}
    />
    {[
      "M22 36 V22 H36",
      "M84 22 H98 V36",
      "M98 84 V98 H84",
      "M36 98 H22 V84",
    ].map((d, i) => (
      <path
        key={d}
        d={d}
        fill="none"
        stroke={palette.bright}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={Math.min(1, Math.max(0, progress * 1.6 - i * 0.15))}
      />
    ))}
  </svg>
);
