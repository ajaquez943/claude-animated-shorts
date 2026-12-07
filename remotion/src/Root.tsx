import React from "react";
import { Composition } from "remotion";
import { NoPain } from "./videos/no-pain/NoPain";
import { FPS, TOTAL } from "./videos/no-pain/story";
import { StopTime } from "./videos/stop-time/StopTime";
import { TOTAL as ST_TOTAL } from "./videos/stop-time/story";

export const Root: React.FC = () => (
  <>
    <Composition id="NoPain" component={NoPain} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="StopTime" component={StopTime} durationInFrames={ST_TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);
