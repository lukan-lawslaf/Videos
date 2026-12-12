import React from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioTrackLayer } from "../components/AudioTrackLayer";
import { CaptionsOverlay } from "../components/CaptionsOverlay";
import { LayeredScene } from "../components/LayeredScene";
import { VenomClosingSignature, VenomOpeningSignature } from "../components/VenomBrand";
import { getFontPairing } from "../design/fonts";
import { resolveArtDirection } from "../design/themes";
import type { VenomVideoProps } from "../types/video";
import { buildTimelinePlan, getPresentation } from "./timelineUtils";

export const VenomLongForm: React.FC<VenomVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const art = resolveArtDirection(props.artDirection);
  const fonts = getFontPairing(art.fontMood);
  const plan = buildTimelinePlan(props, fps, 6.0, 12);

  const introStart = Math.round((props.brand?.introOffsetSec ?? 2.5) * fps);
  const introDur = Math.round((props.brand?.introDurationSec ?? 1.0) * fps);

  // Determine active chapter label for subtle documentary top progress rail
  let activeChapter: string | undefined;
  props.scenes.forEach((scene, idx) => {
    if (frame >= plan.sceneStartFrames[idx] && scene.chapterTitle) {
      activeChapter = scene.chapterTitle;
    }
  });
  const bodyFrames = Math.max(1, durationInFrames - plan.closingFrames);
  const progressPct = Math.min(100, Math.max(0, (frame / bodyFrames) * 100));
  const inClosing = frame >= bodyFrames;
  const inIntro = frame < Math.round((props.brand?.introSkipRailSec ?? 0) * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: art.ground }}>
      <TransitionSeries>
        {props.scenes.map((scene, idx) => {
          const transFrames = plan.transitionDurations[idx] ?? 0;
          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence name={scene.id} durationInFrames={plan.sceneDurations[idx]}>
                <LayeredScene scene={scene} art={art} isShort={false} />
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

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />

        <TransitionSeries.Sequence name="VenomClosing" durationInFrames={plan.closingFrames}>
          <VenomClosingSignature
            art={art}
            isShort={false}
            subtitle={props.brand?.closingSubtitle}
            closingStyle={props.brand?.closingStyle}
            closingBackdropSrc={props.brand?.closingBackdropSrc}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Top documentary chapter & progress hairline */}
      {!inClosing && !inIntro ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            pointerEvents: "none",
            zIndex: 35,
          }}
        >
          <div style={{ height: 3, width: "100%", backgroundColor: art.hairline }}>
            <div style={{ height: 3, width: `${progressPct}%`, backgroundColor: art.accent }} />
          </div>
          {activeChapter ? (
            <div
              style={{
                marginTop: 22,
                marginLeft: 96,
                fontFamily: fonts.mono,
                fontSize: 14,
                letterSpacing: "0.2em",
                color: art.mutedInk,
              }}
            >
              {activeChapter}
            </div>
          ) : null}
        </div>
      ) : null}

      {introDur > 0 ? (
        <Sequence from={introStart} durationInFrames={introDur}>
          <VenomOpeningSignature art={art} isShort={false} />
        </Sequence>
      ) : null}

      {props.showCaptions !== false ? (
        <CaptionsOverlay captions={props.captions} art={art} isShort={false} />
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
