import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { getFontPairing } from "../design/fonts";
import { ART_PRESETS } from "../design/themes";

/**
 * Custom 16:9 YouTube Thumbnail ("THE $4B CLAW").
 * Features the photorealistic 3D PBR weathered industrial steel salvage claw descending onto K-129.
 * Bottom-right 22% x 20% corner stays clear for YouTube duration badge.
 */
export const AzorianThumbnail: React.FC = () => {
  const art = ART_PRESETS.archivalNoir;
  const fonts = getFontPairing(art.fontMood);

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B10", overflow: "hidden" }}>
      {/* Layer 0: Abyssal Underwater Spotlight Backdrop */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 65% 15%, rgba(46, 88, 118, 0.52) 0%, rgba(12, 22, 31, 0.88) 48%, #05080B 100%)",
        }}
      />

      {/* Layer 1: K-129 Crushed Wreckage Model Anchored Lower-Center */}
      <Img
        src={staticFile("media/project-azorian/k129_model_regraded.png")}
        style={{
          position: "absolute",
          left: 260,
          bottom: -40,
          width: 1520,
          height: 855,
          objectFit: "cover",
          opacity: 0.90,
          filter: "contrast(1.24) brightness(1.08)",
          maskImage: "radial-gradient(ellipse at 52% 60%, black 42%, transparent 84%)",
          WebkitMaskImage: "radial-gradient(ellipse at 52% 60%, black 42%, transparent 84%)",
        }}
      />

      {/* Left-Side Contrast Gradient for Explosive Text Legibility at 168x94 */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(5,8,11,0.96) 0%, rgba(5,8,11,0.82) 38%, rgba(5,8,11,0.12) 72%, rgba(5,8,11,0.45) 100%)",
        }}
      />

      {/* Layer 2: Primary Focal Subject — Photorealistic Weathered Steel Clementine Claw */}
      <Img
        src={staticFile("media/project-azorian/clementine_claw_layer.png")}
        style={{
          position: "absolute",
          right: 45,
          top: -20,
          width: 1180,
          height: 845,
          objectFit: "contain",
          filter: "drop-shadow(0 28px 55px rgba(0,0,0,0.92)) contrast(1.12) brightness(1.08)",
        }}
      />

      {/* Subtle Red Structural Stress Ring at Claw Right Knuckle */}
      <div
        style={{
          position: "absolute",
          right: 175,
          top: 410,
          width: 165,
          height: 165,
          borderRadius: "50%",
          border: "5px solid rgba(184, 59, 43, 0.85)",
          boxShadow: "0 0 36px rgba(184, 59, 43, 0.65)",
        }}
      />

      {/* Layer 3: Secondary Clue — Top-Left Declassified CIA Stamp */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 84,
          padding: "12px 24px",
          backgroundColor: "rgba(198, 134, 66, 0.16)",
          border: `3px solid ${art.alert}`,
          transform: "rotate(-2.5deg)",
          boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
        }}
      >
        <div
          style={{
            fontFamily: fonts.mono,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: "#F2D4A7",
          }}
        >
          DECLASSIFIED // CIA
        </div>
      </div>

      {/* Layer 4: High-Impact 3-Word Title Complement ("THE $4B CLAW") */}
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 235,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 164,
            lineHeight: 0.9,
            fontWeight: 700,
            color: "#EDE7DA",
            letterSpacing: "-0.01em",
            textShadow: "0 10px 34px rgba(0,0,0,0.95)",
          }}
        >
          THE
        </div>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 220,
            lineHeight: 0.86,
            fontWeight: 700,
            color: "#E09A4B",
            letterSpacing: "-0.02em",
            textShadow: "0 12px 38px rgba(0,0,0,0.98)",
          }}
        >
          $4B
        </div>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 196,
            lineHeight: 0.88,
            fontWeight: 700,
            color: "#EDE7DA",
            letterSpacing: "0.01em",
            textShadow: "0 10px 34px rgba(0,0,0,0.95)",
          }}
        >
          CLAW
        </div>
        <div
          style={{
            marginTop: 22,
            height: 8,
            width: 340,
            backgroundColor: art.alert,
          }}
        />
      </div>

      {/* Bottom-right 22% x 20% intentionally empty for YouTube timestamp badge */}
    </AbsoluteFill>
  );
};
