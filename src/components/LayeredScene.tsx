import React from "react";
import { Video } from "@remotion/media";
import {
  AbsoluteFill,
  AnimatedImage,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getFontPairing } from "../design/fonts";
import { AzorianSceneOverlay } from "../azorian/AzorianSceneOverlay";
import type { ArtDirection, SceneLayerAsset, SceneSpec } from "../types/video";
import { ThreeArtifactScene } from "./ThreeArtifactScene";

interface LayeredSceneProps {
  scene: SceneSpec;
  art: ArtDirection;
  isShort: boolean;
}

function resolveSrc(src: string): string {
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/")) {
    return src;
  }
  return staticFile(src);
}

const LayerImage: React.FC<{
  asset: SceneLayerAsset;
  width: number;
  height: number;
  progress: number;
}> = ({ asset, width, height, progress }) => {
  const depth = asset.depth ?? 0.3;
  const scale = interpolate(progress, [0, 1], [1.0 + Math.abs(depth) * 0.04, 1.07 + Math.abs(depth) * 0.08]);
  const translateX = interpolate(progress, [0, 1], [-18 * depth, 18 * depth]);
  const translateY = interpolate(progress, [0, 1], [10 * depth, -10 * depth]);
  const src = resolveSrc(asset.src);

  if (asset.isAnimatedGif) {
    return (
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 120,
          right: 120,
          bottom: 240,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: asset.opacity ?? 1,
          transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
        }}
      >
        <AnimatedImage
          src={src}
          width={Math.round(width * 0.65)}
          height={Math.round((height - 280) * 0.92)}
          fit={asset.fitMode ?? "contain"}
        />
      </div>
    );
  }

  return (
      <Img
        src={src}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: asset.fitMode ?? "cover",
          opacity: asset.opacity ?? 1,
          transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
        }}
      />
  );
};

export const LayeredScene: React.FC<LayeredSceneProps> = ({ scene, art, isShort }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const fonts = getFontPairing(art.fontMood);

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textSpring = spring({ frame, fps, config: { damping: 20, stiffness: 170 } });
  const mediaScale = interpolate(progress, [0, 1], [1.03, 1.11]);
  const mediaDriftX = interpolate(progress, [0, 1], [-14, 14]);

  return (
    <AbsoluteFill style={{ backgroundColor: art.ground, overflow: "hidden" }}>
      {/* Layer 0: Subtle architectural grid / paper lines (never neon AI glow) */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${art.hairline} 1px, transparent 1px), linear-gradient(90deg, ${art.hairline} 1px, transparent 1px)`,
          backgroundSize: isShort ? "90px 90px" : "120px 120px",
          opacity: 0.35,
        }}
      />

      {/* Layer 1: Primary Visual Mode */}
      {scene.kind === "threeStage" ? (
        <ThreeArtifactScene mode={scene.threeMode ?? "artifactMonolith"} art={art} />
      ) : null}

      {scene.kind === "videoClip" && scene.videoSrc ? (
        <AbsoluteFill>
          <Video
            src={resolveSrc(scene.videoSrc)}
            muted
            loop
            objectFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </AbsoluteFill>
      ) : null}

      {scene.kind === "nanoLayers" && scene.layers && scene.layers.length > 0 ? (
        <AbsoluteFill>
          {scene.layers.map((layer, idx) => (
            <LayerImage
              key={`${layer.src}-${idx}`}
              asset={layer}
              width={width}
              height={height}
              progress={progress}
            />
          ))}
        </AbsoluteFill>
      ) : null}

      {scene.kind === "archivalPlate" && scene.mediaSrc ? (
        <AbsoluteFill
          style={{
            padding: isShort ? "210px 64px 520px 64px" : "96px 120px 160px 120px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              overflow: "hidden",
              border: `1px solid ${art.hairline}`,
              backgroundColor: art.surface,
              boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
            }}
          >
            {scene.mediaIsGif ? (
              <AnimatedImage
                src={resolveSrc(scene.mediaSrc)}
                width={isShort ? width - 128 : width - 240}
                height={isShort ? height - 730 : height - 256}
                fit="cover"
              />
            ) : (
              <Img
                src={resolveSrc(scene.mediaSrc)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: scene.fitMode ?? "cover",
                  objectPosition: scene.objectPosition ?? "center center",
                  transform:
                    scene.fitMode === "contain"
                      ? `scale(${interpolate(progress, [0, 1], [0.96, 1.02])})`
                      : `translateX(${mediaDriftX}px) scale(${mediaScale})`,
                }}
              />
            )}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(to top, ${art.ground}E8 0%, transparent 48%)`,
              }}
            />
          </div>
        </AbsoluteFill>
      ) : null}

      {scene.kind === "kineticData" ? (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: isShort ? "240px 84px 540px 84px" : "92px 140px 330px 140px",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: isShort ? 880 : 1220,
              padding: isShort ? "48px 40px" : "60px 72px",
              backgroundColor: art.surface,
              border: `1px solid ${art.hairline}`,
              borderLeft: `6px solid ${art.accent}`,
              boxShadow: "0 28px 64px rgba(0,0,0,0.48)",
              transform: `translateY(${(1 - textSpring) * 24}px)`,
              opacity: textSpring,
            }}
          >
            {scene.statValue ? (
              <div
                style={{
                  fontFamily: fonts.display,
                  fontSize: isShort ? 124 : 148,
                  lineHeight: 0.95,
                  fontWeight: 700,
                  color: art.accent,
                  letterSpacing: "-0.02em",
                }}
              >
                {scene.statValue}
              </div>
            ) : null}
            {scene.statLabel ? (
              <div
                style={{
                  marginTop: 18,
                  fontFamily: fonts.mono,
                  fontSize: isShort ? 22 : 20,
                  letterSpacing: "0.2em",
                  color: art.mutedInk,
                }}
              >
                {scene.statLabel}
              </div>
            ) : null}
            <div
              style={{
                marginTop: 28,
                height: 4,
                width: `${interpolate(textSpring, [0, 1], [0, 100])}%`,
                backgroundColor: art.alert,
              }}
            />
          </div>
        </AbsoluteFill>
      ) : null}

      {scene.overlayVariant ? <AzorianSceneOverlay variant={scene.overlayVariant} art={art} /> : null}

      {/* Layer 2: Scrim & Editorial Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(circle at center, transparent 42%, rgba(0,0,0,${art.vignetteStrength}) 100%)`,
        }}
      />

      {/* Layer 3: Subtle deterministic grain overlay */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: art.grainOpacity,
          backgroundImage:
            "repeating-radial-gradient(circle at 0 0, rgba(255,255,255,0.12) 0, rgba(0,0,0,0.12) 2px)",
          mixBlendMode: "overlay",
        }}
      />

      {/* Layer 4: Safe-zone-aware Editorial Typography Overlay */}
      {scene.headline || scene.kicker || scene.subline ? (
        <div
          style={{
            position: "absolute",
            left: isShort ? 84 : 112,
            right: isShort ? 84 : 112,
            top: isShort ? 248 : undefined,
            bottom: isShort ? undefined : 178,
            pointerEvents: "none",
            transform: `translateY(${(1 - textSpring) * 18}px)`,
            opacity: textSpring,
          }}
        >
          {scene.kicker ? (
            <div
              style={{
                display: "inline-block",
                padding: "6px 14px",
                marginBottom: 14,
                backgroundColor: art.surface,
                border: `1px solid ${art.hairline}`,
                borderLeft: `3px solid ${art.accent}`,
                fontFamily: fonts.mono,
                fontSize: isShort ? 20 : 16,
                letterSpacing: "0.22em",
                color: art.accent,
              }}
            >
              {scene.kicker}
            </div>
          ) : null}

          {scene.headline ? (
            <div
              style={{
                fontFamily: fonts.display,
                fontSize: isShort ? 64 : 68,
                lineHeight: 1.06,
                fontWeight: 700,
                color: art.ink,
                textShadow: "0 4px 24px rgba(0,0,0,0.65)",
                maxWidth: isShort ? 910 : 1240,
              }}
            >
              {scene.headline}
            </div>
          ) : null}

          {scene.subline ? (
            <div
              style={{
                marginTop: 14,
                fontFamily: fonts.body,
                fontSize: isShort ? 28 : 26,
                lineHeight: 1.32,
                color: art.mutedInk,
                maxWidth: isShort ? 880 : 1080,
                textShadow: "0 2px 12px rgba(0,0,0,0.6)",
              }}
            >
              {scene.subline}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Micro Source Citation Badge */}
      {scene.sourceLabel ? (
        <div
          style={{
            position: "absolute",
            right: isShort ? 84 : 96,
            top: isShort ? 164 : 52,
            fontFamily: fonts.mono,
            fontSize: 13,
            letterSpacing: "0.14em",
            color: art.mutedInk,
            backgroundColor: "rgba(10,12,14,0.68)",
            border: `1px solid ${art.hairline}`,
            padding: "5px 10px",
          }}
        >
          SRC // {scene.sourceLabel}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
