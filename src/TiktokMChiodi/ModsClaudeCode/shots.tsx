import { Img, interpolate, spring, staticFile } from "remotion";
import { C, Code, Seg, font, totalChars, useF } from "../components";
import { PixelMChiodi, PixelPose } from "../PixelMChiodi";
import {
  Banner, Biome, Block, Burst, GROUND_Y, Ground, Hotbar, Landscape, Monitor, Orb, PX, Sign,
} from "../pixelworld";
import { Cube, Island, World } from "../voxel";

/** w("palavra") → frame local (30 fps) da palavra dentro desta cena; amp = amplitude da voz. */
export type ShotProps = { w: (needle: string) => number; amp: number };

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const snap = (v: number) => Math.round(v / PX) * PX;
const pop = (f: number, at: number, damping = 9) => spring({ frame: f - at, fps: 30, config: { damping, stiffness: 170, mass: 0.7 } });
const typed = (f: number, start: number, total: number, perFrame = 1) => Math.max(0, Math.min(total, Math.floor((f - start) * perFrame)));
const pick = (f: number, steps: [number, PixelPose][]): PixelPose => {
  let p = steps[0][1];
  for (const [t, pose] of steps) if (f >= t) p = pose;
  return p;
};

/** Personagem com os pés em (x, y). */
const Hero: React.FC<{ x: number; pose: PixelPose; f: number; amp: number; flip?: boolean; px?: number; y?: number }> = ({
  x, pose, f, amp, flip, px = PX, y = GROUND_Y,
}) => (
  <div style={{ position: "absolute", left: snap(x - 16 * px), top: y - 63 * px }}>
    <PixelMChiodi pose={pose} f={f} talk={amp} px={px} flip={flip} />
  </div>
);

const Stage: React.FC<{ biome: Biome; camX?: number; ground?: "grass_side" | "neon" | "magic" | "stone" | "obsidian"; children?: React.ReactNode }> = ({
  biome, camX = 0, ground = "grass_side", children,
}) => (
  <>
    <Landscape biome={biome} camX={camX} />
    <Ground camX={camX} top={ground} />
    {children}
  </>
);

const Flash: React.FC<{ f: number; at: number; color?: string }> = ({ f, at, color = "#ffffff" }) => (
  <div style={{ position: "absolute", inset: 0, background: color, opacity: interpolate(f, [at, at + 2, at + 9], [0, 0.75, 0], CLAMP), pointerEvents: "none" }} />
);

const Chip: React.FC<{ children: React.ReactNode; color: string; k: number; y: number }> = ({ children, color, k, y }) => (
  <div style={{ position: "absolute", top: y, left: 60, width: 900, textAlign: "center" }}>
    <div
      style={{
        display: "inline-block", padding: `${PX * 2}px ${PX * 4}px`, background: "rgba(10,12,24,0.88)", border: `${PX}px solid ${color}`,
        boxShadow: `0 ${PX}px 0 rgba(0,0,0,0.5), 0 0 40px ${color}55`, fontFamily: font.pixel, fontWeight: 700, fontSize: 52, color: "#fff",
        transform: `scale(${0.3 + 0.7 * k})`, opacity: Math.min(1, k * 1.5),
      }}
    >
      {children}
    </div>
  </div>
);

const Stamp: React.FC<{ f: number; at: number; text: string; color: string; y: number }> = ({ f, at, text, color, y }) => {
  if (f < at) return null;
  const k = pop(f, at, 7);
  return (
    <div style={{ position: "absolute", top: y, left: 60, width: 900, textAlign: "center" }}>
      <div
        style={{
          display: "inline-block", fontFamily: font.impact, fontSize: 104, color, border: `${PX}px solid ${color}`, padding: "4px 34px",
          transform: `rotate(-7deg) scale(${2.3 - 1.3 * k})`, background: "rgba(10,5,10,0.75)", boxShadow: `0 0 60px ${color}99`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Cubo 3D isolado (elemento de profundidade). */
const Cube3D: React.FC<{ x: number; y: number; size: number; tex: Parameters<typeof Cube>[0]["tex"]; rot: number; tilt?: number; glow?: string; lid?: number }> = ({
  x, y, size, tex, rot, tilt = -24, glow, lid,
}) => (
  <World x={x} y={y} rotX={tilt} rotY={rot} perspective={1800}>
    <Cube size={size} tex={tex} glow={glow} lidOpen={lid} />
  </World>
);

// ───────── 1 · Gancho ─────────
export const S1: React.FC<ShotProps> = ({ amp }) => {
  const f = useF();
  return (
    <Stage biome="night" camX={f * 9}>
      <Cube3D x={830} y={620} size={130} tex="grass" rot={f * 2.5} />
      <Cube3D x={200} y={760} size={80} tex="stone" rot={-f * 3} />
      <Hero x={420} pose="walk" f={f} amp={amp} />
      <Banner text="MODS" size={210} y={230} at={-10} />
      <Chip color={C.cyan} k={pop(f, 14)} y={500}>Minecraft?</Chip>
    </Stage>
  );
};

export const S2: React.FC<ShotProps> = ({ amp }) => {
  const f = useF();
  const blocks = Array.from({ length: 7 });
  return (
    <Stage biome="neon" camX={200 + f * 3} ground="neon">
      {blocks.map((_, i) => {
        const k = pop(f, 3 + i * 2, 8);
        return <Block key={i} tex={i % 2 ? "magic" : "neon"} x={snap(40 + i * 150)} y={snap(GROUND_Y - 160 - k * 60 * Math.abs(Math.sin(i)))} size={140} glow="#7a1f8f" style={{ transform: `scale(${k})` }} />;
      })}
      <Cube3D x={540} y={700} size={170} tex="magic" rot={f * 6} glow="rgba(200,138,255,0.7)" />
      <Hero x={540} pose={f < 6 ? "shock" : "jump"} f={f} amp={amp} />
      <Banner text="MODS" size={210} y={230} at={-10} color="#c88aff" />
      <Banner text="o jogo virava OUTRO" size={64} y={480} at={2} color="#ffffff" />
      <Burst x={540} y={900} t={f - 2} color="#c88aff" n={16} spread={420} />
      <Flash f={f} at={0} color="#e6b8ff" />
    </Stage>
  );
};

// ───────── 2 · Virada ─────────
export const S3: React.FC<ShotProps> = ({ amp }) => {
  const f = useF();
  const cmd = "claude";
  return (
    <Stage biome="night" camX={600}>
      <Monitor x={80} y={360} w={700} h={460}>
        <div style={{ fontFamily: font.mono, fontSize: 64, color: "#e8f1ff" }}>
          <span style={{ color: C.green }}>$ </span>
          {cmd.slice(0, typed(f, 4, cmd.length, 0.5))}
          <span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: C.cyan }}>█</span>
        </div>
        <div style={{ fontFamily: font.pixel, fontWeight: 700, fontSize: 60, color: C.cyan, marginTop: 30, opacity: f > 18 ? 1 : 0 }}>Claude Code</div>
      </Monitor>
      <Hero x={880} pose="type" f={f} amp={amp} flip />
      <Banner text="E NO CLAUDE CODE?" size={78} y={210} color={C.cyan} />
    </Stage>
  );
};

export const S4: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const easy = w("fácil");
  const cubes: { tex: "magic" | "neon" | "gold"; dx: number; dy: number }[] = [
    { tex: "magic", dx: -300, dy: -260 },
    { tex: "neon", dx: 0, dy: -380 },
    { tex: "gold", dx: 300, dy: -260 },
  ];
  return (
    <Stage biome="night" camX={600}>
      <Monitor x={80} y={360} w={700} h={460} glow="#c88aff">
        <div style={{ fontFamily: font.pixel, fontWeight: 700, fontSize: 90, color: "#c88aff", textAlign: "center", marginTop: 100 }}>+ MODS</div>
      </Monitor>
      {cubes.map((c, i) => {
        const k = interpolate(f, [4 + i * 4, 22 + i * 4], [0, 1], { easing: (x) => 1 - (1 - x) ** 3, ...CLAMP });
        return <Cube3D key={i} x={430 + c.dx * k} y={590 + c.dy * k} size={60 + 70 * k} tex={c.tex} rot={f * 8 + i * 40} glow="rgba(75,228,255,0.6)" />;
      })}
      <Hero x={880} pose={f < easy ? "point" : "celebrate"} f={f} amp={amp} flip />
      <Chip color={C.green} k={pop(f, easy)} y={1000}>mais fácil do que parece ✓</Chip>
    </Stage>
  );
};

// ───────── 3 · Seu mundo ─────────
export const S5: React.FC<ShotProps> = ({ amp }) => {
  const f = useF();
  const walkIn = interpolate(f, [0, 30], [-100, 300], CLAMP);
  return (
    <Stage biome="day" camX={f * 2}>
      <World x={820} y={420} rotX={-26} rotY={30 + f * 0.8} zoom={0.42} perspective={2400}>
        <Island s={92} />
      </World>
      <Sign x={480} y={720} w={500} k={pop(f, 8)}>
        SEU MUNDO
        <br />
        <span style={{ color: C.cyan }}>= Claude Code</span>
      </Sign>
      <Hero x={walkIn} pose={f < 30 ? "walk" : "point"} f={f} amp={amp} />
    </Stage>
  );
};

export const S6: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const catchAt = w("regras");
  const fall = interpolate(f, [0, Math.max(10, catchAt)], [0, 1], { easing: (x) => 1 - (1 - x) ** 2, ...CLAMP });
  const cy = interpolate(fall, [0, 1], [160, 860]);
  return (
    <Stage biome="day" camX={240 + f * 2}>
      <div style={{ position: "absolute", left: 470, top: 0, width: 140, height: cy, background: "linear-gradient(180deg, rgba(200,138,255,0), rgba(200,138,255,0.35))" }} />
      <Cube3D x={540} y={cy} size={130} tex="magic" rot={f * 7} glow="rgba(200,138,255,0.9)" />
      <Hero x={540} pose={f >= catchAt - 6 ? "jump" : "point"} f={f} amp={amp} />
      <Banner text="MOD = PACOTE" size={86} y={220} color="#c88aff" />
      <Banner text="que muda as regras" size={56} y={340} color="#ffffff" at={catchAt - 4} />
      <Burst x={540} y={860} t={f - catchAt} color="#c88aff" n={14} spread={300} />
    </Stage>
  );
};

export const S7: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const tTema = w("tema");
  const tPainel = w("painel");
  const tCmd = w("comando");
  const biome: Biome = f >= tTema ? "sunset" : "day";
  const panel = pop(f, tPainel, 14);
  return (
    <Stage biome={biome} camX={500}>
      <Flash f={f} at={tTema} color="#ffb86c" />
      {/* painel novo: janela pixel deslizando */}
      <div style={{ position: "absolute", right: 60, top: 520, width: 360, height: 420, transform: `translateX(${(1 - panel) * 500}px)`,
        background: "rgba(10,14,28,0.92)", border: `${PX}px solid ${C.cyan}`, boxShadow: `0 0 50px ${C.cyan}66`, padding: 24, boxSizing: "border-box" }}>
        <div style={{ fontFamily: font.pixel, fontWeight: 700, fontSize: 42, color: C.cyan }}>PAINEL</div>
        {[0.8, 0.55, 0.7, 0.4].map((wd, i) => (
          <div key={i} style={{ height: PX * 3, width: `${wd * 100}%`, background: i % 2 ? "#2c3e66" : "#3b5a8f", marginTop: 26 }} />
        ))}
      </div>
      <Sign x={60} y={680} w={360} k={pop(f, tCmd)} color={C.amber}>/comando</Sign>
      <Hero x={540} pose={pick(f, [[0, "point"], [tPainel, "wave"], [tCmd, "point"]])} f={f} amp={amp} />
      <Hotbar
        y={230}
        active={f >= tCmd ? 2 : f >= tPainel ? 1 : f >= tTema ? 0 : -1}
        items={[
          { label: "tema", tex: "magic", k: pop(f, tTema, 10) },
          { label: "painel", tex: "neon", k: pop(f, tPainel, 10) },
          { label: "comando", tex: "gold", k: pop(f, tCmd, 10) },
        ]}
      />
    </Stage>
  );
};

// ───────── 4 · Passo 1 ─────────
export const S8: React.FC<ShotProps> = ({ amp }) => {
  const f = useF();
  return (
    <Stage biome="sunset" camX={f * 10}>
      <Banner text="PASSO 1" size={170} y={300} />
      <Chip color={C.amber} k={pop(f, 10)} y={560}>crie uma pasta</Chip>
      <Hero x={400} pose="walk" f={f} amp={amp} />
    </Stage>
  );
};

export const S9: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const open = w("três");
  const bau = w("baú");
  const lid = interpolate(f, [open, open + 10], [0, 1], { easing: (x) => 1 - (1 - x) ** 3, ...CLAMP });
  const files = [
    { name: "plugin.json", color: C.cyan },
    { name: "hooks.json", color: C.green },
    { name: "register.tsx", color: C.coral },
  ];
  return (
    <Stage biome="sunset" camX={300}>
      <Cube3D x={560} y={GROUND_Y - 110} size={200} tex="chest" rot={-28} tilt={-18} lid={lid} />
      <div style={{ position: "absolute", left: 360, top: GROUND_Y - 520, width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(rgba(255,226,122,0.65), rgba(255,226,122,0) 65%)", opacity: lid }} />
      {files.map((fl, i) => {
        const at = open + 6 + i * 6;
        const k = interpolate(f, [at, at + 14], [0, 1], { easing: (x) => 1 - (1 - x) ** 3, ...CLAMP });
        if (k <= 0) return null;
        return (
          <div key={fl.name} style={{ position: "absolute", left: 240, top: snap(interpolate(k, [0, 1], [1100, 300 + i * 130])), width: 600, textAlign: "center",
            transform: `scale(${0.3 + 0.7 * k})` }}>
            <div style={{ display: "inline-block", padding: `${PX * 2}px ${PX * 4}px`, background: "rgba(10,12,24,0.9)", border: `${PX}px solid ${fl.color}`,
              fontFamily: font.mono, fontWeight: 700, fontSize: 46, color: "#fff" }}>{fl.name}</div>
          </div>
        );
      })}
      <Hero x={170} pose={f >= bau ? "celebrate" : "point"} f={f} amp={amp} />
      <Chip color={C.amber} k={pop(f, bau)} y={720}>= seu baú de mod</Chip>
    </Stage>
  );
};

// ───────── 5 · Passo 2 ─────────
const K = C.coral;
const SS = C.green;
const F = C.cyan;
const REGISTER_CODE: Seg[][] = [
  [["on(", F], ["'tool.call'", SS], [", ($,e,next)=>"]],
  [["  e.command"]],
  [["   .includes(", undefined], ["'rm -rf'", SS], [")"]],
  [["   ? { deny: ", K], ["'nope!'", SS], [" }"]],
  [["   : next(e))", F]],
];
export const S10: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const n = typed(f, 14, totalChars(REGISTER_CODE), 0.7);
  return (
    <Stage biome="night" camX={900}>
      <Banner text="PASSO 2" size={120} y={200} color={C.coral} />
      <Monitor x={60} y={400} w={720} h={470} glow={C.coral}>
        <div style={{ fontFamily: font.mono, fontSize: 26, color: "#8899bb", marginBottom: 10 }}>register.tsx</div>
        <Code lines={REGISTER_CODE} chars={n} size={34} />
      </Monitor>
      <Hero x={890} pose={f >= w("decide") ? "point" : "think"} f={f} amp={amp} flip />
    </Stage>
  );
};

const Circuit: React.FC<{ f: number; signal: number; blockAt: number }> = ({ f, signal, blockAt }) => {
  const sig = interpolate(f, [signal, Math.max(signal + 1, blockAt)], [0, 1], CLAMP);
  const slam = interpolate(f, [blockAt, blockAt + 5], [0, 1], { easing: (x) => x * x, ...CLAMP });
  const tile = PX * 8;
  const x0 = 200;
  const x1 = 820;
  return (
    <>
      {/* fio no chão */}
      {Array.from({ length: Math.ceil((x1 - x0) / tile) }).map((_, i) => {
        const lit = (i * tile) / (x1 - x0) <= sig && sig > 0;
        return <div key={i} style={{ position: "absolute", left: x0 + i * tile, top: GROUND_Y - PX * 2, width: tile, height: PX * 2, background: lit ? "#ff4a3d" : "#5a1410",
          boxShadow: lit ? "0 0 20px #ff4a3d" : undefined }} />;
      })}
      {/* alavanca */}
      <Block tex="stone" x={80} y={GROUND_Y - 120} size={120} />
      <div style={{ position: "absolute", left: 134, top: GROUND_Y - 200, width: PX * 2, height: 90, background: "#7a5a33", transformOrigin: "50% 100%",
        transform: `rotate(${f > signal ? 40 : -40}deg)` }} />
      {/* porta que desce */}
      <div style={{ position: "absolute", left: x1, top: GROUND_Y - 400, width: 180, height: 400, overflow: "hidden" }}>
        {[0, 1, 2].map((i) => (
          <Block key={i} tex="obsidian" x={0} y={-400 + slam * 400 + i * 134} size={180} style={{ height: 134 }} />
        ))}
      </div>
    </>
  );
};

export const S11: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const danger = w("perigoso");
  const fall = interpolate(f, [danger - 10, danger], [0, 1], { easing: (x) => x * x, ...CLAMP });
  return (
    <Stage biome="cave" camX={1200} ground="stone">
      <Banner text="TIPO REDSTONE" size={92} y={220} color="#ff4a3d" />
      <Circuit f={f} signal={danger} blockAt={9999} />
      <Block tex="boom" x={snap(90)} y={snap(interpolate(fall, [0, 1], [-200, GROUND_Y - 240]))} size={110} />
      <div style={{ position: "absolute", left: 60, top: snap(interpolate(fall, [0, 1], [-260, GROUND_Y - 300])), fontFamily: font.mono, fontWeight: 700, fontSize: 40, color: C.coral }}>rm -rf</div>
      <Hero x={560} pose={f >= danger ? "shock" : "think"} f={f} amp={amp} />
      <Burst x={140} y={GROUND_Y - 200} t={f - danger} color="#ff4a3d" />
    </Stage>
  );
};

export const S12: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const block = w("bloqueia");
  const shake = f >= block && f < block + 10 ? snap(Math.sin(f * 3) * 30 * (1 - (f - block) / 10)) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
      <Stage biome="cave" camX={1200} ground="stone">
        <Circuit f={f} signal={-30} blockAt={block} />
        <Block tex="boom" x={90} y={GROUND_Y - 240} size={110} />
        <Hero x={560} pose={f >= block + 4 ? "celebrate" : "point"} f={f} amp={amp} />
        <Stamp f={f} at={block + 3} text="BLOQUEADO" color={C.coral} y={420} />
        <Burst x={910} y={GROUND_Y - 300} t={f - block} color="#7fd3ff" n={16} spread={320} />
      </Stage>
    </div>
  );
};

// ───────── 6 · Passo 3 ─────────
export const S13: React.FC<ShotProps> = ({ amp }) => {
  const f = useF();
  const cmd = "claude plugin validate";
  const n = typed(f, 8, cmd.length, 0.9);
  const xp = interpolate(f, [30, 90], [0, 1], CLAMP);
  return (
    <Stage biome="day" camX={1500}>
      <Banner text="PASSO 3" size={140} y={200} color={C.green} />
      <Monitor x={60} y={440} w={760} h={330} glow={C.green}>
        <div style={{ fontFamily: font.mono, fontSize: 42, color: "#e8f1ff" }}>
          <span style={{ color: C.green }}>$ </span>
          {cmd.slice(0, n)}
          <span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: C.cyan }}>█</span>
        </div>
        <div style={{ marginTop: 40, height: PX * 4, background: "#0c1a0c", border: `${PX / 2}px solid #000` }}>
          <div style={{ width: `${xp * 100}%`, height: "100%", background: "repeating-linear-gradient(90deg, #7dff6a 0 40px, #5fdc4c 40px 44px)", boxShadow: "0 0 24px #7dff6a" }} />
        </div>
      </Monitor>
      <Hero x={900} pose="type" f={f} amp={amp} flip />
    </Stage>
  );
};

export const S14: React.FC<ShotProps> = ({ amp }) => {
  const f = useF();
  return (
    <Stage biome="day" camX={1500 + f * 2}>
      {Array.from({ length: 10 }).map((_, i) => {
        const t = interpolate(f, [i * 2, i * 2 + 16], [0, 1], CLAMP);
        const sx = 100 + ((i * 97) % 880);
        const sy = 300 + ((i * 53) % 400);
        return t < 1 ? <Orb key={i} x={sx + (540 - sx) * t} y={sy + (1000 - sy) * t} t={f + i} /> : null;
      })}
      <Hero x={540} pose={f < 20 ? "celebrate" : "jump"} f={f} amp={amp} px={PX} />
      <Banner text="LEVEL UP!" size={150} y={260} color="#7dff6a" at={2} />
      <Chip color={C.green} k={pop(f, 14)} y={520}>sem reiniciar nada</Chip>
      <Burst x={540} y={900} t={f - 16} color="#7dff6a" n={18} spread={380} />
    </Stage>
  );
};

// ───────── 7 · Resultado ─────────
export const S15: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const hit = w("barrado");
  const run = interpolate(f, [0, Math.max(1, hit)], [0, 1], CLAMP);
  const back = f > hit ? spring({ frame: f - hit, fps: 30, config: { damping: 10 } }) : 0;
  const bx = snap(interpolate(run, [0, 1], [-120, 620]) - back * 380);
  const hop = snap(Math.abs(Math.sin(f / 3)) * 50 * (f < hit ? 1 : 0) + (f > hit ? Math.sin(Math.min(Math.PI, (f - hit) / 6)) * 160 : 0));
  const shake = f >= hit && f < hit + 10 ? snap(Math.sin(f * 3) * 30 * (1 - (f - hit) / 10)) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
      <Stage biome="night" camX={1900} ground="stone">
        {/* muralha com porta */}
        {[0, 1, 2, 3, 4].map((r) => [0, 1].map((c) => <Block key={`${r}${c}`} tex="stone" x={760 + c * 160} y={GROUND_Y - 160 - r * 160} size={160} />))}
        <div style={{ position: "absolute", left: 770, top: GROUND_Y - 300, width: 140, height: 300, background: "#4a2f14", border: `${PX}px solid #2a1a0a`,
          boxShadow: f > hit && f < hit + 12 ? "0 0 60px #7fd3ff" : undefined }} />
        <Block tex="boom" x={bx} y={GROUND_Y - 130 - hop} size={130} />
        <div style={{ position: "absolute", left: bx - 10, top: GROUND_Y - 190 - hop, fontFamily: font.mono, fontWeight: 700, fontSize: 36, color: C.coral }}>rm -rf</div>
        <Hero x={250} pose={f >= hit ? "celebrate" : "shock"} f={f} amp={amp} />
        <Banner text="BARRADO!" size={150} y={260} color={C.cyan} at={hit} />
        <Burst x={760} y={GROUND_Y - 160} t={f - hit} color={C.cyan} n={18} spread={340} />
      </Stage>
    </div>
  );
};

export const S16: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const bar = pop(f, w("branch") - 4, 14);
  return (
    <Stage biome="day" camX={2300}>
      <div style={{ position: "absolute", left: 60, top: 760, width: 900, padding: `${PX * 3}px ${PX * 4}px`, boxSizing: "border-box",
        background: "rgba(10,14,28,0.94)", border: `${PX}px solid ${C.cyan}`, display: "flex", justifyContent: "space-between",
        fontFamily: font.mono, fontWeight: 700, fontSize: 46, color: C.cyan, transform: `translateY(${(1 - bar) * 300}px)`, opacity: bar,
        boxShadow: `0 0 50px ${C.cyan}55` }}>
        <span>⎇ main</span>
        <span style={{ color: C.green }}>● mod ativo</span>
      </div>
      <Banner text="BARRA DE STATUS" size={84} y={300} color="#ffffff" at={4} />
      <Hero x={540} pose={f < 8 ? "idle" : "point"} f={f} amp={amp} />
    </Stage>
  );
};

// ───────── 8 · Compartilhar ─────────
const Portal: React.FC<{ x: number; f: number }> = ({ x, f }) => (
  <div style={{ position: "absolute", left: x, top: GROUND_Y - 480, width: 260, height: 480, background: "#14101e", border: `${PX * 2}px solid #1f1530`, boxSizing: "border-box" }}>
    <div style={{ position: "absolute", inset: PX, background: `repeating-linear-gradient(${f * 6}deg, #7a2fcc 0 20px, #b05cff 20px 40px)`, opacity: 0.85,
      boxShadow: "0 0 80px #b05cff" }} />
  </div>
);
export const S17: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const gh = w("GitHub");
  const t = interpolate(f, [gh - 12, gh], [0, 1], { easing: (x) => x * x, ...CLAMP });
  return (
    <Stage biome="neon" camX={2600}>
      <Portal x={720} f={f} />
      <div style={{ position: "absolute", left: 760, top: GROUND_Y - 640, opacity: pop(f, gh - 6), transform: `scale(${pop(f, gh - 6)})` }}>
        <svg width="180" height="180" viewBox="0 0 24 24" fill="#ffffff">
          <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
        </svg>
      </div>
      {t < 1 ? <Cube3D x={330 + t * 520} y={900 - Math.sin(t * Math.PI) * 300} size={110 * (1 - t * 0.6)} tex="magic" rot={f * 10} glow="rgba(200,138,255,0.8)" /> : null}
      <Hero x={300} pose={f < gh - 12 ? "point" : "wave"} f={f} amp={amp} />
      <Banner text="SOBE NO GITHUB" size={86} y={230} color="#c88aff" />
      <Flash f={f} at={gh} color="#d9b3ff" />
    </Stage>
  );
};

const Buddy: React.FC<{ x: number; shirt: string; hair: string; skin: string; k: number; f: number }> = ({ x, shirt, hair, skin, k, f }) => {
  const b = Math.abs(Math.sin(f / 4 + x)) * PX * 2;
  return (
    <svg width={160} height={260} viewBox="0 0 16 26" shapeRendering="crispEdges"
      style={{ position: "absolute", left: x - 80, top: GROUND_Y - 260 - b, transform: `scale(${k})`, transformOrigin: "50% 100%" }}>
      <rect x={3} y={0} width={10} height={10} fill="#1b1530" />
      <rect x={4} y={1} width={8} height={8} fill={skin} />
      <rect x={4} y={1} width={8} height={3} fill={hair} />
      <rect x={5} y={5} width={2} height={2} fill="#1b1530" />
      <rect x={9} y={5} width={2} height={2} fill="#1b1530" />
      <rect x={2} y={10} width={12} height={9} fill="#1b1530" />
      <rect x={3} y={11} width={10} height={7} fill={shirt} />
      <rect x={4} y={19} width={8} height={7} fill="#2c3e66" />
    </svg>
  );
};

export const S18: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const crew = w("galera");
  const buddies = [
    { x: 140, shirt: "#d8352f", hair: "#2a2420", skin: "#f3b98c" },
    { x: 330, shirt: "#38e0ff", hair: "#c9a45a", skin: "#f1c9a5" },
    { x: 760, shirt: "#ffd24a", hair: "#111111", skin: "#8d5a3c" },
    { x: 950, shirt: "#5fbf3f", hair: "#7a4e33", skin: "#c98a5c" },
  ];
  return (
    <Stage biome="neon" camX={2900}>
      <Sign x={140} y={300} w={800} k={pop(f, 2)} color="#ffffff">
        <span style={{ fontFamily: font.mono, fontSize: 40 }}>/plugin install meu-mod</span>
      </Sign>
      {buddies.map((b, i) => {
        const at = crew + i * 3;
        const it = interpolate(f, [at, at + 14], [0, 1], { easing: (x) => 1 - (1 - x) ** 3, ...CLAMP });
        return (
          <div key={i}>
            <Buddy {...b} k={pop(f, at - 4, 10)} f={f} />
            {it > 0 && it < 1 ? <Block tex="magic" x={snap(540 + (b.x - 540) * it - 30)} y={snap(900 + (GROUND_Y - 360 - 900) * it - Math.sin(it * Math.PI) * 200)} size={60} glow="#b05cff" /> : null}
            <Burst x={b.x} y={GROUND_Y - 300} t={f - at - 14} color="#c88aff" n={8} spread={120} />
          </div>
        );
      })}
      <Hero x={540} pose={f >= crew ? "celebrate" : "point"} f={f} amp={amp} />
      <Banner text="A GALERA INSTALA" size={78} y={190} color="#ffffff" at={crew - 4} />
    </Stage>
  );
};

// ───────── 9 · CTA ─────────
export const S19: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const c = w("Comenta");
  return (
    <Stage biome="sunset" camX={3200 + f * 2}>
      <Cube3D x={180} y={760} size={100} tex="gold" rot={f * 4} glow="rgba(255,210,74,0.6)" />
      <Cube3D x={900} y={700} size={90} tex="neon" rot={-f * 4} glow="rgba(75,228,255,0.6)" />
      <Banner text="QUAL MOD" size={130} y={240} />
      <Banner text="VOCÊ CRIARIA?" size={104} y={390} color="#ffffff" at={3} />
      <Chip color={C.cyan} k={pop(f, c)} y={600}>comenta aí ↓</Chip>
      <Hero x={540} pose={f >= c ? "point" : "think"} f={f} amp={amp} />
    </Stage>
  );
};

export const S20: React.FC<ShotProps> = ({ amp }) => {
  const f = useF();
  const k = pop(f, 4, 10);
  return (
    <Stage biome="void" camX={3500 + f}>
      {[0, 1, 2, 3].map((i) => {
        const a = f / 20 + (i * Math.PI) / 2;
        return <Cube3D key={i} x={540 + Math.cos(a) * 340} y={560 + Math.sin(a) * 110} size={70} tex={(["magic", "neon", "gold", "grass"] as const)[i]} rot={f * 5 + i * 30} />;
      })}
      <div style={{ position: "absolute", top: 400, left: 60, width: 900, display: "flex", justifyContent: "center", alignItems: "center", gap: 28,
        transform: `scale(${0.5 + 0.5 * k})`, opacity: k }}>
        <Img src={staticFile("logo.png")} style={{ width: 170, height: 150, objectFit: "contain" }} />
        <div style={{ fontFamily: font.pixel, fontWeight: 700, fontSize: 120, color: "#ffffff", textShadow: "8px 8px 0 #3a2208" }}>MChiodi</div>
      </div>
      <Chip color={C.coral} k={pop(f, 12)} y={640}>segue pra mais ▶</Chip>
      {[0, 1, 2].map((i) => (
        <Burst key={i} x={200 + i * 340} y={300 + (i % 2) * 120} t={(f - 20 - i * 24) % 70} color={[C.cyan, C.amber, "#c88aff"][i]} n={14} spread={200} />
      ))}
      <Hero x={540} pose="wave" f={f} amp={amp} />
    </Stage>
  );
};
