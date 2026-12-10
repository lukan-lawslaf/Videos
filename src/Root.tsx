import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { SAMPLE_LONG_PROPS, SAMPLE_SHORT_PROPS } from "./design/sampleProps";
import { VenomLongForm } from "./compositions/VenomLongForm";
import { VenomShort } from "./compositions/VenomShort";
import { buildTimelinePlan } from "./compositions/timelineUtils";
import type { VenomVideoProps } from "./types/video";

const FPS = 30;

const calculateShortMetadata: CalculateMetadataFunction<VenomVideoProps> = ({ props }) => {
  const plan = buildTimelinePlan(props, FPS, 1.6);
  return {
    durationInFrames: plan.totalFrames,
    defaultOutName: `${props.slug || "venom-short"}`,
  };
};

const calculateLongMetadata: CalculateMetadataFunction<VenomVideoProps> = ({ props }) => {
  const plan = buildTimelinePlan(props, FPS, 6.0, 12);
  return {
    durationInFrames: plan.totalFrames,
    defaultOutName: `${props.slug || "venom-video"}`,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VenomShort"
        component={VenomShort}
        durationInFrames={300}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={SAMPLE_SHORT_PROPS}
        calculateMetadata={calculateShortMetadata}
      />
      <Composition
        id="VenomLongForm"
        component={VenomLongForm}
        durationInFrames={420}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={SAMPLE_LONG_PROPS}
        calculateMetadata={calculateLongMetadata}
      />
    </>
  );
};
