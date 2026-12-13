import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Chio } from "./Chio";
import { SPRITES } from "./sprites";

/** Folha de conferência: todos os sprites do Chio numa grade (Composition "ChioSheet"). */
export const ChioSheet: React.FC = () => {
  const f = useCurrentFrame() / 2;
  const names = Object.keys(SPRITES);
  const cols = 9;
  const cell = 1080 / cols;
  return (
    <AbsoluteFill style={{ background: "#0f2d57" }}>
      {names.map((n, i) => (
        <div key={n}>
          <Chio x={(i % cols) * cell + cell / 2} y={Math.floor(i / cols) * 200 + 180} pose={n as never} f={f} px={4} shadow={false} />
          <div style={{ position: "absolute", left: (i % cols) * cell, top: Math.floor(i / cols) * 200 + 182, width: cell, textAlign: "center", color: "#fff", font: "600 15px sans-serif" }}>
            {n}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
