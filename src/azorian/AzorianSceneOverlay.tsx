import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getFontPairing } from "../design/fonts";
import type { ArtDirection, AzorianOverlayVariant } from "../types/video";

interface AzorianSceneOverlayProps {
  variant: AzorianOverlayVariant;
  art: ArtDirection;
}

/**
 * Topic-driven animated vector overlays for Project Azorian scenes.
 * All graphics live strictly in the upper-middle frame (y=75..675) so bottom headlines & captions never overlap.
 */
export const AzorianSceneOverlay: React.FC<AzorianSceneOverlayProps> = ({ variant, art }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const fonts = getFontPairing(art.fontMood);
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const reveal = spring({ frame, fps, config: { damping: 20, stiffness: 160 } });

  if (variant === "sosusRings") {
    const targetX = 930;
    const targetY = 305;
    return (
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[0, 1, 2, 3].map((ring) => {
          const cycle = ((frame / 45 + ring * 0.25) % 1);
          const r = 24 + cycle * 260;
          const op = (1 - cycle) * 0.72;
          return (
            <circle
              key={ring}
              cx={targetX}
              cy={targetY}
              r={r}
              fill="none"
              stroke={ring % 2 === 0 ? art.alert : art.accent}
              strokeWidth="2.5"
              opacity={op}
            />
          );
        })}
        {/* Triangulation vectors from Hawaii & Aleutian hydrophones */}
        <line x1="1120" y1="455" x2={targetX} y2={targetY} stroke={art.accent} strokeWidth="2" strokeDasharray="8 6" opacity={reveal * 0.8} />
        <line x1="940" y1="145" x2={targetX} y2={targetY} stroke={art.accent} strokeWidth="2" strokeDasharray="8 6" opacity={reveal * 0.8} />
        <line x1="650" y1="220" x2={targetX} y2={targetY} stroke={art.accent} strokeWidth="2" strokeDasharray="8 6" opacity={reveal * 0.8} />
        <circle cx={targetX} cy={targetY} r="9" fill={art.alert} />
        <rect x={targetX + 26} y={targetY - 26} width="350" height="44" fill="rgba(14,16,18,0.86)" stroke={art.accent} strokeWidth="1.5" />
        <text x={targetX + 42} y={targetY + 2} fill={art.ink} fontSize="16" fontFamily={fonts.mono} letterSpacing="2">
          SOSUS LOCK // 1,560 NM NW OAHU
        </text>
      </svg>
    );
  }

  if (variant === "depthGauge") {
    const markerY = interpolate(progress, [0, 1], [115, 585]);
    const currentFt = Math.round(progress * 16500);
    return (
      <div
        style={{
          position: "absolute",
          top: 96,
          right: 132,
          width: 240,
          height: 550,
          backgroundColor: "rgba(12, 15, 18, 0.86)",
          border: `1px solid ${art.hairline}`,
          borderRight: `4px solid ${art.accent}`,
          padding: "20px 22px",
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ fontFamily: fonts.mono, fontSize: 13, letterSpacing: "0.18em", color: art.accent }}>
          ABYSSAL DEPTH
        </div>
        <div style={{ position: "relative", flex: 1, margin: "14px 0" }}>
          <div style={{ position: "absolute", left: 16, top: 0, bottom: 0, width: 2, backgroundColor: art.hairline }} />
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <div
              key={t}
              style={{
                position: "absolute",
                top: `${t * 94}%`,
                left: 16,
                right: 0,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div style={{ width: 14, height: 1, backgroundColor: art.mutedInk }} />
              <span style={{ fontFamily: fonts.mono, fontSize: 12, color: art.mutedInk }}>
                {Math.round(t * 16500).toLocaleString()} FT
              </span>
            </div>
          ))}
          <div
            style={{
              position: "absolute",
              left: 8,
              top: `${((markerY - 115) / 470) * 92}%`,
              width: 18,
              height: 4,
              backgroundColor: art.alert,
            }}
          />
        </div>
        <div style={{ fontFamily: fonts.display, fontSize: 40, fontWeight: 700, color: art.ink }}>
          {currentFt.toLocaleString()} FT
        </div>
      </div>
    );
  }

  if (variant === "missileTubes") {
    const pulse = 0.65 + 0.35 * Math.sin(frame * 0.18);
    return (
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Highlight 3 R-21 Missile Tubes aligned cleanly inside Golf II sail */}
        {[955, 990, 1025].map((tx, idx) => (
          <g key={tx}>
            <rect
              x={tx}
              y="344"
              width="22"
              height="145"
              fill="rgba(184, 59, 43, 0.34)"
              stroke={art.alert}
              strokeWidth="2.5"
              opacity={pulse}
            />
            <line x1={tx + 11} y1="344" x2={tx + 11} y2="215" stroke={art.alert} strokeWidth="2" strokeDasharray="5 4" />
            <circle cx={tx + 11} cy="215" r="4" fill={art.alert} />
            <text x={tx + 2} y="200" fill={art.ink} fontSize="14" fontFamily={fonts.mono}>
              T{idx + 1}
            </text>
          </g>
        ))}
        <rect x="1095" y="162" width="445" height="74" fill="rgba(14,16,18,0.88)" stroke={art.alert} strokeWidth="1.5" />
        <text x="1117" y="193" fill={art.alert} fontSize="15" fontFamily={fonts.mono} letterSpacing="2">
          PROJECT 629A // GOLF II CLASS
        </text>
        <text x="1117" y="219" fill={art.ink} fontSize="17" fontFamily={fonts.mono} letterSpacing="1.5">
          3× R-21 (SS-N-5) NUCLEAR MISSILES
        </text>
      </svg>
    );
  }

  if (variant === "hullSplit") {
    const splitDrop = interpolate(frame, [45, 165], [0, 155], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const splitTilt = interpolate(frame, [45, 165], [0, 16], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div style={{ position: "absolute", top: 96, left: 160, right: 160, height: 480, pointerEvents: "none" }}>
        {/* Left/Aft 2/3 Hull Breaking & Falling (Sail & Missiles included!) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateY(${splitDrop}px) rotate(-${splitTilt}deg)`,
            transformOrigin: "80% 52%",
            clipPath: "inset(0 20% 0 0)",
            opacity: interpolate(splitDrop, [0, 155], [1, 0.45]),
          }}
        >
          <Img
            src={staticFile("media/project-azorian/golf-ii-class-ssb-629a-project.png")}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>

        {/* Forward 38-ft Bow Section Held Level */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: "inset(0 0 0 80%)",
            transform: `translateY(${interpolate(frame, [0, 165], [0, -24])}px)`,
          }}
        >
          <Img
            src={staticFile("media/project-azorian/golf-ii-class-ssb-629a-project.png")}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>

        {/* Fracture Line Marker */}
        <svg viewBox="0 0 1600 480" style={{ position: "absolute", inset: 0 }}>
          <line x1="1280" y1="55" x2="1280" y2="395" stroke={art.alert} strokeWidth="3" strokeDasharray="10 6" />
          <rect x="260" y="34" width="380" height="44" fill="rgba(14,16,18,0.88)" stroke={art.alert} strokeWidth="1.5" />
          <text x="280" y="62" fill={art.alert} fontSize="17" fontFamily={fonts.mono} letterSpacing="2">
            2/3 HULL LOST TO SEABED
          </text>
          <rect x="1150" y="34" width="360" height="44" fill="rgba(14,16,18,0.88)" stroke={art.accent} strokeWidth="1.5" />
          <text x="1170" y="62" fill={art.accent} fontSize="17" fontFamily={fonts.mono} letterSpacing="2">
            38-FT BOW RECOVERED
          </text>
        </svg>
      </div>
    );
  }

  if (variant === "routeMap") {
    const dashOffset = interpolate(progress, [0, 1], [680, 0]);
    return (
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Long Beach, CA (~1420, 390) to K-129 site (~920, 305) on dark Pacific map */}
        <path
          d="M 1425 385 Q 1185 270 925 305"
          fill="none"
          stroke={art.accent}
          strokeWidth="4"
          strokeDasharray="680"
          strokeDashoffset={dashOffset}
        />
        <circle cx="1425" cy="385" r="9" fill={art.accent} />
        <rect x="1445" y="362" width="300" height="44" fill="rgba(14,16,18,0.86)" stroke={art.hairline} />
        <text x="1462" y="390" fill={art.ink} fontSize="15" fontFamily={fonts.mono} letterSpacing="1.8">
          LONG BEACH // JUN 20, 1974
        </text>

        <circle cx="925" cy="305" r={10 + Math.sin(frame * 0.2) * 3} fill={art.alert} opacity={progress > 0.35 ? 1 : 0.3} />
        <rect x="530" y="280" width="365" height="44" fill="rgba(14,16,18,0.86)" stroke={art.alert} />
        <text x="548" y="308" fill={art.ink} fontSize="15" fontFamily={fonts.mono} letterSpacing="1.8">
          K-129 RECOVERY SITE // JUL 4, 1974
        </text>
      </svg>
    );
  }

  if (variant === "radarSweep") {
    const angle = (frame * 5.2) % 360;
    return (
      <div
        style={{
          position: "absolute",
          top: 96,
          right: 120,
          width: 440,
          height: 440,
          borderRadius: "50%",
          backgroundColor: "rgba(10, 16, 18, 0.88)",
          border: `2px solid ${art.accent}`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <svg viewBox="0 0 400 400" width="100%" height="100%">
          {[60, 120, 175].map((r) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="rgba(198,134,66,0.28)" strokeWidth="1.5" />
          ))}
          <line x1="200" y1="15" x2="200" y2="385" stroke="rgba(237,231,218,0.14)" strokeWidth="1" />
          <line x1="15" y1="200" x2="385" y2="200" stroke="rgba(237,231,218,0.14)" strokeWidth="1" />
          {/* Rotating Radar Beam */}
          <g transform={`rotate(${angle} 200 200)`}>
            <path d="M200 200 L200 22 A178 178 0 0 1 285 44 Z" fill="rgba(198,134,66,0.24)" />
            <line x1="200" y1="200" x2="200" y2="22" stroke={art.accent} strokeWidth="2.5" />
          </g>
          {/* Contacts: Chazhma & SB-10 */}
          <circle cx="132" cy="118" r="8" fill={art.alert} />
          <text x="146" y="114" fill={art.ink} fontSize="13" fontFamily={fonts.mono}>
            CHAZHMA (&lt; 1 NM)
          </text>
          <circle cx="268" cy="272" r="8" fill={art.alert} />
          <text x="172" y="294" fill={art.ink} fontSize="13" fontFamily={fonts.mono}>
            TUG SB-10
          </text>
        </svg>
      </div>
    );
  }

  if (variant === "radioWaveform") {
    return (
      <div
        style={{
          position: "absolute",
          top: 98,
          right: 120,
          width: 620,
          backgroundColor: "rgba(14, 16, 19, 0.88)",
          border: `1px solid ${art.hairline}`,
          borderLeft: `4px solid ${art.accent}`,
          padding: "24px 28px",
          pointerEvents: "none",
        }}
      >
        <div style={{ fontFamily: fonts.mono, fontSize: 13, letterSpacing: "0.2em", color: art.accent }}>
          OPEN MARINE RADIO // CH 16 TRANSCRIPT
        </div>
        <div style={{ fontFamily: fonts.display, fontSize: 34, color: art.ink, marginTop: 8 }}>
          &ldquo;CONDUCTING ROUTINE MINING TRIALS&rdquo;
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, height: 54, marginTop: 16 }}>
          {Array.from({ length: 34 }).map((_, i) => {
            const h = 10 + Math.abs(Math.sin(frame * 0.25 + i * 0.65)) * 42;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h,
                  backgroundColor: i % 5 === 0 ? art.alert : art.accent,
                  opacity: 0.85,
                }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === "tensionMeter") {
    const loadPct = Math.min(100, Math.round(interpolate(progress, [0, 1], [38, 100])));
    return (
      <div
        style={{
          position: "absolute",
          top: 102,
          right: 128,
          width: 440,
          backgroundColor: "rgba(14, 16, 19, 0.88)",
          border: `1px solid ${loadPct > 85 ? art.alert : art.hairline}`,
          padding: 28,
          pointerEvents: "none",
        }}
      >
        <div style={{ fontFamily: fonts.mono, fontSize: 14, color: art.mutedInk, letterSpacing: "0.18em" }}>
          WINCH HYDRAULIC TENSION
        </div>
        <div style={{ fontFamily: fonts.display, fontSize: 82, fontWeight: 700, color: loadPct > 85 ? art.alert : art.accent, lineHeight: 1 }}>
          {loadPct}%
        </div>
        <div style={{ marginTop: 14, height: 14, width: "100%", backgroundColor: "#1E242B", border: `1px solid ${art.hairline}` }}>
          <div style={{ height: "100%", width: `${loadPct}%`, backgroundColor: loadPct > 85 ? art.alert : art.accent }} />
        </div>
        <div style={{ marginTop: 12, fontFamily: fonts.mono, fontSize: 13, color: art.ink, letterSpacing: "0.16em" }}>
          AUGUST 8, 1974 // MID-LIFT ASCENDING
        </div>
      </div>
    );
  }

  if (variant === "redactionPulse") {
    const rows = [
      { label: "38-FT BOW SECTION", value: "RECOVERED TO MOON POOL", redacted: false },
      { label: "SIX SOVIET SUBMARINERS", value: "CONFIRMED BY CIA", redacted: false },
      { label: "NUCLEAR TORPEDOES / CODEBOOKS", value: "EXEMPTION (b)(1)(3) CLASSIFIED", redacted: true },
      { label: "INTELLIGENCE YIELD DETAILS", value: "BLACKED OUT IN 2010 RELEASE", redacted: true },
    ];
    return (
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 120,
          right: 120,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20,
          pointerEvents: "none",
        }}
      >
        {rows.map((r) => (
          <div
            key={r.label}
            style={{
              backgroundColor: "rgba(16, 19, 23, 0.92)",
              border: `1px solid ${r.redacted ? art.alert : art.accent}`,
              padding: "20px 26px",
            }}
          >
            <div style={{ fontFamily: fonts.mono, fontSize: 13, letterSpacing: "0.18em", color: art.mutedInk }}>
              {r.label}
            </div>
            <div style={{ position: "relative", marginTop: 10 }}>
              <div style={{ fontFamily: fonts.display, fontSize: 30, color: r.redacted ? art.alert : art.ink }}>
                {r.value}
              </div>
              {r.redacted ? (
                <div
                  style={{
                    position: "absolute",
                    inset: "-2px -4px",
                    backgroundColor: "#050607",
                    opacity: 0.72 + 0.25 * Math.sin(frame * 0.14),
                    border: `1px solid ${art.alert}`,
                  }}
                />
              ) : null}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "filmHandoff1992") {
    const spin = frame * 4;
    return (
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 140,
          right: 140,
          height: 410,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 56px",
          backgroundColor: "rgba(14, 16, 19, 0.86)",
          border: `1px solid ${art.hairline}`,
          pointerEvents: "none",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Img
            src={staticFile("media/project-azorian/flag-of-the-united-states.png")}
            style={{ width: 220, height: 120, objectFit: "cover", border: `1px solid ${art.hairline}` }}
          />
          <div style={{ fontFamily: fonts.mono, fontSize: 15, color: art.accent, marginTop: 12 }}>
            CIA DIR. ROBERT GATES
          </div>
        </div>

        <svg viewBox="0 0 260 260" width="230" height="230">
          <circle cx="130" cy="130" r="106" fill="#181C21" stroke={art.accent} strokeWidth="4" />
          <g transform={`rotate(${spin} 130 130)`}>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <circle
                key={a}
                cx={130 + 62 * Math.cos((a * Math.PI) / 180)}
                cy={130 + 62 * Math.sin((a * Math.PI) / 180)}
                r="22"
                fill="#0B0D10"
                stroke={art.mutedInk}
                strokeWidth="2"
              />
            ))}
          </g>
          <circle cx="130" cy="130" r="20" fill={art.accent} />
        </svg>

        <div style={{ textAlign: "center" }}>
          <Img
            src={staticFile("media/project-azorian/flag-of-the-soviet-union.png")}
            style={{ width: 220, height: 120, objectFit: "cover", border: `1px solid ${art.hairline}` }}
          />
          <div style={{ fontFamily: fonts.mono, fontSize: 15, color: art.mutedInk, marginTop: 12 }}>
            1974 BURIAL FILM // 1992 HANDOFF
          </div>
        </div>
      </div>
    );
  }

  if (variant === "bargeSubmerge") {
    const submergeY = interpolate(progress, [0, 1], [15, 118]);
    return (
      <div
        style={{
          position: "absolute",
          top: 96,
          right: 120,
          width: 560,
          height: 360,
          backgroundColor: "rgba(12, 16, 21, 0.88)",
          border: `1px solid ${art.hairline}`,
          padding: 24,
          pointerEvents: "none",
        }}
      >
        <div style={{ fontFamily: fonts.mono, fontSize: 14, color: art.accent, letterSpacing: "0.18em" }}>
          HMB-1 SUBMERSIBLE BARGE (324 FT)
        </div>
        <svg viewBox="0 0 520 260" width="100%" height="90%" fill="none">
          <line x1="20" y1="88" x2="500" y2="88" stroke="rgba(198,134,66,0.45)" strokeWidth="2" strokeDasharray="8 6" />
          {/* Glomar Explorer hull outline at waterline */}
          <rect x="85" y="42" width="350" height="58" fill="#1E242B" stroke="#9AA5B1" strokeWidth="2" />
          {/* HMB-1 sinking underneath */}
          <g transform={`translate(150, ${submergeY})`}>
            <rect x="0" y="0" width="220" height="56" rx="8" fill="#2A313A" stroke={art.accent} strokeWidth="2.5" />
            <text x="110" y="34" textAnchor="middle" fill={art.ink} fontSize="15" fontFamily={fonts.mono}>
              HMB-1 // COVERED DOCK
            </text>
          </g>
        </svg>
      </div>
    );
  }

  // memorialPlate
  return (
    <div
      style={{
        position: "absolute",
        top: 108,
        left: 160,
        right: 160,
        height: 410,
        backgroundColor: "rgba(12, 14, 17, 0.88)",
        border: `1px solid ${art.hairline}`,
        borderTop: `3px solid ${art.accent}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "36px 64px",
        pointerEvents: "none",
        opacity: reveal,
      }}
    >
      <div>
        <div style={{ fontFamily: fonts.mono, fontSize: 15, letterSpacing: "0.22em", color: art.accent }}>
          SEPTEMBER 4, 1974 // NORTH PACIFIC
        </div>
        <div style={{ fontFamily: fonts.display, fontSize: 58, color: art.ink, marginTop: 12 }}>
          SIX SOVIET SUBMARINERS
        </div>
        <div style={{ fontFamily: fonts.body, fontSize: 22, color: art.mutedInk, marginTop: 10, maxWidth: 720 }}>
          Buried at sea aboard Hughes Glomar Explorer with full military honors &amp; Soviet naval colors.
        </div>
      </div>
      <Img
        src={staticFile("media/project-azorian/flag-of-the-soviet-union.png")}
        style={{ width: 280, height: 148, objectFit: "cover", border: `1px solid ${art.hairline}`, opacity: 0.85 }}
      />
    </div>
  );
};
