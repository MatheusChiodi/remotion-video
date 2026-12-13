import {
  Img,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { copy, palette } from "./repo";
import {
  Accent,
  Center,
  CLAMP,
  Cursor,
  fonts,
  Mark,
  pop,
  rise,
  Title,
  typed,
  Window,
} from "./components";

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const punch = pop(frame, fps, 56);
  const dim = interpolate(frame, [52, 66], [1, 0.35], CLAMP);
  return (
    <Center gap={26}>
      {copy.hook.chores.map((chore, i) => {
        const p = pop(frame, fps, 4 + i * 12);
        const strike = interpolate(frame, [22 + i * 10, 36 + i * 10], [0, 100], CLAMP);
        return (
          <div
            key={chore.label}
            style={{
              ...rise(p, 30),
              opacity: p * dim,
              width: 840,
              padding: "26px 34px",
              borderRadius: 18,
              background: palette.panel,
              border: `1.5px solid ${palette.border}`,
              display: "flex",
              alignItems: "center",
              gap: 24,
              fontSize: 42,
              fontWeight: 500,
              color: palette.text,
              position: "relative",
            }}
          >
            <span style={{ fontFamily: fonts.mono, color: palette.accent, fontWeight: 700 }}>⏱</span>
            {chore.label}
            <span style={{ marginLeft: "auto", fontFamily: fonts.mono, color: palette.dim, fontSize: 34 }}>
              {chore.time}
            </span>
            <div
              style={{
                position: "absolute",
                left: 30,
                top: "50%",
                height: 4,
                width: `${strike * 0.9}%`,
                background: palette.accent,
                borderRadius: 2,
              }}
            />
          </div>
        );
      })}
      <Title size={104} style={{ ...rise(punch, 50), marginTop: 36 }}>
        E se o vídeo fosse <Accent>código</Accent>?
      </Title>
    </Center>
  );
};

export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mark = pop(frame, fps, 0);
  const name = pop(frame, fps, 14);
  const tag = pop(frame, fps, 34);
  const glow = interpolate(frame, [0, 14, 80], [0, 1, 0.4], CLAMP);
  return (
    <Center gap={34}>
      <Mark size={260} progress={mark} glow={glow} />
      <div
        style={{
          fontFamily: fonts.mono,
          fontSize: 116,
          fontWeight: 700,
          letterSpacing: -4,
          opacity: name,
          transform: `scale(${0.85 + name * 0.15})`,
        }}
      >
        remotion<span style={{ color: palette.accent }}>-</span>video
      </div>
      <Title size={64} style={{ color: palette.text, ...rise(tag) }}>
        Anúncios de produto <Accent>escritos em React</Accent>.
      </Title>
    </Center>
  );
};

const TOKEN_COLORS: Record<string, string> = {
  dim: palette.dim,
  key: palette.voice,
  str: palette.accent,
  num: palette.ok,
};

export const Code: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = pop(frame, fps, 0);
  const win = pop(frame, fps, 8);
  // Digita o JSON inteiro em sequência, caractere a caractere
  let budget = Math.max(0, Math.floor((frame - 18) * 4.2));
  return (
    <Center gap={44}>
      <Title size={96} style={rise(title, 40)}>
        O roteiro é um <Accent>JSON</Accent>.
      </Title>
      <Window title={copy.code.file} style={rise(win, 70)}>
        <div style={{ padding: "26px 34px 34px", fontFamily: fonts.mono, fontSize: 28, lineHeight: 1.6 }}>
          {copy.code.lines.map((line, i) => {
            const parts: React.ReactNode[] = [];
            for (let j = 0; j < line.length; j += 2) {
              const text = line[j + 1];
              const shown = text.slice(0, budget);
              budget -= shown.length;
              parts.push(
                <span key={j} style={{ color: TOKEN_COLORS[line[j]] }}>
                  {shown}
                </span>,
              );
            }
            return (
              <div key={i} style={{ whiteSpace: "pre", minHeight: "1.6em" }}>
                {parts}
              </div>
            );
          })}
          <Cursor />
        </div>
      </Window>
    </Center>
  );
};

const BARS = 46;

export const Voice: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = pop(frame, fps, 0);
  const quote = pop(frame, fps, 10);
  const wave = interpolate(frame, [22, 34], [0, 1], CLAMP);
  return (
    <Center gap={46}>
      <Title size={96} style={rise(title, 40)}>
        Voz <Accent>neural</Accent>, offline.
      </Title>
      <div
        style={{
          fontFamily: fonts.mono,
          fontSize: 34,
          color: palette.accent,
          padding: "18px 30px",
          borderRadius: 14,
          background: palette.panel,
          border: `1.5px solid ${palette.border}`,
          ...rise(quote, 30),
        }}
      >
        "text": "Quantos apps você abre?"
      </div>
      <div style={{ fontSize: 44, color: palette.dim, opacity: wave }}>↓</div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, height: 240 }}>
        {Array.from({ length: BARS }, (_, i) => {
          // Envelope de sílabas: ondas lentas multiplicadas por ruído determinístico
          const syllable = Math.abs(Math.sin(i * 0.55 + frame * 0.22));
          const jitter = 0.35 + random(`bar-${i}-${Math.floor(frame / 2)}`) * 0.65;
          const edge = Math.sin((i / (BARS - 1)) * Math.PI);
          const h = 14 + 220 * syllable * jitter * edge * wave;
          return (
            <div
              key={i}
              style={{
                width: 12,
                height: h,
                borderRadius: 6,
                background: i % 7 === 0 ? palette.accent : palette.voice,
                opacity: 0.55 + 0.45 * edge,
              }}
            />
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", width: 900 }}>
        {copy.voice.badges.map((badge, i) => {
          const p = pop(frame, fps, 40 + i * 8);
          return (
            <div
              key={badge}
              style={{
                padding: "14px 26px",
                borderRadius: 99,
                fontSize: 32,
                fontWeight: 700,
                color: palette.bright,
                background: `${palette.accent}22`,
                border: `1.5px solid ${palette.accent}88`,
                opacity: p,
                transform: `scale(${0.6 + p * 0.4})`,
              }}
            >
              {badge}
            </div>
          );
        })}
      </div>
    </Center>
  );
};

// Linha do tempo esquemática do mix: cortes, falas e nível da música com ducking
const TL = { w: 900, cuts: [0.18, 0.42, 0.66, 0.86], voice: [[0.05, 0.16], [0.22, 0.38], [0.46, 0.62], [0.7, 0.83]] };

export const Score: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = pop(frame, fps, 0);
  const panel = pop(frame, fps, 8);
  const caption = pop(frame, fps, 30);
  const head = interpolate(frame, [24, 150], [0, 1], CLAMP);

  const duck = (x: number) =>
    TL.voice.reduce(
      (min, [a, b]) => Math.min(min, interpolate(x, [a - 0.03, a, b, b + 0.04], [1, 0.35, 0.35, 1], CLAMP)),
      1,
    );
  const points = Array.from({ length: 181 }, (_, i) => {
    const x = i / 180;
    const level = duck(x) * (0.55 + 0.45 * x);
    return `${x * TL.w},${150 - level * 110}`;
  }).join(" ");

  return (
    <Center gap={44}>
      <Title size={92} style={rise(title, 40)}>
        Trilha <Accent>gerada por código</Accent>.
      </Title>
      <Window title="mix — flintpad" style={rise(panel, 70)}>
        <div style={{ padding: "30px 20px 26px", fontFamily: fonts.mono, fontSize: 20, color: palette.dim }}>
          <svg width={TL.w} height={330} style={{ overflow: "visible" }}>
            <text x={0} y={18} fill={palette.dim} fontSize={20}>CORTES</text>
            <text x={0} y={62} fill={palette.voice} fontSize={20}>VOZ</text>
            <text x={0} y={152} fill={palette.accent} fontSize={20}>MÚSICA</text>
            {TL.voice.map(([a, b]) => (
              <rect
                key={a}
                x={a * TL.w}
                y={74}
                width={(b - a) * TL.w * Math.min(1, Math.max(0, (head - a) / (b - a)))}
                height={26}
                rx={6}
                fill={palette.voice}
              />
            ))}
            <g transform="translate(0 160)">
              <clipPath id="score-clip">
                <rect x={0} y={-40} width={head * TL.w} height={220} />
              </clipPath>
              <polyline
                points={points}
                fill="none"
                stroke={palette.accent}
                strokeWidth={4}
                clipPath="url(#score-clip)"
              />
            </g>
            {TL.cuts.map((c) => {
              const hit = interpolate(head, [c, c + 0.08], [0, 1], CLAMP);
              return (
                <g key={c}>
                  <line x1={c * TL.w} x2={c * TL.w} y1={30} y2={320} stroke={palette.border} strokeWidth={2} strokeDasharray="6 6" />
                  {hit > 0 && hit < 1 ? (
                    <circle cx={c * TL.w} cy={250} r={10 + hit * 70} fill="none" stroke={palette.accent} strokeWidth={3} opacity={1 - hit} />
                  ) : null}
                  <text x={c * TL.w + 8} y={318} fill={hit > 0 ? palette.accent : palette.dim} fontSize={18}>
                    BOOM
                  </text>
                </g>
              );
            })}
            <line x1={head * TL.w} x2={head * TL.w} y1={0} y2={330} stroke={palette.bright} strokeWidth={3} />
          </svg>
        </div>
      </Window>
      <div style={{ fontSize: 40, color: palette.text, textAlign: "center", ...rise(caption, 24) }}>
        {copy.score.caption}
      </div>
    </Center>
  );
};

export const Formats: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = pop(frame, fps, 0);
  const [vertical, portrait, square, wide] = copy.formats.frames;
  const Frame: React.FC<{ f: typeof vertical; scale: number; i: number }> = ({ f, scale, i }) => {
    const p = pop(frame, fps, 10 + i * 9);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, ...rise(p, 50) }}>
        <Img
          src={staticFile(f.src)}
          style={{
            width: f.w * scale,
            height: f.h * scale,
            objectFit: "cover",
            borderRadius: 14,
            border: `2px solid ${palette.border}`,
            boxShadow: "0 24px 60px #000a",
          }}
        />
        <div style={{ fontFamily: fonts.mono, fontSize: 28, fontWeight: 700, color: palette.accent }}>{f.ratio}</div>
      </div>
    );
  };
  return (
    <Center gap={40}>
      <Title size={88} style={rise(title, 40)}>
        Um componente. <Accent>Todo formato.</Accent>
      </Title>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
        <Frame f={vertical} scale={1.25} i={0} />
        <Frame f={portrait} scale={1.25} i={1} />
        <Frame f={square} scale={1.25} i={2} />
      </div>
      <Frame f={wide} scale={1.25} i={3} />
    </Center>
  );
};

export const Render: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const win = pop(frame, fps, 0);
  const progress = interpolate(frame, [34, 80], [0, 1], CLAMP);
  const done = frame >= 82;
  const doneP = pop(frame, fps, 82);
  const filled = Math.round(progress * 28);
  return (
    <Center gap={44}>
      <Title size={96} style={rise(win, 40)}>
        Um <Accent>comando</Accent>.
      </Title>
      <Window title="terminal — remotion-video" style={rise(win, 70)}>
        <div style={{ padding: "28px 32px 34px", fontFamily: fonts.mono, fontSize: 28, lineHeight: 1.7 }}>
          <div style={{ whiteSpace: "pre" }}>
            <span style={{ color: palette.accent }}>$ </span>
            <span style={{ color: palette.bright }}>{typed(copy.render.command, frame, 4, 1.6)}</span>
            {frame < 34 ? <Cursor /> : null}
          </div>
          {frame >= 34 ? (
            <div style={{ whiteSpace: "pre", color: palette.text }}>
              <span style={{ color: palette.accent }}>{"█".repeat(filled)}</span>
              <span style={{ color: palette.border }}>{"░".repeat(28 - filled)}</span>
              {`  ${Math.round(progress * 1128)}/1128`}
            </div>
          ) : null}
          {done ? (
            <div style={{ whiteSpace: "pre", ...rise(doneP, 10) }}>
              <span style={{ color: palette.ok }}>✓ </span>
              <span style={{ color: palette.bright }}>{copy.render.output}</span>
            </div>
          ) : null}
        </div>
      </Window>
    </Center>
  );
};

export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mark = pop(frame, fps, 0);
  const title = pop(frame, fps, 14);
  const link = pop(frame, fps, 34);
  const foot = pop(frame, fps, 54);
  const breathe = 1 + Math.sin(frame / 18) * 0.015;
  return (
    <Center gap={38}>
      <div style={{ transform: `scale(${breathe})` }}>
        <Mark size={200} progress={mark} glow={0.6} />
      </div>
      <Title size={104} style={rise(title, 50)}>
        Seu próximo vídeo <br />é um <Accent>commit</Accent>.
      </Title>
      <div
        style={{
          fontFamily: fonts.mono,
          fontSize: 34,
          fontWeight: 700,
          color: palette.bright,
          padding: "22px 34px",
          borderRadius: 18,
          background: palette.panel,
          border: `1.5px solid ${palette.accent}`,
          boxShadow: `0 0 50px ${palette.accent}33`,
          ...rise(link, 30),
        }}
      >
        {copy.cta.link}
      </div>
      <div style={{ textAlign: "center", ...rise(foot, 20) }}>
        <div style={{ fontSize: 32, color: palette.text }}>{copy.cta.footnote}</div>
        <div style={{ fontSize: 28, color: palette.dim, marginTop: 14 }}>{copy.cta.author}</div>
      </div>
    </Center>
  );
};
