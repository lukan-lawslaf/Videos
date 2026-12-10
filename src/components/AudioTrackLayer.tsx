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
    // Duck music slightly ahead of speech onset and release gently after speech
    const speechActive = captions.some((c) => ms >= c.startMs - 160 && ms <= c.endMs + 240);
    return (speechActive ? duckedVol : baseVol) * endFade;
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
