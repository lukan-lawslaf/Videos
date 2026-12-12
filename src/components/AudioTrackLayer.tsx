import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import type { AudioMixSpec, CaptionEntry } from "../types/video";

export interface ScheduledSfxCue {
  id: string;
  src: string;
  fromFrame: number;
  volume?: number;
}

interface AudioTrackLayerProps {
  audio: AudioMixSpec;
  captions: CaptionEntry[];
  stingFrame: number;
  sfxCues: ScheduledSfxCue[];
}

function resolveMediaSrc(src: string): string {
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/")) {
    return src;
  }
  return staticFile(src);
}

function smoothstep01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/**
 * Compute smooth ducking factor in [0..1] (1 = full speech ducking, 0 = base music level)
 * with gradual attack (280ms) and gentle release (460ms) so music never pumps abruptly.
 */
function computeDuckingEnvelope(ms: number, captions: CaptionEntry[]): number {
  const attackMs = 280;
  const releaseMs = 460;
  let maxEnv = 0;

  for (let i = 0; i < captions.length; i += 1) {
    const c = captions[i];
    if (ms >= c.startMs && ms <= c.endMs) {
      return 1;
    }
    if (ms >= c.startMs - attackMs && ms < c.startMs) {
      const env = smoothstep01((ms - (c.startMs - attackMs)) / attackMs);
      if (env > maxEnv) maxEnv = env;
    } else if (ms > c.endMs && ms <= c.endMs + releaseMs) {
      const env = 1 - smoothstep01((ms - c.endMs) / releaseMs);
      if (env > maxEnv) maxEnv = env;
    }
  }
  return maxEnv;
}

export const AudioTrackLayer: React.FC<AudioTrackLayerProps> = ({
  audio,
  captions,
  stingFrame,
  sfxCues,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const baseVol = audio.musicBaseVolume ?? 0.18;
  const duckedVol = audio.musicDuckedVolume ?? 0.065;

  const musicVolumeForFrame = (f: number): number => {
    const fadeOutFrames = Math.min(24, Math.floor(durationInFrames * 0.15));
    const endFade =
      f > durationInFrames - fadeOutFrames
        ? Math.max(0, (durationInFrames - f) / Math.max(1, fadeOutFrames))
        : 1;

    if (!audio.narrationSrc || captions.length === 0) {
      return baseVol * endFade;
    }

    const ms = (f / fps) * 1000;
    const duckAmt = computeDuckingEnvelope(ms, captions);
    const mixed = baseVol + (duckedVol - baseVol) * duckAmt;
    return mixed * endFade;
  };

  return (
    <>
      {audio.narrationSrc ? (
        <Sequence from={Math.max(0, Math.round((audio.narrationOffsetSec ?? 0) * fps))} layout="none">
          <Audio
            src={resolveMediaSrc(audio.narrationSrc)}
            volume={audio.narrationVolume ?? 1.0}
          />
        </Sequence>
      ) : null}

      {audio.closingNarrationSrc ? (
        <Sequence from={Math.max(0, Math.round((audio.closingNarrationOffsetSec ?? 0) * fps))} layout="none">
          <Audio
            src={resolveMediaSrc(audio.closingNarrationSrc)}
            volume={audio.closingNarrationVolume ?? 1.0}
          />
        </Sequence>
      ) : null}

      {audio.musicSrc ? (
        <Audio
          src={resolveMediaSrc(audio.musicSrc)}
          loop
          volume={musicVolumeForFrame}
        />
      ) : null}

      {audio.stingSfxSrc ? (
        <Sequence from={Math.max(0, stingFrame)} durationInFrames={Math.round(fps * 2)} layout="none">
          <Audio src={resolveMediaSrc(audio.stingSfxSrc)} volume={0.55} />
        </Sequence>
      ) : null}

      {sfxCues.map((cue) => (
        <Sequence
          key={cue.id}
          from={Math.max(0, cue.fromFrame)}
          durationInFrames={Math.round(fps * 2.5)}
          layout="none"
        >
          <Audio src={resolveMediaSrc(cue.src)} volume={cue.volume ?? 0.45} />
        </Sequence>
      ))}
    </>
  );
};
