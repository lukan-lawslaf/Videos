import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { AzorianThumbnail } from "./azorian/AzorianThumbnail";
import {
  AzorianCodenames,
  AzorianFoiaHook,
  ClawFracturePlate,
  GlomarTrapPlate,
  MoonPoolCutaway,
  PipeStringDerrick,
  VideoIntroPlate,
} from "./azorian/BespokePlates";
import { ClementineClawCutout, ClementineClawGif } from "./azorian/ClementineClaw";
import { ClementineClaw3DCutout, ClementineClaw3DGif } from "./azorian/ClementineClaw3D";
import { SAMPLE_LONG_PROPS, SAMPLE_SHORT_PROPS } from "./design/sampleProps";
import { VenomVideoIntro } from "./components/VenomBrand";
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
      <Composition
        id="VenomVideoIntro"
        component={VenomVideoIntro}
        durationInFrames={90}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ runNumber: 2, eyebrow: "VENOM // ARCHIVE" }}
      />
      <Composition
        id="ClementineClawGif"
        component={ClementineClawGif}
        durationInFrames={60}
        fps={FPS}
        width={900}
        height={700}
      />
      <Composition
        id="ClementineClawCutout"
        component={ClementineClawCutout}
        durationInFrames={1}
        fps={FPS}
        width={1200}
        height={900}
      />
      <Composition
        id="ClementineClaw3DCutout"
        component={ClementineClaw3DCutout}
        durationInFrames={1}
        fps={FPS}
        width={1400}
        height={1000}
      />
      <Composition
        id="ClementineClaw3DGif"
        component={ClementineClaw3DGif}
        durationInFrames={60}
        fps={FPS}
        width={900}
        height={700}
      />
      <Composition
        id="VideoIntroPlate"
        component={VideoIntroPlate}
        durationInFrames={90}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="AzorianFoiaHook"
        component={AzorianFoiaHook}
        durationInFrames={210}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="AzorianCodenames"
        component={AzorianCodenames}
        durationInFrames={225}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="MoonPoolCutaway"
        component={MoonPoolCutaway}
        durationInFrames={225}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="PipeStringDerrick"
        component={PipeStringDerrick}
        durationInFrames={225}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="ClawFracturePlate"
        component={ClawFracturePlate}
        durationInFrames={225}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="GlomarTrapPlate"
        component={GlomarTrapPlate}
        durationInFrames={225}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="AzorianThumbnail"
        component={AzorianThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
