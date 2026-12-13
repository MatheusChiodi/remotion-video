import { AbsoluteFill, useVideoConfig } from "remotion";
import { CockpitPanel, EditorPanel, PrompterPanel } from "./TrioBanner";

// Painel desenhado em 600 px de largura e ampliado para o formato do vídeo
const BASE_WIDTH = 600;

const PANELS = {
  cockpit: CockpitPanel,
  editor: EditorPanel,
  prompter: PrompterPanel,
};

export type ProjectBannerProps = { project: keyof typeof PANELS };

export const ProjectBanner: React.FC<ProjectBannerProps> = ({ project }) => {
  const { width, height } = useVideoConfig();
  const scale = width / BASE_WIDTH;
  const Panel = PANELS[project];

  return (
    <AbsoluteFill>
      <div style={{ width: BASE_WIDTH, height: height / scale, transform: `scale(${scale})`, transformOrigin: "0 0", display: "flex" }}>
        <Panel style={{ borderRadius: 0, border: "none", padding: "48px 44px 44px" }} />
      </div>
    </AbsoluteFill>
  );
};
