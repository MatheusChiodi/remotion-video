import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { EQUIPE } from "../../Chio/equipe";
import type { ChioPose } from "../../Chio/Chio";
import type { ShotProps } from "../ShotTimeline";
import { C, font, useF } from "../components";
import { Burst } from "../pixelworld";
import {
  Big, Board, BoardFloor, CLAMP, CORAL, Chip, City, Crate, FLOOR, Fan, Flash, GOLD, Gate, Hero, INK, Lever, MINT, Parchment, Portrait, Road, Scene, Tag, Tavern,
  lerp, pop, typed,
} from "./world";

// Área livre para conteúdo: x 60 a 940, y 140 a 930 (a cabeça do Chio com px 18 começa em y 950).
const HAND_Y = FLOOR - 135; // altura da mão nas poses de apontar
const REACH = 234; // do centro do Chio até a ponta do braço esticado (px 18)

// ───────── 1 · quem mora neste PC ─────────
export const S1: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const on = w("moletom");
  const lit = lerp(f, on, on + 4, 0, 1);
  const spin = f < on ? 0 : (f - on) ** 1.5 * 1.6;
  return (
    <Scene
      from={{ z: 1.07 }} to={{ z: 1 }} punch={0} shakeAt={on}
      bg={
        <>
          <Board lit={lit} />
          <Fan x={250} y={680} r={210} spin={spin} />
          <Chip x={570} y={520} w={330} h={280} label="CPU" lit={lit} color={CORAL} />
          <BoardFloor />
        </>
      }
    >
      <AbsoluteFill style={{ background: "#020a0b", opacity: 0.72 * (1 - lit) }} />
      <Big color={lit > 0.5 ? "#ffffff" : GOLD} y={190} size={118}>QUEM MORA NESTE PC?</Big>
      <Lever x={640} on={lit} />
      <Hero f={f} amp={amp} path={[[-6, 150], [on - 4, 400]]} steps={[[0, "point"], [on + 16, "face_surprised"], [w("dentro"), "face_happy"]]} />
      <Flash f={f} at={on} color="#c9ffe4" />
    </Scene>
  );
};

export const S2: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const name = w("eu") - 4;
  const rays = Array.from({ length: 16 }, (_, i) => `conic-gradient(from ${i * 22.5 + f * 0.5}deg at 50% 50%, rgba(255,255,255,0.14) 0 11.25deg, transparent 11.25deg)`);
  return (
    <Scene bg={<AbsoluteFill style={{ background: "#c93a3a" }}><div style={{ position: "absolute", inset: -500, backgroundImage: rays[0].replace("conic", "repeating-conic").replace("transparent 11.25deg", "transparent 11.25deg 22.5deg") }} /></AbsoluteFill>} to={{ z: 1.06 }} shakeAt={name}>
      {f >= name ? <Big color="#ffffff" y={170} size={290} k={pop(f, name, 12)}>CHIO</Big> : null}
      <Tag color={INK} k={pop(f, name + 6)} y={490} size={54}>robozinho de moletom</Tag>
      <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 6, height: 900, background: "linear-gradient(180deg, #7a1f24, #2a0a0e 55%)", borderTop: `10px solid ${INK}` }} />
      <Hero f={f} amp={amp} px={29} path={[[0, 500]]} steps={[[0, "wave"], [name, "celebrate"], [name + 24, "wave"]]} />
    </Scene>
  );
};

// ───────── 2 · a equipe de 84 e a pergunta que fica aberta ─────────
const COLS = 12;
const CELL = 72;
const Wall: React.FC<{ shown: number; dim?: number }> = ({ shown, dim = 0 }) => (
  <div style={{ position: "absolute", left: 68, top: 372, width: COLS * CELL, opacity: 1 - dim * 0.82 }}>
    {EQUIPE.map((m, i) => {
      const k = Math.max(0, Math.min(1, shown - i));
      return k > 0 ? (
        <Img key={m.slug} src={staticFile(`chio/equipe/${m.slug}.svg`)} style={{ position: "absolute", left: (i % COLS) * CELL + 4, top: Math.floor(i / COLS) * CELL + 4, width: CELL - 8, height: CELL - 8, imageRendering: "pixelated", transform: `scale(${0.4 + 0.6 * k})` }} />
      ) : null;
    })}
  </div>
);
const TeamBg: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #1c2f66 0%, #2b4a94 72%, #14224b 73%)" }}>
    <div style={{ position: "absolute", left: 40, right: 112, top: 345, height: 555, background: "#101c40", border: `10px solid ${INK}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 6, height: 900, background: "linear-gradient(180deg, #1a2a5c, #080e22 60%)", borderTop: "10px solid #4b6cc4" }} />
  </AbsoluteFill>
);

export const S3: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const at = w("84");
  const shown = interpolate(f, [0, at + 22], [6, 84], CLAMP);
  return (
    <Scene bg={<TeamBg />} shakeAt={at + 22}>
      <Big color={GOLD} y={170} size={170}>{Math.floor(shown)}</Big>
      <Wall shown={shown} />
      <Hero f={f} amp={amp} path={[[0, 120], [16, 480]]} steps={[[0, "explain"], [at, "cheer"], [at + 26, "hips"]]} />
      <Burst x={500} y={260} t={f - at - 22} color={GOLD} n={18} spread={420} />
    </Scene>
  );
};

export const S4: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const ask = w("paro");
  const touch = 15;
  const press = f >= touch && f < touch + 6 ? 18 : 0;
  return (
    <Scene bg={<TeamBg />} from={{ z: 1.02 }} to={{ z: 1.1, y: -20 }}>
      <Wall shown={84} dim={1} />
      <Big color="#ffffff" y={150} size={88} k={pop(f, 0, 14)}>EU PARO PRA PEDIR…</Big>
      <div style={{ position: "absolute", left: 60, width: 880, top: 470, textAlign: "center", fontFamily: font.impact, fontSize: 400, lineHeight: 1, color: CORAL, textShadow: "0 18px 0 rgba(0,0,0,0.5)", transform: `rotate(${Math.sin(f / 6) * 5}deg) scale(${pop(f, touch, 8)})` }}>?</div>
      {/* botão vermelho no pedestal, na altura da mão */}
      <div style={{ position: "absolute", left: 590, top: HAND_Y + 18, width: 200, height: FLOOR - HAND_Y - 18, background: "#475569", border: `8px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 620, top: HAND_Y - 46 + press, width: 140, height: 66 - press, background: CORAL, border: `8px solid ${INK}`, boxSizing: "border-box" }} />
      <Hero f={f} amp={amp} path={[[0, 190], [12, 372]]} steps={[[0, "point"], [ask, "face_skeptic"], [ask + 14, "think"]]} />
      <Tag color={GOLD} k={pop(f, ask)} y={880} x={500} w={440} size={44}>já te mostro</Tag>
    </Scene>
  );
};

// ───────── 3 · cidade de projetos ─────────
export const S5: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const stop = w("olho") - 6;
  const speed = 11;
  const camX = Math.min(f, stop) * speed;
  const gem = pop(f, w("eu") + 4);
  return (
    <Scene bg={<City camX={camX} heroX={430} gem={gem} />} from={{ z: 1.05 }} to={{ z: 1 }} punch={0}>
      <Tag color={GOLD} k={pop(f, w("projeto"))} y={220} size={54}>1 projeto = 1 prédio</Tag>
      <Tag color={MINT} k={gem} y={330} size={46}>cristal verde = tem coisa sem commit</Tag>
      <Hero f={f} amp={amp} path={[[0, 430]]} treadmill={f < stop} steps={[[0, "idle"], [stop, "look"], [stop + 20, "face_happy"]]} />
    </Scene>
  );
};

// ───────── 4 · motor: Claude Code num terminal de verdade ─────────
const Line: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <div style={{ opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * -50}px)`, marginTop: 22 }}>{children}</div>
);
export const S6: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const on = w("claude");
  const lit = lerp(f, on, on + 5, 0, 1);
  const term = w("terminal");
  return (
    <Scene
      bg={<><Board lit={lit} hue={CORAL} /><BoardFloor /></>} from={{ z: 1.06, x: 20 }} to={{ z: 1, x: 0 }} shakeAt={on}
    >
      {/* cabo da alavanca até o terminal */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M620 ${FLOOR - 40} H800 V830`} fill="none" stroke={INK} strokeWidth={30} />
        <path d={`M620 ${FLOOR - 40} H800 V830`} fill="none" stroke={MINT} strokeWidth={14} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lit} />
      </svg>
      <div style={{ position: "absolute", left: 60, top: 190, width: 880, height: 640, background: "#0a1020", border: `12px solid ${lit > 0.5 ? CORAL : "#2b3446"}`, boxSizing: "border-box", boxShadow: lit > 0.5 ? `0 0 90px ${CORAL}66` : undefined }}>
        <div style={{ height: 78, background: "#1a2338", display: "flex", alignItems: "center", gap: 16, padding: "0 28px" }}>
          {[CORAL, GOLD, MINT].map((c) => <div key={c} style={{ width: 24, height: 24, background: lit > 0.5 ? c : "#3a465c" }} />)}
          <div style={{ marginLeft: 12, fontFamily: font.mono, fontWeight: 700, fontSize: 40, color: "#b9c6e4", opacity: lit }}>terminal</div>
        </div>
        <div style={{ padding: "22px 36px", fontFamily: font.mono, fontWeight: 700, fontSize: 54, lineHeight: 1.25, color: C.text, opacity: lit }}>
          <div><span style={{ color: MINT }}>&gt;</span> {typed(f, on + 2, "claude", 0.6)}<span style={{ opacity: Math.floor(f / 8) % 2 }}>█</span></div>
          <Line k={pop(f, term, 14)}><span style={{ color: CORAL }}>Claude Code</span></Line>
          <Line k={pop(f, w("login"), 14)}><span style={{ color: MINT }}>✓</span> login: o seu</Line>
          <Line k={pop(f, w("permissoes"), 14)}><span style={{ color: MINT }}>✓</span> permissões: as suas</Line>
        </div>
      </div>
      <Lever x={540} on={lit} />
      <Hero f={f} amp={amp} path={[[0, 60], [on - 3, 300]]} steps={[[0, "point"], [on + 12, "explain"], [w("login"), "face_determined"], [w("permissoes"), "thumbs"]]} />
      <Flash f={f} at={on} color="#ffd6d6" />
    </Scene>
  );
};

// ───────── 5 · guilda: missão e grupo ─────────
const TRIO = [
  { slug: "Bugi", nome: "BUGI", faz: "caça bug", at: "bugi", x: 195, color: CORAL },
  { slug: "Pena", nome: "PENA", faz: "faz roteiro", at: "pena", x: 500, color: C.cyan },
  { slug: "Tatu", nome: "TATU", faz: "segurança", at: "tatu", x: 805, color: MINT },
];
export const S7: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const take = w("missao");
  const group = w("monto");
  const fly = lerp(f, take, take + 9, 0, 1);
  const heroX = 640;
  return (
    <Scene bg={<Tavern />} from={{ z: 1.08, y: 30 }} to={{ z: 1 }} shakeAt={group + 4}>
      <div style={{ position: "absolute", left: 120, top: 330, width: 760, height: 560, background: "#7a5230", border: "16px solid #2c190c", boxSizing: "border-box" }} />
      <Big color={GOLD} y={180} size={130} k={pop(f, w("guilda") - 4, 12)}>GUILDA</Big>
      <Parchment x={270} y={500} w={220} h={230} rot={-5}><span style={{ fontSize: 120, opacity: 0.35 }}>?</span></Parchment>
      <Parchment x={740} y={720} w={210} h={230} rot={6}><span style={{ fontSize: 120, opacity: 0.35 }}>?</span></Parchment>
      <Parchment x={lerp(fly, 0, 1, 510, heroX - REACH - 70)} y={lerp(fly, 0, 1, 610, HAND_Y - 40)} w={330} h={300} rot={fly * -10} scale={(1 - fly * 0.22) * (1 - lerp(f, group - 5, group, 0, 1))}>
        <div style={{ fontSize: 60, color: "#b3261e" }}>MISSÃO</div>
        <div style={{ fontSize: 46, marginTop: 10 }}>meu deploy quebrou</div>
      </Parchment>
      <Hero f={f} amp={amp} path={[[0, 1000], [22, 740], [take - 13, 740], [take - 3, heroX]]} steps={[[0, "q34l"], [take - 3, "pointCode"], [group, "cheer"]]} />
      {[130, 375, 895].map((x, i) => <Portrait key={x} slug={TRIO[i].slug} x={x} y={FLOOR + 6} size={240} dark k={lerp(f, group + i * 4, group + 6 + i * 4, 0, 1)} />)}
    </Scene>
  );
};

export const S8: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const at = TRIO.map((m) => Math.max(2, w(m.at)));
  const path: [number, number][] = [[at[0] - 2, 215], [at[1] - 12, 215], [at[1], 500], [at[2] - 12, 500], [at[2], 785]];
  const steps: [number, ChioPose][] = [[-1, "cheer"], [at[0] + 20, "face_laugh"], [at[1], "cheer"], [at[1] + 20, "face_happy"], [at[2], "cheer"], [at[2] + 20, "thumbs"]];
  return (
    <Scene bg={<Tavern />} from={{ z: 1 }} to={{ z: 1.03 }}>
      <Big color={GOLD} y={170} size={112}>SEU GRUPO</Big>
      {TRIO.map((m, i) => {
        const k = lerp(f, at[i], at[i] + 6, 0, 1);
        return (
          <div key={m.slug} style={{ position: "absolute", left: m.x - 138, top: 330 - Math.sin(Math.min(1, Math.max(0, (f - at[i]) / 9)) * Math.PI) * 40, width: 276, height: 560, background: k > 0.5 ? "#fff4df" : "#5b3b20", border: `12px solid ${k > 0.5 ? m.color : "#2c190c"}`, boxSizing: "border-box" }}>
            <Portrait slug={m.slug} x={126} y={290} size={240} dark={k < 0.5} />
            <div style={{ position: "absolute", left: -10, right: -10, top: 330, textAlign: "center", fontFamily: font.impact, fontSize: 66, color: INK, opacity: k }}>{m.nome}</div>
            <div style={{ position: "absolute", left: -10, right: -10, top: 428, textAlign: "center", fontFamily: font.sans, fontWeight: 800, fontSize: 45, color: "#b3261e", opacity: k, whiteSpace: "nowrap" }}>{m.faz}</div>
          </div>
        );
      })}
      {TRIO.map((m, i) => <Burst key={m.slug} x={m.x} y={640} t={f - at[i]} color={m.color} n={14} spread={300} />)}
      <Hero f={f} amp={amp} path={path} steps={steps} />
    </Scene>
  );
};

/** Tela real do app (Equipe), capturada com projetos de teste e versionada no repositório do Chio. */
export const S9: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const z = lerp(f, 4, 18, 1, 2.3);
  const heroX = 730;
  return (
    <Scene bg={<TeamBg />} from={{ z: 1 }} to={{ z: 1.03 }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1c2f66 0%, #2b4a94 100%)", height: FLOOR - 6 }} />
      <Tag color={MINT} k={pop(f, 2)} y={180} size={50}>tela real do app</Tag>
      <div style={{ position: "absolute", left: 60, top: 300, width: 880, height: 552, border: `14px solid ${INK}`, boxSizing: "border-box", overflow: "hidden", background: "#f2f6f5" }}>
        <Img src={staticFile("chio/tela-equipe.jpg")} style={{ width: 852, position: "absolute", left: 0, top: 0, transformOrigin: "846px 59px", transform: `scale(${z})` }} />
      </div>
      <div style={{ position: "absolute", left: 420, top: 852, width: 160, height: 40, background: INK }} />
      <div style={{ position: "absolute", left: 340, top: 890, width: 320, height: 22, background: INK }} />
      {/* vareta: da mão até a skill do Capi */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={heroX - REACH + 14} y1={HAND_Y} x2={632} y2={540 + Math.sin(f / 4) * 12} stroke={INK} strokeWidth={22} />
        <line x1={heroX - REACH + 14} y1={HAND_Y} x2={632} y2={540 + Math.sin(f / 4) * 12} stroke="#ffe9c9" strokeWidth={10} />
      </svg>
      <Tag color={GOLD} k={pop(f, w("um") - 2)} y={822} size={46}>Capi = /chio-planejamento</Tag>
      <Hero f={f} amp={amp} path={[[0, heroX]]} steps={[[0, "pointCode"]]} />
    </Scene>
  );
};

// ───────── 6 · digitando ou falando ─────────
const ASK = "o que está sem commit?";
export const S10: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const type = w("digitando");
  const speak = w("falando");
  const reply = w("respondo");
  const mic = lerp(f, speak - 3, speak + 5, 0, 1);
  const keysOff = lerp(f, speak - 5, speak + 1, 0, 1);
  const chars = typed(f, type - 6, ASK, 0.9);
  const sent = type - 6 + ASK.length / 0.9 + 2;
  const status = f >= reply ? "Falando…" : f >= speak ? "Ouvindo…" : "";
  return (
    <Scene
      from={{ z: 1.04 }} to={{ z: 1 }}
      bg={
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #ffd9a8 0%, #ffb37c 70%)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 6, height: 900, background: "linear-gradient(180deg, #8a4a36, #2c1410 60%)", borderTop: `10px solid ${INK}` }} />
        </AbsoluteFill>
      }
    >
      {/* barra de pedido, como no app */}
      <div style={{ position: "absolute", left: 60, top: 200, width: 880, height: 150, borderRadius: 75, background: "#ffffff", border: `8px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 20px 0 48px", fontFamily: font.sans, fontWeight: 800, fontSize: 46, color: chars ? INK : "#7b8494" }}>
        <div style={{ flex: 1, whiteSpace: "nowrap" }}>{chars || "Peça algo ao Chio"}</div>
        <div style={{ background: "#c62828", color: "#fff", borderRadius: 60, padding: "20px 36px", fontSize: 44, transform: `scale(${1 - 0.12 * Math.sin(lerp(f, sent, sent + 8, 0, 1) * Math.PI)})` }}>Pedir</div>
      </div>
      {/* resposta em voz alta */}
      <div style={{ position: "absolute", left: 60, top: 400, width: 880, height: 370, background: INK, border: `10px solid ${f >= reply ? MINT : CORAL}`, boxSizing: "border-box", opacity: mic, transform: `scale(${0.8 + 0.2 * mic})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 24, textAlign: "center", fontFamily: font.sans, fontWeight: 800, fontSize: 56, color: f >= reply ? MINT : "#ff9d9d" }}>{status}</div>
        {Array.from({ length: 17 }, (_, i) => {
          const h = 24 + amp * 210 * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + Math.floor(f / 2) * 0.9)));
          return <div key={i} style={{ position: "absolute", left: 46 + i * 46, top: 226 - h / 2, width: 28, height: h, background: f >= reply ? MINT : CORAL }} />;
        })}
      </div>
      <Tag color={GOLD} k={pop(f, w("configurar")) * (f < reply ? 1 : 0)} y={796} size={46}>voz: opcional, você configura</Tag>
      {/* teclado gigante na altura da mão; some quando ele passa a falar */}
      <div style={{ position: "absolute", left: 560, top: HAND_Y, width: 380, height: FLOOR - HAND_Y, opacity: 1 - keysOff, background: "#39435a", border: `8px solid ${INK}`, boxSizing: "border-box" }}>
        {Array.from({ length: 12 }, (_, i) => {
          const down = chars.length > 0 && chars.length < ASK.length && Math.floor(random(`k${Math.floor(f / 2)}`) * 12) === i;
          return <div key={i} style={{ position: "absolute", left: 14 + (i % 6) * 58, top: 12 + Math.floor(i / 6) * 52 + (down ? 8 : 0), width: 48, height: down ? 34 : 42, background: down ? CORAL : "#e8edf6" }} />;
        })}
      </div>
      {/* microfone que sobe do chão */}
      <div style={{ position: "absolute", left: 640, top: FLOOR - 330 * mic, width: 130, height: 330 * mic, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 15, top: 0, width: 100, height: 130, borderRadius: 50, background: "#c7cdd6", border: `8px solid ${INK}`, boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: 55, top: 128, width: 20, height: 180, background: INK }} />
        <div style={{ position: "absolute", left: 10, top: 300, width: 110, height: 30, background: INK }} />
      </div>
      <Hero f={f} amp={amp} path={[[0, 180], [10, 340], [speak - 2, 340], [speak + 8, 430]]} steps={[[0, "point"], [speak, "q34r"], [speak + 10, "face_laugh"], [w("configurar"), "shrug"], [reply, "face_happy"], [reply + 16, "cheer"]]} />
    </Scene>
  );
};

// ───────── 7 · passo sensível: ele para e pede ─────────
const CART_X = 525; // com o Chio em 400: a barra encosta no corpo dele andando
const GATE_X = 850;
const Cart: React.FC<{ x?: number; roll: number; trash: number; ship: number }> = ({ x: cx = CART_X, roll, trash, ship }) => (
  <>
    <Crate x={cx - 6} y={FLOOR - 214} w={250} h={108} label="apagar" color={GOLD} k={trash} />
    <Crate x={cx + 8} y={FLOOR - 322} w={222} h={108} label="deploy" color={C.cyan} k={ship} />
    <div style={{ position: "absolute", left: cx - 30, top: FLOOR - 106, width: 290, height: 40, background: "#64748b", border: `8px solid ${INK}`, boxSizing: "border-box" }} />
    <div style={{ position: "absolute", left: cx - 36, top: FLOOR - 180, width: 20, height: 100, background: INK }} />
    {[cx + 20, cx + 190].map((x) => (
      <svg key={x} width={70} height={70} viewBox="-35 -35 70 70" style={{ position: "absolute", left: x - 25, top: FLOOR - 70 }}>
        <circle r={30} fill={INK} /><g transform={`rotate(${roll})`}><rect x={-22} y={-5} width={44} height={10} fill="#94a3b8" /><rect x={-5} y={-22} width={10} height={44} fill="#94a3b8" /></g>
      </svg>
    ))}
  </>
);
export const S11: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const speed = 9;
  const bump = (at: number) => lerp(f, at - 2, at + 5, 0, 1);
  return (
    <Scene bg={<Road camX={f * speed} />} from={{ z: 1.03 }} to={{ z: 1 }} punch={0}>
      <Tag color={CORAL} k={pop(f, w("sensivel"))} y={230} size={76}>PASSO SENSÍVEL</Tag>
      <Cart roll={f * speed * 1.9} trash={bump(w("apagar"))} ship={bump(w("deploy"))} />
      <Burst x={CART_X + 120} y={FLOOR - 200} t={f - w("apagar") - 4} color={GOLD} n={10} spread={180} />
      <Burst x={CART_X + 120} y={FLOOR - 300} t={f - w("deploy") - 4} color={C.cyan} n={10} spread={180} />
      <Hero f={f} amp={amp} path={[[0, 400]]} treadmill steps={[[0, "walk"]]} />
    </Scene>
  );
};

export const S12: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const stop = 7;
  const ask = w("pergunto");
  const yes = w("posso") + 24;
  const open = lerp(f, yes, yes + 10, 0, 1);
  const box = pop(f, ask - 4, 13);
  const go = yes + 16;
  const passed = Math.max(0, f - go) * 11;
  const cam = 1000 + lerp(f, 0, stop, 0, 60) + passed;
  const px = lerp(f, yes - 16, yes - 3, 820, 300);
  const py = lerp(f, yes - 16, yes - 3, 860, 530);
  const down = f >= yes - 1 && f < yes + 4;
  return (
    <Scene bg={<Road camX={cam} />} from={{ z: 1 }} to={{ z: 1.05, y: 10 }} punch={0.04} shakeAt={stop}>
      <Gate x={lerp(f, 0, stop, GATE_X + 120, GATE_X) - passed} open={open} scale={0.82} arm={250} />
      <Cart x={370} roll={cam * 1.9} trash={1} ship={1} />
      {/* pedido de aprovação com os textos da Central de missões */}
      <div style={{ position: "absolute", left: 60, top: 210, width: 880, height: 480, background: "#ffffff", border: `12px solid ${open > 0.5 ? MINT : CORAL}`, boxSizing: "border-box", transform: `scale(${box})`, opacity: Math.min(1, box * 2), padding: "34px 44px", fontFamily: font.sans, fontWeight: 800, color: INK }}>
        <div style={{ fontSize: 56, color: "#c62828" }}>Passo sensível:</div>
        <div style={{ fontSize: 64, marginTop: 8 }}>fazer deploy. Posso?</div>
        <div style={{ display: "flex", gap: 32, marginTop: 50 }}>
          <div style={{ padding: "26px 50px", background: "#12805c", color: "#fff", fontSize: 58, transform: `scale(${down ? 0.92 : 1})` }}>Aprovar</div>
          <div style={{ padding: "26px 50px", background: "#e6e9ef", color: INK, fontSize: 58 }}>Negar</div>
        </div>
      </div>
      {f > yes - 18 ? (
        <svg width={96} height={126} viewBox="0 0 60 80" style={{ position: "absolute", left: px, top: py, transform: `scale(${down ? 0.86 : 1})` }}>
          <path d="M4 4 L4 64 L20 50 L32 76 L42 72 L30 46 L52 46 Z" fill="#fff" stroke={INK} strokeWidth={6} />
        </svg>
      ) : null}
      <Tag color={MINT} k={pop(f, yes + 5)} y={740} size={54}>quem decide é você</Tag>
      <Hero f={f} amp={amp} path={[[0, 222], [go, 222], [go + 4, 245]]} treadmill={f >= go} steps={[[0, "face_surprised"], [ask - 4, "face_neutral"], [w("posso") - 3, "wave"], [yes + 2, "cheer"]]} />
      <Flash f={f} at={yes} color="#c9ffe4" />
    </Scene>
  );
};

// ───────── 8 · este vídeo também foi missão ─────────
// a cidade dentro da tela só caminha: nenhuma palavra chega, então nenhuma etiqueta aparece sob o REC
const still: ShotProps = { w: () => 9999, amp: 0 };
export const S13: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const clap = w("video");
  const tilt = f < clap ? -16 : lerp(f, clap, clap + 4, -16, 0);
  return (
    <Scene bg={<TeamBg />} from={{ z: 1.12, x: 60 }} to={{ z: 1 }} shakeAt={clap + 2}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1c2f66 0%, #2b4a94 100%)", height: FLOOR - 6 }} />
      {/* o próprio vídeo dentro da tela */}
      <div style={{ position: "absolute", left: 70, top: 190, width: 432, height: 720, border: `14px solid ${INK}`, boxSizing: "border-box", overflow: "hidden", background: "#000" }}>
        <div style={{ position: "absolute", left: 0, top: -40, width: 1080, height: 1920, transform: "scale(0.375)", transformOrigin: "0 0" }}>
          <S5 {...still} />
        </div>
        <div style={{ position: "absolute", left: 18, top: 18, display: "flex", alignItems: "center", gap: 12, fontFamily: font.sans, fontWeight: 800, fontSize: 44, color: "#fff" }}>
          <div style={{ width: 30, height: 30, borderRadius: 15, background: CORAL, opacity: Math.floor(f / 10) % 2 ? 1 : 0.35 }} />REC
        </div>
      </div>
      <Parchment x={735} y={420} w={400} h={420} rot={3} scale={pop(f, w("missao") - 4, 12)}>
        <div style={{ fontSize: 70, color: "#b3261e" }}>MISSÃO</div>
        <div style={{ fontSize: 52, marginTop: 16 }}>crie um vídeo sobre o Chio</div>
      </Parchment>
      <Portrait slug="Claque" x={800} y={FLOOR + 4} size={240} tilt={tilt} />
      <Burst x={800} y={FLOOR - 220} t={f - clap - 3} color="#ffffff" n={10} spread={200} />
      <Hero f={f} amp={amp} path={[[0, 120], [14, 440]]} steps={[[0, "explain"], [w("missao"), "face_laugh"], [w("equipe"), "thumbs"]]} />
    </Scene>
  );
};

const SIX = [
  ["Chiox", "demo"], ["Gloop", "animação"], ["Claque", "produção"], ["Mural", "pauta"], ["Pena", "roteiro"], ["Lupa", "checagem"],
] as const;
export const S14: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const a = 3;
  const gap = (w("vez") + 8 - a) / SIX.length;
  return (
    <Scene bg={<TeamBg />} from={{ z: 1 }} to={{ z: 1.03 }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1c2f66 0%, #2b4a94 100%)", height: FLOOR - 6 }} />
      {SIX.map(([slug, faz], i) => {
        const k = lerp(f, a + i * gap, a + i * gap + 5, 0, 1);
        return (
          <div key={slug} style={{ position: "absolute", left: 60 + (i % 3) * 298, top: 170 + Math.floor(i / 3) * 384, width: 284, height: 374, background: k > 0.5 ? "#fff4df" : "#5f7fc4", border: `10px solid ${INK}`, boxSizing: "border-box", transform: `scale(${1 + Math.sin(k * Math.PI) * 0.07})` }}>
            <Portrait slug={slug} x={132} y={236} size={240} dark={k < 0.5} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 232, textAlign: "center", fontFamily: font.sans, fontWeight: 800, fontSize: 50, color: INK, opacity: k }}>{slug}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: font.sans, fontWeight: 800, fontSize: 45, color: "#b3261e", opacity: k }}>{faz}</div>
            <div style={{ position: "absolute", right: -8, top: -8, width: 66, height: 66, background: MINT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.impact, fontSize: 44, color: INK, transform: `scale(${k})` }}>{i + 1}</div>
          </div>
        );
      })}
      <Hero f={f} amp={amp} path={[[0, 180], [a + 5 * gap, 760]]} steps={[[0, "walk"], [a + 5 * gap, "face_laugh"], [a + 6 * gap, "thumbs"]]} />
    </Scene>
  );
};

// ───────── 9 · chamada ─────────
const IDEIAS = ["criar uma landing page", "meu deploy quebrou", "app mobile com chat"];
export const S15: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const i = Math.min(IDEIAS.length - 1, Math.floor(f / 24));
  return (
    <Scene bg={<Tavern />} from={{ z: 1.05 }} to={{ z: 1 }}>
      <Big color={GOLD} y={190} size={98}>QUAL MISSÃO?</Big>
      <Parchment x={500} y={610} w={820} h={480} rot={-2}>
        <div style={{ fontSize: 50, color: "#7a4a20" }}>Chio, eu quero…</div>
        <div style={{ fontSize: 70, marginTop: 30, minHeight: 170, color: "#b3261e", padding: "0 40px" }}>{typed(f - i * 24, 1, IDEIAS[i], 1.8)}<span style={{ opacity: Math.floor(f / 6) % 2 }}>|</span></div>
      </Parchment>
      <Hero f={f} amp={amp} path={[[0, 820], [13, 500]]} steps={[[0, "shrug"], [w("daria"), "explain"], [w("primeiro"), "think"]]} />
    </Scene>
  );
};

export const S16: React.FC<ShotProps> = ({ w, amp }) => {
  const f = useF();
  const follow = w("segue");
  const go = w("bora");
  return (
    <Scene
      from={{ z: 1.04 }} to={{ z: 1 }} shakeAt={go}
      bg={<><Board lit={1} /><Fan x={170} y={1040} r={150} spin={f * 14} /><Chip x={740} y={900} w={200} h={170} label="CPU" color={CORAL} /><BoardFloor /></>}
    >
      <Img src={staticFile("logo.png")} style={{ position: "absolute", left: 410, top: 160, width: 180, height: 151, objectFit: "contain" }} />
      <Big color="#ffffff" y={330} size={128}>@MChiodi</Big>
      <div style={{ position: "absolute", left: 60, width: 880, top: 490, textAlign: "center", transform: `scale(${0.9 + 0.1 * pop(f, follow, 7)})` }}>
        <div style={{ display: "inline-block", padding: "22px 70px", background: f >= follow ? CORAL : "#33415c", border: `10px solid ${INK}`, fontFamily: font.impact, fontSize: 84, color: "#fff" }}>SEGUE</div>
      </div>
      {f >= go ? <Big color={GOLD} y={705} size={78} k={pop(f, go, 12)}>BORA<br />DESTRAVAR ISSO!</Big> : <Tag color={C.cyan} k={pop(f, 2)} y={720} size={56}>comenta a sua missão</Tag>}
      <Burst x={500} y={800} t={f - go} color={GOLD} n={26} spread={540} />
      <Hero f={f} amp={amp} path={[[0, 500]]} steps={[[0, "explain"], [follow, "thumbs"], [go, "celebrate"], [go + 50, "wave"]]} />
    </Scene>
  );
};
