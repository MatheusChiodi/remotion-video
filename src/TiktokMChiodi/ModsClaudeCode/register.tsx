import { Composition } from "remotion";
import { FPS, H, TOTAL_FRAMES, W } from "../components";
import { ModsClaudeCode, Props, calculateMetadata } from "./ModsClaudeCode";
import { PixelSheet } from "../PixelSheet";

const defaultProps: Props = { lines: [], env: {} };

export const TiktokModsClaudeCodeCompositions: React.FC = () => (
  <>
  <Composition
    id="Tiktok-mods-claude-code"
    component={ModsClaudeCode}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={TOTAL_FRAMES}
    defaultProps={defaultProps}
    calculateMetadata={calculateMetadata}
  />
  </>
);
