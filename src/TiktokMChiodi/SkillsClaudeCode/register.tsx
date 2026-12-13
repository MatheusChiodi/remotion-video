import { Composition } from "remotion";
import { FPS, H, TOTAL_FRAMES, W } from "../components";
import { Props, SkillsClaudeCode, calculateMetadata } from "./SkillsClaudeCode";

const defaultProps: Props = { lines: [], env: {} };

export const TiktokSkillsClaudeCodeCompositions: React.FC = () => (
  <Composition
    id="Tiktok-skills-claude-code"
    component={SkillsClaudeCode}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={TOTAL_FRAMES}
    defaultProps={defaultProps}
    calculateMetadata={calculateMetadata}
  />
);
