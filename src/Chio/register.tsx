import { Composition } from "remotion";
import { ChioSheet } from "./ChioSheet";

export const ChioCompositions: React.FC = () => (
  <Composition id="ChioSheet" component={ChioSheet} width={1080} height={1920} fps={60} durationInFrames={240} />
);
