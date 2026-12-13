import { Audio } from "@remotion/media";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Soundtrack } from "../../Soundtrack";
import type { VoiceLine } from "../../Voiceover/VoiceoverVideo";
import { C, FPS, Finish, TOTAL_FRAMES, Watermark, Word, font } from "../components";
import { BlockWipe } from "../pixelworld";
import {
  S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, ShotProps,
} from "./shots";

export const NAME = "skills-claude-code";

type Line = VoiceLine & { caption?: string };
export type Props = {
  lines: Line[];
  env: Record<string, number[]>; // amplitude 0..1 a 30 fps, por fala
};

/** Roteiro de câmera: cada cena começa numa palavra da legenda ("" = início da fala). */
type ShotDef = { line: string; at: string; Shot: React.FC<ShotProps>; cut: "wipe" | "hard"; hit?: string; ding?: string };
const SHOTS: ShotDef[] = [
  { line: "01-hook", at: "", Shot: S1, cut: "hard" },
  { line: "01-hook", at: "upar", Shot: S2, cut: "hard", ding: "upar" },
  { line: "02-what", at: "", Shot: S3, cut: "wipe" },
  { line: "02-what", at: "instruções", Shot: S4, cut: "hard" },
  { line: "03-init", at: "", Shot: S5, cut: "wipe", hit: "/init" },
  { line: "03-init", at: "escreve", Shot: S6, cut: "hard" },
  { line: "04-superpowers", at: "", Shot: S7, cut: "wipe", hit: "superpowers" },
  { line: "05-npc", at: "", Shot: S8, cut: "hard", ding: "rota" },
  { line: "06-frontend", at: "", Shot: S9, cut: "wipe", hit: "template" },
  { line: "07-testing", at: "", Shot: S10, cut: "wipe", ding: "testa" },
  { line: "08-creator", at: "", Shot: S11, cut: "wipe", hit: "forte" },
  { line: "08-creator", at: "ensina", Shot: S12, cut: "hard", ding: "sempre" },
  { line: "09-yours", at: "", Shot: S13, cut: "wipe" },
  { line: "10-cta", at: "", Shot: S14, cut: "wipe", ding: "completa" },
  { line: "10-cta", at: "comenta", Shot: S15, cut: "hard" },
];

/** Legenda karaokê (até 3 palavras) com fonte que encolhe para caber em 1 linha. */
const Captions: React.FC<{ words: Word[]; frame: number }> = ({ words, frame }) => {
  const t = frame / FPS;
  const idx = words.findIndex((w) => t >= w.start && t < w.end);
  if (idx < 0) return null;
  const chunk = Math.floor(idx / 3);
  const slice = words.slice(chunk * 3, chunk * 3 + 3);
  const chars = slice.reduce((n, w) => n + w.text.length, 0) + slice.length - 1;
  const size = Math.min(78, Math.floor(1500 / Math.max(1, chars)));
  return (
    <div
      style={{
        position: "absolute", left: 40, width: 920, top: 1490, display: "flex", justifyContent: "center", whiteSpace: "nowrap",
        gap: size * 0.42, fontFamily: font.sans, fontWeight: 800, fontSize: size,
        WebkitTextStroke: "2px rgba(5,10,25,0.9)", paintOrder: "stroke fill",
      }}
    >
      {slice.map((w, i) => {
        const active = chunk * 3 + i === idx;
        return (
          <span
            key={chunk * 3 + i}
            style={{
              color: active ? C.cyan : C.text, display: "inline-block",
              transform: `scale(${active ? 1.04 : 1}) translateY(${active ? -4 : 0}px)`,
              textShadow: active ? `0 4px 0 rgba(0,0,0,0.6), 0 0 28px ${C.cyan}aa` : "0 4px 0 rgba(0,0,0,0.6)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const LEAD = 8; // a cena entra um pouco antes da palavra (frames reais)

export const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const [m, e] = await Promise.all([
    fetch(staticFile(`voiceover/${NAME}/manifest.json`)),
    fetch(staticFile(`voiceover/${NAME}/envelope.json`)),
  ]);
  if (!m.ok) throw new Error(`Rode: npm run voice -- ${NAME}`);
  const manifest: { lines: Line[] } = await m.json();
  const env: Props["env"] = e.ok ? await e.json() : {};
  return { durationInFrames: TOTAL_FRAMES, fps: FPS, props: { lines: manifest.lines, env } };
};

const toWords = (line: Line): Word[] => {
  const words = (line.caption ?? line.text).split(/\s+/).filter(Boolean);
  const weights = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 1.5);
  const sum = weights.reduce((a, b) => a + b, 0);
  let t = line.at ?? 0;
  return words.map((text, i) => {
    const start = t;
    t += (weights[i] / sum) * line.durationSec;
    return { text, start, end: t };
  });
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const wordSec = (words: Word[], needle: string) => {
  if (!needle) return words[0]?.start ?? 0;
  const hit = words.find((x) => norm(x.text).startsWith(norm(needle)));
  return (hit ?? words[0])?.start ?? 0;
};

const sample = (arr: number[] | undefined, idx: number) => {
  if (!arr) return 0.4;
  const i = Math.floor(idx);
  const a = arr[i] ?? 0;
  const b = arr[i + 1] ?? a;
  return a + (b - a) * (idx - i);
};

export const SkillsClaudeCode: React.FC<Props> = ({ lines, env }) => {
  const frame = useCurrentFrame();
  const withAt = lines.filter((l) => l.at !== undefined);
  const wordsBy: Record<string, Word[]> = Object.fromEntries(withAt.map((l) => [l.id, toWords(l)]));
  const words = withAt.flatMap((l) => wordsBy[l.id]);

  let amp = 0;
  for (const l of withAt) {
    const r = frame - Math.round((l.at ?? 0) * FPS);
    if (r >= 0 && r < Math.ceil(l.durationSec * FPS)) amp = sample(env[l.id], (r * 30) / FPS);
  }

  const starts = SHOTS.map((s, i) => (i === 0 ? 0 : Math.round(wordSec(wordsBy[s.line] ?? [], s.at) * FPS) - LEAD));
  const shots = SHOTS.map((s, i) => {
    const from = starts[i];
    const end = starts[i + 1] ?? TOTAL_FRAMES;
    const lw = wordsBy[s.line] ?? [];
    const w = (needle: string) => ((wordSec(lw, needle) * FPS - from) * 30) / FPS;
    return { ...s, from, end, w, lw };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg1 }}>
      {shots.map(({ line, at, Shot, from, end, w }) => (
        <Sequence key={`${line}-${at}`} name={`${line} ${at}`} from={from} durationInFrames={Math.max(1, end - from)} premountFor={30}>
          <Shot w={w} amp={amp} />
        </Sequence>
      ))}
      <Watermark />
      <Captions words={words} frame={frame} />
      {shots.map((s) => (s.cut === "wipe" && s.from > 0 ? <BlockWipe key={`wipe-${s.from}`} t={((frame - s.from) * 30) / FPS} /> : null))}
      <Finish />

      {withAt.map((l) => (
        <Sequence key={`a-${l.id}`} from={Math.round((l.at ?? 0) * FPS)} durationInFrames={Math.ceil(l.durationSec * FPS) + 4} layout="none">
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
      {shots.map((s) =>
        s.from > 0 ? (
          <Sequence key={`w-${s.from}`} from={Math.max(0, s.from - 6)} durationInFrames={40} layout="none">
            <Audio src={staticFile("sfx/whoosh.wav")} volume={s.cut === "wipe" ? 0.32 : 0.18} />
          </Sequence>
        ) : null,
      )}
      {shots
        .filter((s) => s.hit)
        .map((s) => (
          <Sequence key={`h-${s.from}`} from={Math.round(wordSec(s.lw, s.hit ?? "") * FPS)} durationInFrames={40} layout="none">
            <Audio src={staticFile("sfx/hit.wav")} volume={0.6} />
          </Sequence>
        ))}
      {shots
        .filter((s) => s.ding)
        .map((s) => (
          <Sequence key={`d-${s.from}`} from={Math.round(wordSec(s.lw, s.ding ?? "") * FPS)} durationInFrames={30} layout="none">
            <Audio src={staticFile("sfx/ding.wav")} volume={0.35} />
          </Sequence>
        ))}
      <Soundtrack name={NAME} />
    </AbsoluteFill>
  );
};
