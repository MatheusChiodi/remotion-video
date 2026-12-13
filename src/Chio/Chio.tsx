import React from "react";
import { spring } from "remotion";
import { PALETTE, Rect, SPRITES } from "./sprites";

/** Animações em loop (quadros extraídos de personagem/Chio.html) e taxa em quadros/s. */
const LOOPS: Record<string, { n: number; fps: number }> = {
  walk: { n: 4, fps: 8 },
  idle: { n: 8, fps: 6 },
  talk: { n: 10, fps: 10 },
  wave: { n: 2, fps: 4 },
  celebrate: { n: 6, fps: 10 },
  pondering: { n: 6, fps: 6 },
  spin: { n: 6, fps: 12 },
  bug: { n: 8, fps: 12 },
};

/** Poses paradas: gestos, ângulos e expressões (face_*). */
export type ChioStill =
  | "front" | "q34r" | "sideR" | "back" | "sideL" | "q34l"
  | "pointCode" | "explain" | "point" | "thumbs" | "think" | "hips" | "cheer" | "shrug" | "facepalm" | "look"
  | `face_${"neutral" | "happy" | "laugh" | "sad" | "angry" | "surprised" | "love" | "thinking" | "skeptic" | "wink" | "sleep" | "error" | "loading" | "confused" | "determined" | "glitch"}`;
export type ChioPose = keyof typeof LOOPS | ChioStill;

const GRID = 28;

/** Nome do sprite para a pose no frame f (frames de 30 fps). */
export const chioSprite = (pose: ChioPose, f: number): string => {
  const loop = LOOPS[pose];
  if (!loop) return pose;
  const i = Math.floor((Math.max(0, f) / 30) * loop.fps) % loop.n;
  return `${pose}${i + 1}`;
};

type Mouth = { x: number; y: number; profile: boolean } | null;
/** Onde fica a boca no sprite (y = linha de cima): o verde mais baixo do rosto; null de costas e girando. */
const MOUTH: Record<string, Mouth> = {};
const mouthOf = (name: string): Mouth => {
  if (!(name in MOUTH)) {
    const profile = /^(side|walk|q34)/.test(name);
    const green = (SPRITES[name] ?? []).filter(([x, y, , , c]) => c === 4 && y >= 11 && (profile || (x >= 11 && x <= 16)));
    const low = green.sort((a, b) => b[1] + b[3] - (a[1] + a[3]))[0];
    MOUTH[name] = /^(back|spin)/.test(name) || !low ? null : { x: low[0], y: low[1] + low[3] - 2, profile };
  }
  return MOUTH[name];
};
/** Boca por volume da voz: fechada (a do sprite), pequena, média e aberta. */
const mouthRects = ({ x, y, profile }: NonNullable<Mouth>, talk: number): Rect[] => {
  if (talk < 0.14) return [];
  if (profile) return talk < 0.4 ? [[x, y, 1, 2, 4]] : talk < 0.7 ? [[x, y, 2, 2, 4]] : [[x - 1, y, 3, 2, 4]];
  const open: Rect = talk < 0.4 ? [13, y + 1, 2, 1, 4] : talk < 0.7 ? [13, y, 2, 2, 4] : [12, y, 4, 2, 4];
  return [[11, y, 6, 2, 3], open];
};

const SpriteSvg: React.FC<{ name: string; px: number; mouth: number }> = React.memo(({ name, px, mouth }) => {
  const m = mouth > 0 ? mouthOf(name) : null;
  const rects: Rect[] = [...(SPRITES[name] ?? SPRITES.front), ...(m ? mouthRects(m, mouth) : [])];
  return (
    <svg width={GRID * px} height={GRID * px} viewBox={`0 0 ${GRID} ${GRID}`} shapeRendering="crispEdges" style={{ display: "block" }}>
      {rects.map(([x, y, w, h, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={PALETTE[c]} />
      ))}
    </svg>
  );
});

/**
 * Chio com os pés em (x, y). `talk` = amplitude da voz (0..1): fala troca a pose base
 * pela animação "talk" quando a pose é neutra, e faz o corpo pulsar com a voz.
 * `since` = frames desde a última troca de pose (pop de squash).
 * `lipSync` = a boca segue a voz em qualquer pose (menos de costas), em vez de trocar a pose por "talk".
 */
export const Chio: React.FC<{
  x: number;
  y: number;
  pose: ChioPose;
  f: number;
  px?: number;
  talk?: number;
  flip?: boolean;
  since?: number;
  shadow?: boolean;
  glow?: string;
  lipSync?: boolean;
}> = ({ x, y, pose, f, px = 22, talk = 0, flip, since = 99, shadow = true, glow = "#ff5555", lipSync = false }) => {
  const speaking = talk > 0.12;
  const neutral = pose === "idle" || pose === "front";
  const shown: ChioPose = neutral && speaking && !lipSync ? "talk" : pose;
  const name = chioSprite(shown, f);
  const size = GRID * px;
  const k = spring({ frame: since, fps: 30, config: { damping: 9, stiffness: 200, mass: 0.6 } });
  const squashY = 1 - (1 - k) * 0.18 + talk * 0.025 + Math.sin(f / 14) * 0.01;
  const squashX = 1 + (1 - k) * 0.12 - talk * 0.01;
  const hop = -talk * 5 * px * 0.1;
  const tilt = speaking ? Math.sin(f / 4) * 1.2 * talk : 0;
  // os pés do sprite ficam na linha 27 da grade
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size, width: size, height: size }}>
      {shadow ? (
        <div
          style={{
            position: "absolute", left: size * 0.22, width: size * 0.56, top: size - px * 1.4, height: px * 1.6,
            borderRadius: "50%", background: "rgba(0,0,0,0.45)", filter: `blur(${px * 0.4}px)`,
            transform: `scaleX(${1 - hop / (size * 0.4)})`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute", inset: 0,
          transform: `translateY(${hop}px) rotate(${tilt}deg) scale(${(flip ? -1 : 1) * squashX}, ${squashY})`,
          transformOrigin: "50% 96%",
          filter: `drop-shadow(0 0 ${px * 0.9}px ${glow}55)`,
        }}
      >
        <SpriteSvg name={name} px={px} mouth={lipSync ? Math.round(talk * 10) / 10 : 0} />
      </div>
    </div>
  );
};

/** Pose no frame f a partir de uma lista [frameInicial, pose]; devolve também frames desde a troca. */
export const poseAt = (f: number, steps: [number, ChioPose][]): { pose: ChioPose; since: number } => {
  let pose = steps[0][1];
  let at = -99;
  for (const [t, p] of steps) {
    if (f >= t) {
      pose = p;
      at = t;
    }
  }
  return { pose, since: f - at };
};
