import { Composition } from "remotion";
import { ShotDef, ShotTimeline, TimelineProps, makeMetadata } from "../ShotTimeline";
import { FPS, H, TOTAL_FRAMES, W } from "../components";
import { S1, S10, S11, S12, S13, S14, S15, S16, S2, S3, S4, S5, S6, S7, S8, S9 } from "./shots";

const NAME = "quem-e-o-chio";

const SHOTS: ShotDef[] = [
  { line: "01-hook", at: "", Shot: S1, cut: "hard", sfx: [{ at: "moletom", file: "hit" }] },
  { line: "01-hook", at: "prazer", Shot: S2, cut: "hard", sfx: [{ at: "eu", file: "hit" }] },
  { line: "02-loop", at: "", Shot: S3, cut: "hard", sfx: [{ at: "especialistas", file: "ding" }] },
  { line: "02-loop", at: "tem", Shot: S4, cut: "hard" },
  { line: "03-city", at: "", Shot: S5, cut: "wipe", sfx: [{ at: "eu", file: "ding" }] },
  { line: "04-engine", at: "", Shot: S6, cut: "hard", sfx: [{ at: "claude", file: "hit" }, { at: "login", file: "ding" }, { at: "permissoes", file: "ding" }] },
  { line: "05-guild", at: "", Shot: S7, cut: "hard", sfx: [{ at: "monto", file: "hit", volume: 0.3 }] },
  { line: "06-party", at: "", Shot: S8, cut: "hard", sfx: [{ at: "bugi", file: "ding" }, { at: "pena", file: "ding" }, { at: "tatu", file: "ding" }] },
  { line: "06-party", at: "cada", Shot: S9, cut: "hard" },
  { line: "07-voice", at: "", Shot: S10, cut: "hard", sfx: [{ at: "respondo", file: "ding" }] },
  { line: "08-gate", at: "", Shot: S11, cut: "wipe", sfx: [{ at: "apagar", file: "hit", volume: 0.3 }, { at: "deploy", file: "hit", volume: 0.3 }] },
  { line: "09-ask", at: "", Shot: S12, cut: "hard", sfx: [{ at: "paro", file: "hit", volume: 0.35 }] },
  { line: "10-meta", at: "", Shot: S13, cut: "hard", sfx: [{ at: "video", file: "hit", volume: 0.3 }] },
  { line: "10-meta", at: "seis", Shot: S14, cut: "hard", sfx: [{ at: "vez", file: "ding" }] },
  { line: "11-cta", at: "", Shot: S15, cut: "hard" },
  { line: "11-cta", at: "comenta", Shot: S16, cut: "hard", sfx: [{ at: "bora", file: "hit" }] },
];

const QuemEOChio: React.FC<TimelineProps> = (props) => <ShotTimeline {...props} name={NAME} shots={SHOTS} />;

export const TiktokQuemEOChioCompositions: React.FC = () => (
  <Composition
    id={`Tiktok-${NAME}`}
    component={QuemEOChio}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={TOTAL_FRAMES}
    defaultProps={{ lines: [], env: {}, times: {} }}
    calculateMetadata={makeMetadata(NAME)}
  />
);
