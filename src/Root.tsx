import { MyComposition } from "./Composition";
import { EditorMchiodiAdCompositions } from "./EditorMchiodiAd/register";
import { FitForgeAdCompositions } from "./FitForgeAd/register";
import { PrompterAdCompositions } from "./PrompterAd/register";
import { CockpitAdCompositions } from "./CockpitAd/register";
import { VoxelStoryCompositions } from "./voxel-story/compositions";
import { VoiceoverCompositions } from "./Voiceover/register";
import { FlintpadAdCompositions } from "./FlintpadAd/register";
import { TrioBannerCompositions } from "./TrioBanner/register";
import { RemotionVideoAdCompositions } from "./RemotionVideoAd/register";
import { TiktokModsClaudeCodeCompositions } from "./TiktokMChiodi/ModsClaudeCode/register";
import { ChioCompositions } from "./Chio/register";
import { TiktokSkillsClaudeCodeCompositions } from "./TiktokMChiodi/SkillsClaudeCode/register";
import { TiktokQuemEOChioCompositions } from "./TiktokMChiodi/QuemEOChio/register";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <FitForgeAdCompositions />
      <VoxelStoryCompositions />
      <EditorMchiodiAdCompositions />
      <CockpitAdCompositions />
      <PrompterAdCompositions />
      <VoiceoverCompositions />
      <FlintpadAdCompositions />
      <TrioBannerCompositions />
      <RemotionVideoAdCompositions />
      <TiktokModsClaudeCodeCompositions />
      <ChioCompositions />
      <TiktokSkillsClaudeCodeCompositions />
      <TiktokQuemEOChioCompositions />
    </>
  );
};
