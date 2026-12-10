import type { TransitionPresentation } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import type { SceneSpec, VenomVideoProps } from "../types/video";
import type { ScheduledSfxCue } from "../components/AudioTrackLayer";

export interface TimelinePlan {
  sceneDurations: number[];
  transitionDurations: number[];
  closingFrames: number;
  totalFrames: number;
  sceneStartFrames: number[];
  sfxCues: ScheduledSfxCue[];
}

export function buildTimelinePlan(
  props: VenomVideoProps,
  fps: number,
  defaultClosingSec: number,
  closingTransitionFrames = 0,
): TimelinePlan {
  const scenes: SceneSpec[] = props.scenes.length > 0 ? props.scenes : [];
  const sceneDurations = scenes.map((s) => Math.max(15, Math.round(s.durationInSec * fps)));
  const closingFrames = Math.max(
    15,
    Math.round((props.brand?.closingDurationSec ?? defaultClosingSec) * fps),
  );

  // Transitions live between scenes; optional closing transition overlaps final scene and closing
  const transitionDurations: number[] = scenes.map((s, idx) => {
    if (idx >= scenes.length - 1) {
      return 0;
    }
    if (s.transitionType === "cut") {
      return 0;
    }
    return Math.min(24, Math.max(0, s.transitionFrames ?? 10));
  });

  const sceneStartFrames: number[] = [];
  const sfxCues: ScheduledSfxCue[] = [];
  let cursor = 0;

  scenes.forEach((scene, idx) => {
    sceneStartFrames.push(cursor);
    if (scene.sfxSrc) {
      sfxCues.push({
        id: `sfx-${scene.id}-${idx}`,
        src: scene.sfxSrc,
        fromFrame: cursor,
        volume: scene.sfxVolume ?? 0.45,
      });
    }
    cursor += sceneDurations[idx];
    if (idx < scenes.length - 1) {
      cursor -= transitionDurations[idx];
    }
  });

  const totalFrames = Math.max(fps, cursor + closingFrames - Math.max(0, closingTransitionFrames));

  return {
    sceneDurations,
    transitionDurations,
    closingFrames,
    totalFrames,
    sceneStartFrames,
    sfxCues,
  };
}

export function getPresentation(
  kind: SceneSpec["transitionType"],
): TransitionPresentation<Record<string, unknown>> {
  switch (kind) {
    case "slide":
      return slide({ direction: "from-right" }) as unknown as TransitionPresentation<
        Record<string, unknown>
      >;
    case "wipe":
      return wipe({ direction: "from-left" }) as unknown as TransitionPresentation<
        Record<string, unknown>
      >;
    case "fade":
    default:
      return fade() as unknown as TransitionPresentation<Record<string, unknown>>;
  }
}
