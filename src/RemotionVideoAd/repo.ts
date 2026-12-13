// Único arquivo a editar para trocar textos, cores e tempos do vídeo do próprio repositório.

export const FPS = 30;

// Paleta de docs/assets/hero.svg
export const palette = {
  bg: "#1a1c28",
  panel: "#2d3142",
  chrome: "#393e53",
  border: "#454b63",
  slate: "#4f5d75",
  dim: "#949eb2",
  text: "#bfc0c0",
  bright: "#f5f5f5",
  accent: "#f08a59",
  deep: "#bf4520",
  ok: "#8fd18b",
  voice: "#7aa2f7",
};

export const timing = {
  fadeFrames: 12,
};

export const scenes = {
  hook: 105,
  reveal: 110,
  code: 150,
  voice: 135,
  score: 165,
  formats: 150,
  render: 105,
  cta: 195,
};

export const TOTAL_FRAMES =
  Object.values(scenes).reduce((sum, frames) => sum + frames, 0) -
  (Object.keys(scenes).length - 1) * timing.fadeFrames;

export const copy = {
  hook: {
    chores: [
      { label: "Gravar a locução", time: "2h" },
      { label: "Achar música livre", time: "1h" },
      { label: "Exportar cada formato", time: "40min" },
    ],
    punch: "E se o vídeo fosse código?",
  },
  reveal: {
    name: "remotion-video",
    tagline: "Anúncios de produto escritos em React.",
  },
  code: {
    title: "O roteiro é um JSON.",
    file: "voiceover/flintpad.json",
    lines: [
      ["dim", "{"],
      ["key", '  "voice": ', "str", '"faber",'],
      ["key", '  "lines": ', "dim", "["],
      ["dim", "    { ", "key", '"at": ', "num", "0.4", "dim", ","],
      ["key", '      "text": ', "str", '"Quantos apps você abre?"', "dim", " },"],
      ["dim", "    { ", "key", '"at": ', "num", "7.4", "dim", ","],
      ["key", '      "text": ', "str", '"Conheça o Flintpad."', "dim", " }"],
      ["dim", "  ],"],
      ["key", '  "score": ', "dim", "{ ", "key", '"reveal": ', "num", "6.7", "dim", " }"],
      ["dim", "}"],
    ] as string[][],
  },
  voice: {
    title: "Voz neural, offline.",
    badges: ["sherpa-onnx", "Piper pt-BR", "sem API key", "sem nuvem"],
  },
  score: {
    title: "Trilha gerada por código.",
    caption: "Bate em cada corte. Abaixa quando alguém fala.",
  },
  formats: {
    title: "Um componente. Todo formato.",
    frames: [
      { ratio: "9:16", w: 162, h: 288, src: "remotion-video/vertical.png" },
      { ratio: "4:5", w: 230, h: 288, src: "remotion-video/portrait.png" },
      { ratio: "1:1", w: 288, h: 288, src: "remotion-video/square.png" },
      { ratio: "16:9", w: 512, h: 288, src: "remotion-video/wide.png" },
    ],
  },
  render: {
    command: "npx remotion render FlintpadLinkedIn",
    output: "out/flintpad-linkedin.mp4",
  },
  cta: {
    title: "Seu próximo vídeo é um commit.",
    link: "github.com/MatheusChiodi/remotion-video",
    footnote: "Open source · MIT · React 19 · Remotion 4",
    author: "Matheus Chiodi",
  },
};
