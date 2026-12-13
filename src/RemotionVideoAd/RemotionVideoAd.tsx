import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { AbsoluteFill } from "remotion";
import { Soundtrack } from "../Soundtrack";
import { scenes, timing } from "./repo";
import { Backdrop, Stage } from "./components";
import { Code, Cta, Formats, Hook, Render, Reveal, Score, Voice } from "./scenes";

const ORDER = [
  { name: "1 Gancho", frames: scenes.hook, Scene: Hook },
  { name: "2 Revelação", frames: scenes.reveal, Scene: Reveal },
  { name: "3 Roteiro", frames: scenes.code, Scene: Code },
  { name: "4 Voz", frames: scenes.voice, Scene: Voice },
  { name: "5 Trilha", frames: scenes.score, Scene: Score },
  { name: "6 Formatos", frames: scenes.formats, Scene: Formats },
  { name: "7 Render", frames: scenes.render, Scene: Render },
  { name: "8 CTA", frames: scenes.cta, Scene: Cta },
];

export const RemotionVideoAd: React.FC = () => {
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage>
        <TransitionSeries>
          {ORDER.flatMap(({ name, frames, Scene }, i) => [
            <TransitionSeries.Sequence
              key={name}
              name={name}
              durationInFrames={frames}
              premountFor={30}
            >
              <Scene />
            </TransitionSeries.Sequence>,
            i === ORDER.length - 1 ? null : (
              <TransitionSeries.Transition
                key={`${name}-fade`}
                presentation={fade()}
                timing={linearTiming({ durationInFrames: timing.fadeFrames })}
              />
            ),
          ])}
        </TransitionSeries>
      </Stage>
      <Soundtrack name="remotion-video" />
    </AbsoluteFill>
  );
};
