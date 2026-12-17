import React from "react";
import { Composition } from "remotion";
import { NoPain } from "./videos/no-pain/NoPain";
import { FPS, TOTAL } from "./videos/no-pain/story";
import { StopTime } from "./videos/stop-time/StopTime";
import { TOTAL as ST_TOTAL } from "./videos/stop-time/story";
import { PirateTest, PT_FPS, PT_H, PT_TOTAL, PT_W } from "./videos/pirate-test/PirateTest";
import { Pirate } from "./videos/pirate/Pirate";
import { Luffy } from "./videos/luffy/Luffy";
import { Reaper } from "./videos/reaper/Reaper";
import { TOTAL as RP_TOTAL } from "./videos/reaper/story";
import { Married } from "./videos/married/Married";
import { TOTAL as MC_TOTAL } from "./videos/married/story";
import { Titan } from "./videos/titan/Titan";
import { TOTAL as AT_TOTAL } from "./videos/titan/story";
import { Pearl } from "./videos/pearl/Pearl";
import { TOTAL as PH_TOTAL } from "./videos/pearl/story";
import { Kaiju } from "./videos/kaiju/Kaiju";
import { Satoshi } from "./videos/satoshi/Satoshi";
import { School } from "./videos/school/School";
import { AiJobs } from "./videos/ai-jobs/AiJobs";
import { Thoughts } from "./videos/thoughts/Thoughts";
import { TOTAL as TH_TOTAL } from "./videos/thoughts/story";
import { Streamer } from "./videos/streamer/Streamer";
import { TOTAL as STR_TOTAL } from "./videos/streamer/story";
import { TOTAL as AI_TOTAL } from "./videos/ai-jobs/story";
import { TOTAL as SC_TOTAL } from "./videos/school/story";
import { Monster } from "./videos/monster/Monster";
import { TOTAL as MO_TOTAL } from "./videos/monster/story";
import { TOTAL as SN_TOTAL } from "./videos/satoshi/story";
import { Clover } from "./videos/clover/Clover";
import { TOTAL as BC_TOTAL } from "./videos/clover/story";
import { TOTAL as KJ_TOTAL } from "./videos/kaiju/story";
import { TOTAL as LF_TOTAL } from "./videos/luffy/story";
import { TOTAL as PR_TOTAL } from "./videos/pirate/story";
import { Ninja } from "./videos/ninja/Ninja";
import { TOTAL as NJ_TOTAL } from "./videos/ninja/story";

export const Root: React.FC = () => (
  <>
    <Composition id="NoPain" component={NoPain} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="StopTime" component={StopTime} durationInFrames={ST_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Ninja" component={Ninja} durationInFrames={NJ_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="PirateTest" component={PirateTest} durationInFrames={PT_TOTAL} fps={PT_FPS} width={PT_W} height={PT_H} />
    <Composition id="Pirate" component={Pirate} durationInFrames={PR_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Luffy" component={Luffy} durationInFrames={LF_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Reaper" component={Reaper} durationInFrames={RP_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Pearl" component={Pearl} durationInFrames={PH_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Clover" component={Clover} durationInFrames={BC_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Monster" component={Monster} durationInFrames={MO_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Satoshi" component={Satoshi} durationInFrames={SN_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="School" component={School} durationInFrames={SC_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="AiJobs" component={AiJobs} durationInFrames={AI_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Thoughts" component={Thoughts} durationInFrames={TH_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Streamer" component={Streamer} durationInFrames={STR_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Kaiju" component={Kaiju} durationInFrames={KJ_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Titan" component={Titan} durationInFrames={AT_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Married" component={Married} durationInFrames={MC_TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);
