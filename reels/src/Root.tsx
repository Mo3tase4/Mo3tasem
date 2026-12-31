import { Composition } from "remotion";
import { KIT_FPS, ReelCover, ReelKit, reelCoverDefaults, reelKitDefaults, reelKitMetadata } from "./ReelKit";
import { GEN } from "./gen/registry";
import { Morevita, TOTAL as MOREVITA_TOTAL } from "./aleef/Morevita";
import { Feed, TOTAL as FEED_TOTAL } from "./aleef/Feed";
import { Supplements, TOTAL as SUPP_TOTAL } from "./aleef/Supplements";
import { Emergency, TOTAL as EMERGENCY_TOTAL } from "./aleef/Emergency";

// Created by kit.py new. The kit (src/ReelKit.tsx, src/kit/) is updated by kit.py update; this file is yours.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* The template for any brand: the data comes as props (visual_plan.py export --props):
          npx remotion render ReelKit out/<name>.mp4 --props=edit/<id>/reelkit-props.json */}
      <Composition
        id="ReelKit"
        component={ReelKit}
        durationInFrames={90}
        fps={KIT_FPS}
        width={1080}
        height={1920}
        defaultProps={reelKitDefaults}
        calculateMetadata={reelKitMetadata}
      />
      {/* The cover (a still): a video frame + the hook, same props as ReelKit:
          npx remotion still ReelCover edit/<id>/cover.png --props=edit/<id>/reelkit-props.json */}
      <Composition id="ReelCover" component={ReelCover} durationInFrames={1} fps={KIT_FPS} width={1080} height={1920}
        defaultProps={reelCoverDefaults} />
      {/* مركز أليف: ريل الطوارئ (RTL) */}
      <Composition id="AleefEmergency" component={Emergency} durationInFrames={EMERGENCY_TOTAL} fps={30} width={1080} height={1920} />
      {/* مركز أليف: عرض ملاصة MOREVITA (لقطات حقيقية) */}
      <Composition id="AleefMorevita" component={Morevita} durationInFrames={MOREVITA_TOTAL} fps={30} width={1080} height={1920} />
      {/* مركز أليف: إعلان المكملات العلفية 40 ثانية 4K */}
      <Composition id="AleefFeed" component={Feed} durationInFrames={FEED_TOTAL} fps={25} width={3840} height={2160} />
      {/* مركز أليف: ريل ACTIVE GROW و LACTO بصوت د. معتصم */}
      <Composition id="AleefSupplements" component={Supplements} durationInFrames={SUPP_TOTAL} fps={30} width={1080} height={1920} />
      {/* Code scenes for B-roll (codescene.py scaffold / render) */}
      {GEN.map((g) => (
        <Composition key={g.id} id={g.id} component={g.component} durationInFrames={g.durationInFrames} fps={30} width={1080} height={1920} />
      ))}
    </>
  );
};
