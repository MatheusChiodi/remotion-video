import { Audio } from "@remotion/media";
import { AbsoluteFill, CalculateMetadataFunction, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Soundtrack } from "../Soundtrack";
import type { VoiceLine } from "../Voiceover/VoiceoverVideo";
import { C, FPS, Finish, TOTAL_FRAMES, Word, font } from "./components";
import { BlockWipe } from "./pixelworld";

/** w("palavra") → frame local (30 fps) em que a palavra é dita nesta cena; amp = amplitude da voz (0..1). */
export type ShotProps = { w: (needle: string) => number; amp: number };

type Line = VoiceLine & { caption?: string };
export type TimelineProps = {
  lines: Line[];
  env: Record<string, number[]>; // amplitude 0..1 a 30 fps, por fala
  times: Record<string, number[]>; // início (s) de cada palavra da legenda dentro da fala (scripts/word_times.py)
};

/** Cena que começa numa palavra da legenda ("" = início da fala). `sfx` = sons presos a palavras. */
export type ShotDef = {
  line: string;
  at: string;
  Shot: React.FC<ShotProps>;
  cut: "wipe" | "hard";
  sfx?: { at: string; file: "hit" | "ding"; volume?: number }[];
};

export const makeMetadata =
  (name: string): CalculateMetadataFunction<TimelineProps> =>
  async () => {
    const load = async (file: string) => {
      const r = await fetch(staticFile(`voiceover/${name}/${file}`));
      if (!r.ok) throw new Error(`Falta ${file}. Rode: npm run voice -- ${name}, audio_envelope.py e word_times.py`);
      return r.json();
    };
    const [manifest, env, times] = await Promise.all([load("manifest.json"), load("envelope.json"), load("words.json")]);
    return { durationInFrames: TOTAL_FRAMES, fps: FPS, props: { lines: manifest.lines, env, times } };
  };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

const toWords = (line: Line, starts: number[]): Word[] => {
  const at = line.at ?? 0;
  const texts = (line.caption ?? line.text).split(/\s+/).filter(Boolean);
  return texts.map((text, i) => ({
    text,
    start: at + starts[i],
    end: at + (starts[i + 1] ?? line.durationSec),
  }));
};

const wordSec = (words: Word[], needle: string) => {
  if (!needle) return words[0].start;
  const hit = words.find((x) => norm(x.text).startsWith(norm(needle)));
  if (!hit) throw new Error(`Palavra "${needle}" não está na fala "${words.map((x) => x.text).join(" ")}"`);
  return hit.start;
};

const sample = (arr: number[] | undefined, idx: number) => {
  const i = Math.floor(idx);
  const a = arr?.[i] ?? 0;
  const b = arr?.[i + 1] ?? a;
  return a + (b - a) * (idx - i);
};

/** Grupos de até 3 palavras, sem atravessar fim de frase nem misturar falas. */
const chunkWords = (words: Word[]): Word[][] => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const word of words) {
    cur.push(word);
    if (cur.length === 3 || /[.?!:]$/.test(word.text)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

/** Legenda karaokê em 1 linha: a fonte encolhe para caber em 880 px. */
const Captions: React.FC<{ chunks: Word[][]; frame: number }> = ({ chunks, frame }) => {
  const t = frame / FPS;
  const slice = chunks.find((c) => t >= c[0].start && t < c[c.length - 1].end);
  if (!slice) return null;
  const chars = slice.reduce((n, x) => n + x.text.length, 0) + slice.length - 1;
  const size = Math.min(80, Math.floor(1480 / Math.max(1, chars)));
  return (
    <div
      style={{
        position: "absolute", left: 60, width: 880, top: 1362, height: 104, display: "flex", justifyContent: "center", alignItems: "center",
        whiteSpace: "nowrap", gap: size * 0.3, fontFamily: font.sans, fontWeight: 800, fontSize: size,
        WebkitTextStroke: "10px #050a19", paintOrder: "stroke fill",
      }}
    >
      {slice.map((word, i) => {
        const active = t >= word.start && t < word.end;
        return (
          <span key={i} style={{ color: active ? C.cyan : C.text, display: "inline-block", transform: active ? "translateY(-4px) scale(1.04)" : undefined }}>
            {word.text}
          </span>
        );
      })}
    </div>
  );
};

/** Marca discreta sob a legenda: no topo ela brigava com os títulos. */
const Brand: React.FC = () => (
  <div style={{ position: "absolute", left: 60, width: 880, top: 1500, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, opacity: 0.45, fontFamily: font.sans, fontWeight: 800, fontSize: 34, color: C.text }}>
    <Img src={staticFile("logo.png")} style={{ width: 52, height: 44, objectFit: "contain" }} />
    MChiodi
  </div>
);

const LEAD = 8; // a cena entra um pouco antes da palavra (frames reais)

/** Monta o vídeo: cenas presas às palavras, legenda, transições, sons e trilha com ducking (o Soundtrack toca a voz). */
export const ShotTimeline: React.FC<TimelineProps & { name: string; shots: ShotDef[] }> = ({ name, shots: defs, lines, env, times }) => {
  const frame = useCurrentFrame();
  const wordsBy: Record<string, Word[]> = Object.fromEntries(lines.map((l) => [l.id, toWords(l, times[l.id])]));
  const chunks = lines.flatMap((l) => chunkWords(wordsBy[l.id]));

  let amp = 0;
  for (const l of lines) {
    const r = frame - Math.round((l.at ?? 0) * FPS);
    if (r >= 0 && r < Math.ceil(l.durationSec * FPS)) amp = sample(env[l.id], (r * 30) / FPS);
  }

  const starts = defs.map((s, i) => (i === 0 ? 0 : Math.round(wordSec(wordsBy[s.line], s.at) * FPS) - LEAD));
  const shots = defs.map((s, i) => {
    const from = starts[i];
    const words = wordsBy[s.line];
    return { ...s, from, end: starts[i + 1] ?? TOTAL_FRAMES, words, w: (needle: string) => ((wordSec(words, needle) * FPS - from) * 30) / FPS };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg1 }}>
      {shots.map(({ line, at, Shot, from, end, w }) => (
        <Sequence key={`${line}-${at}`} name={`${line} ${at}`} from={from} durationInFrames={Math.max(1, end - from)} premountFor={30}>
          <Shot w={w} amp={amp} />
        </Sequence>
      ))}
      <Brand />
      {shots.map((s) => (s.cut === "wipe" && s.from > 0 ? <BlockWipe key={`wipe-${s.from}`} t={((frame - s.from) * 30) / FPS} /> : null))}
      <Captions chunks={chunks} frame={frame} />
      <Finish />

      {shots.map((s) =>
        s.from > 0 ? (
          <Sequence key={`w-${s.from}`} from={Math.max(0, s.from - 6)} durationInFrames={40} layout="none">
            <Audio src={staticFile("sfx/whoosh.wav")} volume={s.cut === "wipe" ? 0.28 : 0.14} />
          </Sequence>
        ) : null,
      )}
      {shots.flatMap((s) =>
        (s.sfx ?? []).map((x) => (
          <Sequence key={`s-${s.from}-${x.at}-${x.file}`} from={Math.round(wordSec(s.words, x.at) * FPS)} durationInFrames={40} layout="none">
            <Audio src={staticFile(`sfx/${x.file}.wav`)} volume={x.volume ?? (x.file === "hit" ? 0.45 : 0.3)} />
          </Sequence>
        )),
      )}
      <Soundtrack name={name} />
    </AbsoluteFill>
  );
};
