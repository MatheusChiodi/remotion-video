import { Still } from "remotion";
import { ProjectBanner, type ProjectBannerProps } from "./ProjectBanner";
import { TrioBanner } from "./TrioBanner";

const PROJECTS: { id: string; project: ProjectBannerProps["project"] }[] = [
  { id: "CockpitBanner", project: "cockpit" },
  { id: "EditorMchiodiBanner", project: "editor" },
  { id: "PrompterMchiodiBanner", project: "prompter" },
];

export const TrioBannerCompositions: React.FC = () => (
  <>
    <Still id="TrioBanner" component={TrioBanner} width={1920} height={1080} />
    {PROJECTS.map(({ id, project }) => (
      <Still key={id} id={id} component={ProjectBanner} defaultProps={{ project }} width={1080} height={1350} />
    ))}
  </>
);
