import { Audio } from "@remotion/media";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Soundtrack } from "../../Soundtrack";
import type { VoiceLine } from "../../Voiceover/VoiceoverVideo";
import { C, Captions, FPS, Finish, TOTAL_FRAMES, Watermark, Word } from "../components";
import { BlockWipe } from "../pixelworld";
import {
  S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, ShotProps,
} from "./shots";

export const NAME = "mods-claude-code";

export type Props = {
  lines: VoiceLine[];
  env: Record<string, number[]>; // amplitude 0..1 a 30 fps, por fala
};

/** Roteiro de câmera: cada cena começa numa palavra da fala ("" = início da fala). */
type ShotDef = { line: string; at: string; Shot: React.FC<ShotProps>; cut: "wipe" | "hard"; hit?: string; ding?: string };
const SHOTS: ShotDef[] = [
  { line: "01-hook", at: "", Shot: S1, cut: "hard" },
  { line: "01-hook", at: "virava", Shot: S2, cut: "hard", hit: "virava" },
  { line: "02-twist", at: "", Shot: S3, cut: "wipe" },
  { line: "02-twist", at: "mesma", Shot: S4, cut: "hard" },
  { line: "03-world", at: "", Shot: S5, cut: "wipe" },
  { line: "03-world", at: "mod", Shot: S6, cut: "hard" },
  { line: "03-world", at: "tema", Shot: S7, cut: "hard", ding: "tema" },
  { line: "04-step1", at: "", Shot: S8, cut: "wipe" },
  { line: "04-step1", at: "três", Shot: S9, cut: "hard" },
  { line: "05-step2", at: "", Shot: S10, cut: "wipe" },
  { line: "05-step2", at: "redstone", Shot: S11, cut: "hard", hit: "perigoso" },
  { line: "05-step2", at: "mod", Shot: S12, cut: "hard", hit: "bloqueia" },
  { line: "06-step3", at: "", Shot: S13, cut: "wipe" },
  { line: "06-step3", at: "pronto", Shot: S14, cut: "hard", ding: "pronto" },
  { line: "07-result", at: "", Shot: S15, cut: "wipe", hit: "barrado" },
  { line: "07-result", at: "sua", Shot: S16, cut: "hard" },
  { line: "08-share", at: "", Shot: S17, cut: "wipe" },
  { line: "08-share", at: "galera", Shot: S18, cut: "hard", ding: "galera" },
  { line: "09-cta", at: "", Shot: S19, cut: "wipe" },
  { line: "09-cta", at: "segue", Shot: S20, cut: "hard" },
];

const LEAD = 8; // a cena entra um pouco antes da palavra (frames reais)

export const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const [m, e] = await Promise.all([
    fetch(staticFile(`voiceover/${NAME}/manifest.json`)),
    fetch(staticFile(`voiceover/${NAME}/envelope.json`)),
  ]);
  if (!m.ok) throw new Error(`Rode: npm run voice -- ${NAME}`);
  const manifest: { lines: VoiceLine[] } = await m.json();
  const env: Props["env"] = e.ok ? await e.json() : {};
  return { durationInFrames: TOTAL_FRAMES, fps: FPS, props: { lines: manifest.lines, env } };
};

const toWords = (line: VoiceLine): Word[] => {
  const words = line.text.split(/\s+/).filter(Boolean);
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

export const ModsClaudeCode: React.FC<Props> = ({ lines, env }) => {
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
