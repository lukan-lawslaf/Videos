import React from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { AudioTrackLayer } from "../components/AudioTrackLayer";
import { CaptionsOverlay } from "../components/CaptionsOverlay";
import { LayeredScene } from "../components/LayeredScene";
import { VenomClosingSignature, VenomOpeningSignature } from "../components/VenomBrand";
import { resolveArtDirection } from "../design/themes";
import type { VenomVideoProps } from "../types/video";
import { buildTimelinePlan, getPresentation } from "./timelineUtils";

export const VenomShort: React.FC<VenomVideoProps> = (props) => {
  const { fps } = useVideoConfig();
  const art = resolveArtDirection(props.artDirection);
  const plan = buildTimelinePlan(props, fps, 1.6);

  const introStart = Math.round((props.brand?.introOffsetSec ?? 2.2) * fps);
  const introDur = Math.round((props.brand?.introDurationSec ?? 0.9) * fps);
  const lastScene = props.scenes[props.scenes.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: art.ground }}>
      <TransitionSeries>
        {props.scenes.map((scene, idx) => {
          const transFrames = plan.transitionDurations[idx] ?? 0;
          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence name={scene.id} durationInFrames={plan.sceneDurations[idx]}>
                <LayeredScene scene={scene} art={art} isShort />
              </TransitionSeries.Sequence>
              {idx < props.scenes.length - 1 && transFrames > 0 ? (
                <TransitionSeries.Transition
                  presentation={getPresentation(scene.transitionType)}
                  timing={linearTiming({ durationInFrames: transFrames })}
                />
              ) : null}
            </React.Fragment>
          );
        })}

        {/* Loop-bridge closing signature */}
        <TransitionSeries.Sequence name="VenomClosing" durationInFrames={plan.closingFrames}>
          <AbsoluteFill>
            {lastScene ? <LayeredScene scene={lastScene} art={art} isShort /> : null}
            <VenomClosingSignature
              art={art}
              isShort
              subtitle={props.brand?.closingSubtitle}
            />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Brief consistent VENOM opening signature woven cleanly after hook onset */}
      {introDur > 0 ? (
        <Sequence from={introStart} durationInFrames={introDur}>
          <VenomOpeningSignature art={art} isShort />
        </Sequence>
      ) : null}

      {props.showCaptions !== false ? (
        <CaptionsOverlay captions={props.captions} art={art} isShort />
      ) : null}

      <AudioTrackLayer
        audio={props.audio}
        captions={props.captions}
        stingFrame={introStart}
        sfxCues={plan.sfxCues}
      />
    </AbsoluteFill>
  );
};
