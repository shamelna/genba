import React from "react";
import { Composition } from "remotion";
import { SixteenHabits } from "./SixteenHabits";
import { VO } from "./vo-data";

export const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="SixteenHabits"
    component={SixteenHabits}
    durationInFrames={VO.TOTAL + 110}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
