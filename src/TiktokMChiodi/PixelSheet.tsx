import { AbsoluteFill, useCurrentFrame } from "remotion";
import { PixelMChiodi, PixelPose } from "./PixelMChiodi";

const POSES: PixelPose[] = ["idle", "wave", "point", "think", "shrug", "shock", "walk", "jump", "type", "celebrate"];

/** Folha de referência do personagem pixel (todas as poses). */
export const PixelSheet: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#2b3a55", display: "flex", flexWrap: "wrap", alignContent: "flex-start", padding: 20, gap: 10 }}>
      {POSES.map((p, i) => (
        <div key={p} style={{ width: 340, textAlign: "center", color: "#fff", fontFamily: "monospace", fontSize: 28 }}>
          <PixelMChiodi pose={p} f={frame / 2 + i * 3} talk={p === "idle" ? 0.7 : 0} px={9} />
          <div>{p}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
