import { Composition } from "remotion";
import { RemotionVideoAd } from "./RemotionVideoAd";
import { FPS, TOTAL_FRAMES } from "./repo";

const FORMATS = [
  { id: "RemotionVideoLinkedIn", width: 1080, height: 1350 },
  { id: "RemotionVideoSquare", width: 1080, height: 1080 },
];

export const RemotionVideoAdCompositions: React.FC = () => {
  return (
    <>
      {FORMATS.map((format) => (
        <Composition
          key={format.id}
          {...format}
          component={RemotionVideoAd}
          durationInFrames={TOTAL_FRAMES}
          fps={FPS}
        />
      ))}
    </>
  );
};
