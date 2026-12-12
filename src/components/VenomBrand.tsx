import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getFontPairing } from "../design/fonts";
import { ART_PRESETS } from "../design/themes";
import type { ArtDirection } from "../types/video";

interface SignatureProps {
  art: ArtDirection;
  isShort: boolean;
  subtitle?: string;
  closingStyle?: "default" | "teamVenom";
  closingBackdropSrc?: string;
}

export type VideoIntroPlateProps = {
  runNumber: number;
  artDirection?: ArtDirection;
  backdropSrc?: string;
  eyebrow?: string;
};

function resolveMediaSrc(src: string): string {
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/")) {
    return src;
  }
  return staticFile(src);
}

/**
 * Shared geometric VENOM emblem mark — sharp, tactile, zero neon slop.
 */
const VenomMonogram: React.FC<{ color: string; accent: string; size: number }> = ({
  color,
  accent,
  size,
}) => {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <polygon points="10,12 22,12 32,42 42,12 54,12 36,54 28,54" fill={color} />
      <polygon points="28,54 32,42 36,54" fill={accent} />
      <line x1="6" y1="6" x2="58" y2="6" stroke={accent} strokeWidth="2" />
    </svg>
  );
};

/**
 * Reusable topic-agnostic 3s "VIDEO #N" intro bumper driven by memory/history.json runNumber.
 */
export const VenomVideoIntro: React.FC<VideoIntroPlateProps> = ({
  runNumber,
  artDirection,
  backdropSrc,
  eyebrow = "VENOM // ARCHIVE",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const art = artDirection ?? ART_PRESETS.archivalNoir;
  const fonts = getFontPairing(art.fontMood);
  const zoom = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titlePop = spring({ frame, fps, config: { damping: 18, stiffness: 150 } });
  const glowPulse = 0.86 + 0.14 * Math.sin(frame * 0.18);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080A", overflow: "hidden" }}>
      {backdropSrc ? (
        <Img
          src={resolveMediaSrc(backdropSrc)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.44,
            filter: "contrast(1.32) brightness(0.62) sepia(0.28)",
            transform: `scale(${zoom})`,
          }}
        />
      ) : null}

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 68%, rgba(196, 98, 36, 0.38) 0%, rgba(122, 34, 22, 0.24) 38%, rgba(7, 8, 10, 0.94) 84%)",
        }}
      />

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(90deg, rgba(212,118,48,0.12) 0%, transparent 14%, transparent 86%, rgba(212,118,48,0.12) 100%)",
        }}
      />

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[
          [260, 860, 4],
          [420, 920, 3],
          [590, 790, 5],
          [780, 940, 3.5],
          [1080, 880, 4.5],
          [1280, 820, 3],
          [1490, 930, 5],
          [1680, 850, 3.5],
          [340, 680, 3],
          [1560, 660, 4],
        ].map(([mx, my, mr], idx) => {
          const yPos = my - frame * (1.8 + (idx % 3) * 0.7);
          return (
            <circle
              key={idx}
              cx={mx + Math.sin(frame * 0.08 + idx) * 14}
              cy={yPos}
              r={mr}
              fill={idx % 2 === 0 ? "#F2A852" : "#E86A38"}
              opacity={0.45}
            />
          );
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${0.92 + titlePop * 0.08})`,
          opacity: titlePop,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 18,
            padding: "6px 18px",
            backgroundColor: "rgba(14, 16, 18, 0.72)",
            border: `1px solid ${art.accent}`,
          }}
        >
          <span
            style={{
              fontFamily: fonts.mono,
              fontSize: 18,
              letterSpacing: "0.34em",
              color: "#E8B06B",
              fontWeight: 600,
            }}
          >
            {eyebrow}
          </span>
        </div>

        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 184,
            lineHeight: 0.94,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "#FAF7F0",
            textShadow: `0 0 ${30 * glowPulse}px rgba(255, 240, 210, 0.72), 0 0 80px rgba(214, 126, 48, 0.52), 0 12px 40px rgba(0,0,0,0.95)`,
          }}
        >
          {`VIDEO #${Math.max(1, runNumber)}`}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Consistent brief opening signature woven cleanly right after the opening hook.
 */
export const VenomOpeningSignature: React.FC<SignatureProps> = ({ art, isShort }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const fonts = getFontPairing(art.fontMood);

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 180 } });
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - 8), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const opacity = enter * exit;
  const lineWidth = interpolate(enter, [0, 1], [0, isShort ? 260 : 340]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: isShort ? "center" : "flex-end",
        justifyContent: "flex-start",
        paddingTop: isShort ? 148 : 34,
        paddingRight: isShort ? 0 : 96,
        opacity,
        zIndex: 45,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: isShort ? "8px 18px" : "9px 18px",
          backgroundColor: art.surface,
          border: `1px solid ${art.hairline}`,
          boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
          transform: `translateY(${(1 - enter) * 10}px)`,
        }}
      >
        <VenomMonogram color={art.ink} accent={art.accent} size={isShort ? 26 : 30} />
        <div
          style={{
            fontFamily: fonts.mono,
            fontSize: isShort ? 18 : 20,
            letterSpacing: "0.32em",
            fontWeight: 600,
            color: art.ink,
          }}
        >
          VENOM
        </div>
      </div>
      <div
        style={{
          marginTop: 6,
          height: 2,
          width: lineWidth,
          backgroundColor: art.accent,
        }}
      />
    </div>
  );
};

/**
 * Consistent VENOM closing sign-off:
 * - 9:16 Shorts: compact safe-zone-compliant mark + loop-bridge prompt
 * - 16:9 Long-Form: default end-card layout or prop-driven "teamVenom" monochrome end-screen
 */
export const VenomClosingSignature: React.FC<SignatureProps> = ({
  art,
  isShort,
  subtitle,
  closingStyle = "teamVenom",
  closingBackdropSrc,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fonts = getFontPairing(art.fontMood);
  const reveal = spring({ frame, fps, config: { damping: 20, stiffness: 120 } });

  if (isShort) {
    return (
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: reveal,
          transform: `translateY(${(1 - reveal) * -12}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 18px",
            backgroundColor: art.surface,
            border: `1px solid ${art.hairline}`,
          }}
        >
          <VenomMonogram color={art.ink} accent={art.accent} size={26} />
          <span
            style={{
              fontFamily: fonts.mono,
              fontSize: 18,
              letterSpacing: "0.28em",
              color: art.ink,
            }}
          >
            VENOM
          </span>
        </div>
        {subtitle ? (
          <div
            style={{
              marginTop: 12,
              fontFamily: fonts.mono,
              fontSize: 16,
              letterSpacing: "0.14em",
              color: art.accent,
              textAlign: "center",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    );
  }

  if (closingStyle === "teamVenom") {
    const scale = interpolate(frame, [0, 270], [1.02, 1.07], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const textPop = spring({
      frame: Math.max(0, frame - 6),
      fps,
      config: { damping: 20, stiffness: 140 },
    });
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#C8C5BE",
          overflow: "hidden",
          opacity: reveal,
        }}
      >
        {closingBackdropSrc ? (
          <Img
            src={resolveMediaSrc(closingBackdropSrc)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "grayscale(100%) contrast(1.42) brightness(1.38)",
              opacity: 0.56,
              transform: `scale(${scale})`,
            }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at center, rgba(238,236,230,0.72) 0%, rgba(196,193,186,0.52) 55%, rgba(120,118,114,0.68) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.24,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 1px, transparent 1px, transparent 5px, rgba(20,20,20,0.18) 5px, rgba(20,20,20,0.18) 6px)",
            backgroundPositionY: (frame * 3) % 18,
          }}
        />

        {/* Centered PRODUCED BY TEAM VENOM lockup (leaves card pockets clear for YouTube End-Screen) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 60,
            transform: `translateY(${(1 - textPop) * 16}px)`,
            opacity: textPop,
          }}
        >
          <div
            style={{
              fontFamily: fonts.mono,
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: "0.42em",
              color: "#1B1D20",
              textShadow: "0 2px 18px rgba(255,255,255,0.92)",
            }}
          >
            PRODUCED BY
          </div>
          <div
            style={{
              marginTop: 14,
              display: "flex",
              alignItems: "center",
              gap: 20,
            }}
          >
            <VenomMonogram color="#101214" accent="#A35D1B" size={58} />
            <div
              style={{
                fontFamily: fonts.display,
                fontSize: 94,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#101214",
                textShadow: "0 4px 28px rgba(255,255,255,0.95)",
              }}
            >
              TEAM VENOM
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: art.ground,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "78px 96px",
        opacity: reveal,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <VenomMonogram color={art.ink} accent={art.accent} size={46} />
          <div>
            <div
              style={{
                fontFamily: fonts.mono,
                fontSize: 28,
                letterSpacing: "0.34em",
                fontWeight: 600,
                color: art.ink,
              }}
            >
              VENOM
            </div>
            <div
              style={{
                fontFamily: fonts.mono,
                fontSize: 14,
                letterSpacing: "0.18em",
                color: art.mutedInk,
                marginTop: 4,
              }}
            >
              DOCUMENTARY &amp; DEEP DISPATCHES
            </div>
          </div>
        </div>
        <div
          style={{
            height: 2,
            width: interpolate(reveal, [0, 1], [0, 420]),
            backgroundColor: art.accent,
          }}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr",
          gap: 56,
          alignItems: "center",
          marginTop: 24,
        }}
      >
        <div
          style={{
            height: 360,
            border: `1px solid ${art.hairline}`,
            backgroundColor: art.surface,
            padding: 36,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: fonts.mono,
              fontSize: 16,
              letterSpacing: "0.2em",
              color: art.accent,
            }}
          >
            {subtitle || "NEXT INVESTIGATION"}
          </span>
          <div
            style={{
              fontFamily: fonts.body,
              fontSize: 22,
              color: art.mutedInk,
            }}
          >
            End-screen video slot reserved for YouTube Studio card
          </div>
        </div>

        <div
          style={{
            height: 360,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: `1px dashed ${art.hairline}`,
          }}
        >
          <div
            style={{
              width: 170,
              height: 170,
              borderRadius: "50%",
              border: `2px solid ${art.accent}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <VenomMonogram color={art.ink} accent={art.accent} size={58} />
          </div>
          <span
            style={{
              marginTop: 20,
              fontFamily: fonts.mono,
              fontSize: 16,
              letterSpacing: "0.22em",
              color: art.ink,
            }}
          >
            SUBSCRIBE
          </span>
        </div>
      </div>

      <div
        style={{
          borderTop: `1px solid ${art.hairline}`,
          paddingTop: 20,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: fonts.mono,
          fontSize: 14,
          letterSpacing: "0.15em",
          color: art.mutedInk,
        }}
      >
        <span>SOURCES CITED IN DESCRIPTION</span>
        <span>VENOM // ARCHIVE</span>
      </div>
    </div>
  );
};
