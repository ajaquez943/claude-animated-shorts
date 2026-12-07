import React from "react";
import { Composition } from "remotion";
import { NoPain } from "./videos/no-pain/NoPain";
import { FPS, TOTAL } from "./videos/no-pain/story";

export const Root: React.FC = () => (
  <>
    <Composition id="NoPain" component={NoPain} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);
