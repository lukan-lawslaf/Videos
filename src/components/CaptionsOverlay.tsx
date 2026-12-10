import React, { useMemo } from "react";
import { createTikTokStyleCaptions } from "@remotion/captions";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { getFontPairing } from "../design/fonts";
import type { ArtDirection, CaptionEntry } from "../types/video";

interface CaptionsOverlayProps {
  captions: CaptionEntry[];
  art: ArtDirection;
  isShort: boolean;
}

export const CaptionsOverlay: React.FC<CaptionsOverlayProps> = ({ captions, art, isShort }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fonts = getFontPairing(art.fontMood);
  const currentTimeMs = (frame / fps) * 1000;

  const pages = useMemo(() => {
    if (!captions || captions.length === 0) {
      return [];
    }
    return createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: isShort ? 900 : 1600,
    }).pages;
  }, [captions, isShort]);

  const activePage = pages.find(
    (page) => currentTimeMs >= page.startMs && currentTimeMs <= page.startMs + page.durationMs,
  );

  if (!activePage) {
    return null;
  }

  const pageRelativeFrame = Math.max(0, Math.round(((currentTimeMs - activePage.startMs) / 1000) * fps));
  const pop = spring({
    frame: pageRelativeFrame,
    fps,
    config: { damping: 20, stiffness: 260 },
  });

  // Safe zone placement: Shorts bottom >= 450px clear; 16:9 clean lower third
  const bottomOffset = isShort ? 465 : 74;

  return (
    <div
      style={{
        position: "absolute",
        left: isShort ? 88 : 180,
        right: isShort ? 88 : 180,
        bottom: bottomOffset,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(10, 12, 15, 0.82)",
          border: `1px solid ${art.hairline}`,
          padding: isShort ? "14px 24px" : "10px 22px",
          maxWidth: "100%",
          textAlign: "center",
          transform: `translateY(${(1 - pop) * 8}px)`,
          boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            fontFamily: fonts.body,
            fontSize: isShort ? 44 : 32,
            lineHeight: 1.24,
            fontWeight: 700,
            letterSpacing: "0.01em",
            whiteSpace: "pre-wrap",
          }}
        >
          {activePage.tokens.map((token, idx) => {
            const isActive = currentTimeMs >= token.fromMs && currentTimeMs <= token.toMs;
            const isPast = currentTimeMs > token.toMs;
            return (
              <span
                key={`${token.fromMs}-${idx}`}
                style={{
                  color: isActive ? art.accent : isPast ? "#F4F1EA" : "rgba(244, 241, 234, 0.72)",
                }}
              >
                {token.text}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
