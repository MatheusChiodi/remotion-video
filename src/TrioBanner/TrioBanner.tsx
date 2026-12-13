import { AbsoluteFill } from "remotion";
import { fonts as cockpitFonts } from "../CockpitAd/components";
import { palette } from "../CockpitAd/cockpit";
import { colors as editorColors, fonts as editorFonts } from "../EditorMchiodiAd/theme";
import { colors as prompterColors, fonts as prompterFonts } from "../PrompterAd/prompter";

const GITHUB = "github.com/MatheusChiodi";
const PANEL_RADIUS = 28;

const panelBase: React.CSSProperties = {
  flex: 1,
  position: "relative",
  overflow: "hidden",
  borderRadius: PANEL_RADIUS,
  padding: "44px 44px 40px",
  display: "flex",
  flexDirection: "column",
};

const Index: React.FC<{ n: string; label: string; color: string; font: string }> = ({
  n,
  label,
  color,
  font,
}) => (
  <div style={{ fontFamily: font, fontSize: 20, letterSpacing: 4, color, textTransform: "uppercase" }}>
    {n} · {label}
  </div>
);

const Repo: React.FC<{ slug: string; color: string; accent: string; font: string }> = ({
  slug,
  color,
  accent,
  font,
}) => (
  <div style={{ marginTop: "auto", paddingTop: 20, fontFamily: font, fontSize: 18, color, whiteSpace: "nowrap" }}>
    <span style={{ color: accent }}>★ </span>
    {GITHUB}/{slug}
  </div>
);

const Meter: React.FC<{ label: string; value: string; fill: number; color: string }> = ({
  label,
  value,
  fill,
  color,
}) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 19 }}>
    <div style={{ width: 4, height: 22, background: color, borderRadius: 2 }} />
    <div style={{ width: 140, color: palette.dim, letterSpacing: 2, whiteSpace: "nowrap" }}>{label}</div>
    <div style={{ flex: 1, height: 3, background: palette.border, borderRadius: 2, position: "relative" }}>
      <div style={{ width: `${fill * 100}%`, height: "100%", background: color, borderRadius: 2 }} />
      <div
        style={{
          position: "absolute",
          left: `${fill * 100}%`,
          top: -5,
          width: 13,
          height: 13,
          marginLeft: -6,
          borderRadius: 7,
          background: color,
        }}
      />
    </div>
    <div style={{ width: 60, textAlign: "right", color }}>{value}</div>
  </div>
);

export const CockpitPanel: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div
    style={{
      ...panelBase,
      background: `radial-gradient(120% 70% at 50% 0%, rgba(229,140,98,0.16), transparent 60%), ${palette.bg}`,
      border: `1px solid ${palette.border}`,
      fontFamily: cockpitFonts.body,
      ...style,
    }}
  >
    <Index n="01" label="Painel" color={palette.claude} font={cockpitFonts.mono} />
    <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 26 }}>
      <div style={{ width: 12, height: 88, background: palette.claude, borderRadius: 4 }} />
      <div style={{ fontSize: 100, fontWeight: 800, color: palette.bright, letterSpacing: -4, lineHeight: 1 }}>
        Cockpit
      </div>
    </div>
    <div style={{ height: 3, width: 260, background: palette.ok, marginTop: 28, borderRadius: 2 }} />
    <div style={{ fontSize: 28, color: palette.text, marginTop: 18, lineHeight: 1.3 }}>
      Um painel de instrumentos para o Claude Code.
    </div>

    <div
      style={{
        marginTop: 32,
        background: palette.terminal,
        border: `1px solid ${palette.border}`,
        borderRadius: 14,
        overflow: "hidden",
        fontFamily: cockpitFonts.mono,
      }}
    >
      <div style={{ display: "flex", gap: 8, padding: "12px 16px", background: palette.chrome }}>
        {[palette.err, palette.warn, palette.ok].map((c) => (
          <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
        ))}
      </div>
      <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", gap: 16, fontSize: 19 }}>
          <div style={{ width: 4, height: 22, background: palette.git, borderRadius: 2 }} />
          <div style={{ width: 140, color: palette.dim, letterSpacing: 2 }}>GIT</div>
          <div style={{ color: palette.bright, fontWeight: 700 }}>feat/checkout</div>
          <div style={{ color: palette.ok }}>+42</div>
          <div style={{ color: palette.err }}>-7</div>
        </div>
        <Meter label="CONTEXTO" value="38%" fill={0.38} color={palette.ok} />
        <Meter label="LIMITE 5H" value="62%" fill={0.62} color={palette.warn} />
      </div>
    </div>

    <div style={{ display: "flex", gap: 14, marginTop: 28 }}>
      {[
        { v: "309", l: "mods", c: palette.claude },
        { v: "52", l: "painéis", c: palette.project },
        { v: "42", l: "guards", c: palette.err },
      ].map((s) => (
        <div
          key={s.l}
          style={{
            flex: 1,
            background: palette.terminal,
            border: `1px solid ${palette.border}`,
            borderLeft: `4px solid ${s.c}`,
            borderRadius: 12,
            padding: "14px 18px",
          }}
        >
          <div style={{ fontSize: 48, fontWeight: 800, color: palette.bright, lineHeight: 1 }}>{s.v}</div>
          <div style={{ fontFamily: cockpitFonts.mono, fontSize: 16, letterSpacing: 3, color: palette.dim, marginTop: 6 }}>
            {s.l.toUpperCase()}
          </div>
        </div>
      ))}
    </div>

    <Repo slug="cockpit" color={palette.text} accent={palette.claude} font={cockpitFonts.mono} />
  </div>
);

const OUTPUTS = [
  ["final.mp4", "vídeo editado em 1080p"],
  ["final-shorts.mp4", "short vertical 9:16"],
  ["capa-1.png", "capas para teste A/B"],
  ["capitulos.txt", "capítulos com timestamp"],
];

export const EditorPanel: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ ...panelBase, background: editorColors.paper, fontFamily: editorFonts.body, ...style }}>
    <Index n="02" label="Edição" color={editorColors.coral} font={editorFonts.mono} />
    <div
      style={{
        fontFamily: editorFonts.display,
        fontWeight: 600,
        fontSize: 56,
        lineHeight: 1.08,
        color: editorColors.ink,
        marginTop: 36,
        letterSpacing: -1,
      }}
    >
      Eu gravo o vídeo.
      <br />O Claude Code
      <br />
      <span style={{ fontStyle: "italic", color: editorColors.coral }}>edita o resto.</span>
    </div>

    <div
      style={{
        marginTop: 32,
        background: editorColors.white,
        borderRadius: 14,
        boxShadow: "0 18px 35px -20px rgba(15,23,42,0.45)",
        padding: "10px 22px",
        fontFamily: editorFonts.mono,
      }}
    >
      {OUTPUTS.map(([file, desc], i) => (
        <div
          key={file}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "11px 0",
            borderTop: i === 0 ? "none" : `1px solid ${editorColors.line}`,
          }}
        >
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              background: editorColors.coral,
              color: editorColors.white,
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✓
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: editorColors.ink }}>{file}</div>
          <div style={{ marginLeft: "auto", fontFamily: editorFonts.body, fontSize: 17, color: editorColors.slate600 }}>
            {desc}
          </div>
        </div>
      ))}
    </div>

    <div style={{ fontFamily: editorFonts.display, fontWeight: 600, fontSize: 36, color: editorColors.ink, marginTop: 22 }}>
      Pronto pra <span style={{ fontStyle: "italic", color: editorColors.coral }}>publicar.</span>
    </div>

    <Repo slug="editor-mchiodi" color={editorColors.slate600} accent={editorColors.coral} font={editorFonts.mono} />
    <div style={{ position: "absolute", left: 0, bottom: 0, width: 180, height: 6, background: editorColors.coral }} />
  </div>
);

const STRIPE = [
  prompterColors.chalk,
  prompterColors.yellow,
  prompterColors.cyan,
  prompterColors.green,
  prompterColors.magenta,
  prompterColors.tally,
];

export const PrompterPanel: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ ...panelBase, background: prompterColors.coal, fontFamily: prompterFonts.read, ...style }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Index n="03" label="Gravação" color={prompterColors.chalkDim} font={prompterFonts.mono} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: prompterFonts.mono, fontSize: 18, color: prompterColors.chalkDim }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: prompterColors.tally }} />
        REC
      </div>
    </div>

    <div style={{ display: "flex", gap: 12, marginTop: 36 }}>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{ width: 34, height: 14, background: prompterColors.chalk, transform: "skewX(-30deg)" }} />
      ))}
    </div>
    <div
      style={{
        fontFamily: prompterFonts.display,
        fontWeight: 900,
        fontSize: 104,
        lineHeight: 0.88,
        color: prompterColors.chalk,
        textTransform: "uppercase",
        marginTop: 22,
      }}
    >
      Prompter
      <br />
      Mchiodi
    </div>
    <div style={{ fontSize: 30, fontWeight: 700, color: prompterColors.chalk, marginTop: 16 }}>
      Você lê. <span style={{ color: prompterColors.tally }}>Ele rola.</span>
    </div>

    <div
      style={{
        marginTop: 22,
        fontSize: 31,
        lineHeight: 1.35,
        color: prompterColors.chalk,
      }}
    >
      <span style={{ color: prompterColors.past }}>Hoje eu vou fazer o </span>
      <span
        style={{
          background: prompterColors.chalk,
          color: prompterColors.coal,
          borderRadius: 6,
          padding: "0 8px",
        }}
      >
        deploy
      </span>{" "}
      num cluster{" "}
      <span
        style={{
          fontFamily: prompterFonts.mono,
          fontSize: 16,
          fontWeight: 600,
          background: prompterColors.tally,
          color: prompterColors.chalk,
          padding: "3px 8px",
          verticalAlign: "middle",
        }}
      >
        [CORTE]
      </span>{" "}
      Kubernetes.
    </div>

    <div
      style={{
        marginTop: 22,
        border: `1px solid ${prompterColors.line}`,
        background: prompterColors.coal2,
        padding: "14px 20px",
        fontFamily: prompterFonts.mono,
      }}
    >
      <div style={{ fontSize: 15, letterSpacing: 3, color: prompterColors.chalkDim }}>MICROFONE OUVIU</div>
      <div style={{ fontSize: 26, color: prompterColors.chalk, marginTop: 6 }}>deploi → deploy</div>
    </div>

    <Repo slug="prompter-mchiodi" color={prompterColors.chalkDim} accent={prompterColors.yellow} font={prompterFonts.mono} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, display: "flex" }}>
      {STRIPE.map((c) => (
        <div key={c} style={{ flex: 1, background: c }} />
      ))}
    </div>
  </div>
);

export const TrioBanner: React.FC = () => (
  <AbsoluteFill style={{ background: "#08090c", padding: "48px 56px 56px", fontFamily: cockpitFonts.body }}>
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 32 }}>
      <div>
        <div style={{ fontFamily: cockpitFonts.mono, fontSize: 20, letterSpacing: 5, color: palette.claude }}>
          OPEN SOURCE · MIT
        </div>
        <div style={{ fontSize: 54, fontWeight: 800, color: palette.bright, letterSpacing: -1.5, marginTop: 10 }}>
          3 ferramentas para quem vive no{" "}
          <span style={{ color: palette.claude }}>Claude Code</span>.
        </div>
      </div>
      <div style={{ textAlign: "right", fontFamily: cockpitFonts.mono }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: palette.bright }}>Matheus Chiodi</div>
        <div style={{ fontSize: 20, color: palette.dim, marginTop: 6 }}>{GITHUB}</div>
      </div>
    </div>
    <div style={{ flex: 1, minHeight: 0, display: "flex", gap: 28 }}>
      <CockpitPanel />
      <EditorPanel />
      <PrompterPanel />
    </div>
  </AbsoluteFill>
);
