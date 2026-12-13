// Gera narração local, sem servidor:
//   "engine": "clone" → sua voz clonada (Qwen3-TTS na GPU, scripts/clone_tts.py)
//   "engine": "piper" → vozes Piper pt-BR via sherpa-onnx (CPU, padrão)
// Uso: node scripts/voiceover.mjs <nome>   → lê voiceover/<nome>.json
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sherpa from "sherpa-onnx-node";

const name = process.argv[2];
if (!name) {
  console.error("Uso: npm run voice -- <nome>  (lê voiceover/<nome>.json)");
  process.exit(1);
}

const script = JSON.parse(await readFile(`voiceover/${name}.json`, "utf8"));
const outDir = path.join("public", "voiceover", name);
await mkdir(outDir, { recursive: true });
const isClone = script.engine === "clone";

if (isClone) {
  const python = path.join(".tts-env", "Scripts", "python.exe");
  if (!existsSync(python)) {
    throw new Error("Ambiente de clonagem ausente. Veja scripts/clone_tts.py (pasta .tts-env).");
  }
  // Uma só chamada: o modelo carrega e captura os CUDA graphs uma vez para todas as falas
  execFileSync(python, ["-I", "-X", "utf8", "scripts/clone_tts.py", `voiceover/${name}.json`, outDir], {
    stdio: ["ignore", "inherit", "ignore"],
  });
}

const engines = new Map();
const loadVoice = (voice) => {
  if (engines.has(voice)) return engines.get(voice);
  const dir = path.join(".tts-models", `vits-piper-pt_BR-${voice}-medium`);
  if (!existsSync(dir)) {
    throw new Error(`Voz ${voice} não instalada. Rode: npm run tts:setup -- ${voice}`);
  }
  const tts = new sherpa.OfflineTts({
    model: {
      vits: {
        model: path.join(dir, `pt_BR-${voice}-medium.onnx`),
        tokens: path.join(dir, "tokens.txt"),
        dataDir: path.join(dir, "espeak-ng-data"),
        noiseScale: 0.6,
        noiseScaleW: 0.8,
      },
      numThreads: 4,
      provider: "cpu",
      debug: false,
    },
    maxNumSentences: 1,
  });
  engines.set(voice, tts);
  return tts;
};

// Duração lida do header WAV: tamanho do chunk "data" / byteRate
const wavDurationSec = (buf) => {
  const byteRate = buf.readUInt32LE(28);
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "data") {
      const dataSize = Math.min(size, buf.length - offset - 8);
      return dataSize / byteRate;
    }
    offset += 8 + size + (size % 2);
  }
  throw new Error("WAV sem chunk data");
};

// Corta silêncio das pontas e nivela o volume. Piper ganha corpo de locutor (grave + agudo);
// a voz clonada já tem o timbre real, então recebe só compressão leve e de-esser
const master = (rawPath, outPath) =>
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-i", rawPath,
    "-af",
    [
      "silenceremove=start_periods=1:start_threshold=-45dB",
      "areverse",
      "silenceremove=start_periods=1:start_threshold=-45dB",
      "areverse",
      // "maxPauseSec": pausa mais longa que isso no meio da fala é encurtada
      ...(script.maxPauseSec
        ? [`silenceremove=stop_periods=-1:stop_duration=${script.maxPauseSec}:stop_silence=${script.maxPauseSec}:stop_threshold=-32dB`]
        : []),
      "afade=t=in:d=0.02",
      "highpass=f=70",
      ...(isClone
        ? ["deesser=i=0.4", "acompressor=threshold=-22dB:ratio=2:attack=10:release=120"]
        : [
            "bass=g=3:f=140",
            "treble=g=1.5:f=5000",
            "acompressor=threshold=-20dB:ratio=3:attack=5:release=80",
          ]),
      "loudnorm=I=-16:TP=-1.5:LRA=7",
    ].join(","),
    "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", outPath,
  ]);

const lines = [];
for (const [index, line] of script.lines.entries()) {
  const id = line.id ?? String(index + 1).padStart(2, "0");
  process.stdout.write(`[${index + 1}/${script.lines.length}] ${id}... `);

  const file = `${id}.wav`;
  const rawPath = path.join(outDir, `${id}.raw.wav`);
  const outPath = path.join(outDir, file);
  if (!isClone) {
    const tts = loadVoice(line.voice ?? script.voice ?? "faber");
    const audio = tts.generate({
      text: line.text,
      sid: 0,
      speed: line.speed ?? script.speed ?? 1,
    });
    sherpa.writeWave(rawPath, { samples: audio.samples, sampleRate: audio.sampleRate });
  }
  master(rawPath, outPath);
  await rm(rawPath);

  const durationSec = wavDurationSec(await readFile(outPath));
  lines.push({
    id,
    text: line.text,
    // legenda pode diferir da pronúncia ("barra init" falado, "/init" na tela)
    ...(line.caption ? { caption: line.caption } : {}),
    file: `voiceover/${name}/${file}`,
    durationSec,
    ...(line.at !== undefined ? { at: line.at } : {}),
  });
  console.log(`${durationSec.toFixed(2)}s`);
}

// Fala que invade a próxima empurra a seguinte (com respiro); só avisa se o atraso for grande
const BREATH_SEC = 0.15;
lines.forEach((line, i) => {
  const next = lines[i + 1];
  if (line.at === undefined || next?.at === undefined) return;
  const overflow = line.at + line.durationSec + BREATH_SEC - next.at;
  if (overflow <= 0) return;
  next.at = Number((next.at + overflow).toFixed(2));
  const log = overflow > 0.8 ? console.warn : console.log;
  log(`${overflow > 0.8 ? "⚠ " : ""}${next.id} atrasada ${overflow.toFixed(2)}s para não encavalar em ${line.id}`);
});

await writeFile(
  path.join(outDir, "manifest.json"),
  JSON.stringify({ name, gapSec: script.gapSec ?? 0.35, lines }, null, 2),
);
if (isClone) await rm(path.join(outDir, ".takes"), { recursive: true, force: true });
console.log(`Manifest: ${path.join(outDir, "manifest.json")}`);
