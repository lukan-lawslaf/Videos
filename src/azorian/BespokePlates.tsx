import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getFontPairing } from "../design/fonts";
import { ART_PRESETS } from "../design/themes";
import { ClementineClawSvg } from "./ClementineClaw";

const art = ART_PRESETS.archivalNoir;
const fonts = getFontPairing(art.fontMood);

/**
 * 3-Second Cinematic Intro Bumper ("VIDEO #1") inspired by dramatic documentary openings:
 * Rich dark slate & warm ember archival backdrop with subtle edge prism shimmer & glowing centered title.
 */
export const VideoIntroPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titlePop = spring({ frame, fps, config: { damping: 18, stiffness: 150 } });
  const glowPulse = 0.85 + 0.15 * Math.sin(frame * 0.18);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080A", overflow: "hidden" }}>
      {/* Moody Cold War naval backdrop */}
      <Img
        src={staticFile("media/project-azorian/azorian_diagram_graded.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.42,
          filter: "contrast(1.35) brightness(0.62) sepia(0.35)",
          transform: `scale(${zoom})`,
        }}
      />
      {/* Warm ember-amber & crimson atmospheric haze (zero generic purple/cyan neon) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 68%, rgba(196, 98, 36, 0.42) 0%, rgba(122, 34, 22, 0.28) 38%, rgba(7, 8, 10, 0.94) 84%)",
        }}
      />
      {/* Subtle vertical edge chromatic/prism light streaks */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(90deg, rgba(212,118,48,0.14) 0%, transparent 14%, transparent 86%, rgba(212,118,48,0.14) 100%)",
        }}
      />

      {/* Rising subtle warm ember dust motes */}
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[
          [260, 860, 4], [420, 920, 3], [590, 790, 5], [780, 940, 3.5], [1080, 880, 4.5],
          [1280, 820, 3], [1490, 930, 5], [1680, 850, 3.5], [340, 680, 3], [1560, 660, 4],
        ].map(([mx, my, mr], idx) => {
          const yPos = my - frame * (1.8 + (idx % 3) * 0.7);
          return (
            <circle
              key={idx}
              cx={mx + Math.sin(frame * 0.08 + idx) * 14}
              cy={yPos}
              r={mr}
              fill={idx % 2 === 0 ? "#F2A852" : "#E86A38"}
              opacity={0.48}
            />
          );
        })}
      </svg>

      {/* Centered glowing VIDEO #1 lockup */}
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
            VENOM // DECLASSIFIED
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
            textShadow: `0 0 ${32 * glowPulse}px rgba(255, 240, 210, 0.78), 0 0 85px rgba(214, 126, 48, 0.58), 0 12px 40px rgba(0,0,0,0.95)`,
          }}
        >
          VIDEO #1
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PlateFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: art.ground,
      backgroundImage: `linear-gradient(${art.hairline} 1px, transparent 1px), linear-gradient(90deg, ${art.hairline} 1px, transparent 1px)`,
      backgroundSize: "96px 96px",
      overflow: "hidden",
    }}
  >
    {/* Keep graphic hero inside top/middle y=72..670 so bottom editorial headline + captions never collide */}
    <div
      style={{
        position: "absolute",
        top: 68,
        left: 112,
        right: 112,
        height: 590,
      }}
    >
      {children}
    </div>
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `linear-gradient(to top, ${art.ground} 18%, transparent 55%)`,
      }}
    />
  </AbsoluteFill>
);

/**
 * Scene 05: FOIA memorandum where 4 black redaction bars snap open revealing NEITHER CONFIRM NOR DENY.
 */
export const AzorianFoiaHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame, fps, config: { damping: 20, stiffness: 150 } });
  const words = ["NEITHER", "CONFIRM", "NOR", "DENY"];
  const revealFrames = [28, 48, 68, 88];

  return (
    <PlateFrame>
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#14171B",
          border: `1px solid ${art.hairline}`,
          borderTop: `4px solid ${art.accent}`,
          padding: "36px 52px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 28px 64px rgba(0,0,0,0.55)",
          transform: `translateY(${(1 - cardIn) * 20}px)`,
          opacity: cardIn,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: fonts.mono, fontSize: 16, letterSpacing: "0.18em", color: art.mutedInk }}>
            MEMORANDUM // CENTRAL INTELLIGENCE AGENCY // FOIA EXEMPTION (b)(1)
          </div>
          <div
            style={{
              padding: "4px 12px",
              border: `2px solid ${art.alert}`,
              color: art.alert,
              fontFamily: fonts.mono,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.22em",
            }}
          >
            DECLASSIFIED // EBB305
          </div>
        </div>

        <div
          style={{
            fontFamily: fonts.body,
            fontSize: 22,
            color: art.mutedInk,
            lineHeight: 1.55,
            maxWidth: 1320,
          }}
        >
          SUBJECT: RESPONSE TO PUBLIC RECORDS REQUEST CONCERNING HUGHES GLOMAR EXPLORER.
          OFFICIAL AGENCY DETERMINATION DIRECTIVE:
        </div>

        <div style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
          {words.map((word, idx) => {
            const start = revealFrames[idx];
            const barRetract = interpolate(frame, [start, start + 14], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const isEmphasis = idx === 1 || idx === 3;
            return (
              <div
                key={word}
                style={{
                  position: "relative",
                  padding: "14px 26px",
                  backgroundColor: "#1B2026",
                  border: `1px solid ${barRetract < 0.2 ? (isEmphasis ? art.accent : art.hairline) : art.hairline}`,
                  overflow: "hidden",
                }}
              >
                <span
                  style={{
                    fontFamily: fonts.display,
                    fontSize: 78,
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    color: isEmphasis ? art.accent : art.ink,
                  }}
                >
                  {word}
                </span>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: "#060708",
                    transformOrigin: "right center",
                    transform: `scaleX(${barRetract})`,
                  }}
                />
              </div>
            );
          })}
        </div>

        <div
          style={{
            borderTop: `1px solid ${art.hairline}`,
            paddingTop: 16,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: fonts.mono,
            fontSize: 14,
            letterSpacing: "0.16em",
            color: art.mutedInk,
          }}
        >
          <span>DOCTRINE ORIGIN: PHILLIPPI v. CIA (1976)</span>
          <span style={{ color: art.accent }}>PRECEDENT ACTIVE // 50+ YEARS</span>
        </div>
      </div>
    </PlateFrame>
  );
};

/**
 * Scene 15: Dual CIA dossier folders comparing press misnomer PROJECT JENNIFER vs PROJECT AZORIAN.
 */
export const AzorianCodenames: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftIn = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const rightIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 18, stiffness: 140 } });
  const strikeProgress = interpolate(frame, [52, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampPop = spring({ frame: Math.max(0, frame - 82), fps, config: { damping: 14, stiffness: 220 } });

  return (
    <PlateFrame>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 56,
          height: "100%",
          alignItems: "center",
        }}
      >
        {/* Left Card: Press Misnomer */}
        <div
          style={{
            position: "relative",
            height: 440,
            backgroundColor: "#15181C",
            border: `1px solid ${art.hairline}`,
            borderTop: `4px solid ${art.mutedInk}`,
            padding: 40,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: interpolate(strikeProgress, [0, 1], [1, 0.56]) * leftIn,
            transform: `translateX(${(1 - leftIn) * -40}px)`,
          }}
        >
          <div style={{ fontFamily: fonts.mono, fontSize: 15, letterSpacing: "0.2em", color: art.mutedInk }}>
            PRESS LEAK // SECURITY COMPARTMENT
          </div>
          <div style={{ position: "relative" }}>
            <div style={{ fontFamily: fonts.display, fontSize: 72, fontWeight: 700, color: art.ink }}>
              PROJECT JENNIFER
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: "52%",
                height: 8,
                backgroundColor: art.alert,
                transformOrigin: "left center",
                transform: `scaleX(${strikeProgress})`,
              }}
            />
          </div>
          <div style={{ fontFamily: fonts.body, fontSize: 22, color: art.mutedInk }}>
            Mislabeled in 1975 media leaks; actually a compartmented security clearance level, not the mission title.
          </div>
          <div
            style={{
              alignSelf: "flex-start",
              padding: "6px 14px",
              border: `2px solid ${art.alert}`,
              color: art.alert,
              fontFamily: fonts.mono,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.2em",
              opacity: strikeProgress,
            }}
          >
            PRESS MISNOMER
          </div>
        </div>

        {/* Right Card: True CIA Codename */}
        <div
          style={{
            position: "relative",
            height: 440,
            backgroundColor: "#181C21",
            border: `1px solid ${art.accent}`,
            borderTop: `4px solid ${art.accent}`,
            padding: 40,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
            opacity: rightIn,
            transform: `translateX(${(1 - rightIn) * 40}px)`,
          }}
        >
          <div style={{ fontFamily: fonts.mono, fontSize: 15, letterSpacing: "0.2em", color: art.accent }}>
            CIA DD/S&amp;T // SPECIAL PROJECTS
          </div>
          <div style={{ fontFamily: fonts.display, fontSize: 76, fontWeight: 700, color: art.ink }}>
            PROJECT AZORIAN
          </div>
          <div style={{ fontFamily: fonts.body, fontSize: 22, color: art.mutedInk }}>
            Directed by Carl Duckett &amp; John Parangosky under Presidential authorization (Nixon / Kissinger).
          </div>
          <div
            style={{
              alignSelf: "flex-start",
              padding: "8px 18px",
              backgroundColor: art.accent,
              color: art.ground,
              fontFamily: fonts.mono,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.2em",
              transform: `scale(${0.85 + stampPop * 0.15})`,
              opacity: stampPop,
            }}
          >
            VERIFIED OPERATION // 1968–1974
          </div>
        </div>
      </div>
    </PlateFrame>
  );
};

/**
 * Scene 18: Architectural cutaway blueprint of Hughes Glomar Explorer opening its 199x74 ft moon pool doors.
 */
export const MoonPoolCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const doorSlide = interpolate(frame, [30, 115], [0, 145], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clawRise = interpolate(frame, [105, 195], [64, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <PlateFrame>
      <div
        style={{
          width: "100%",
          height: "100%",
          border: `1px solid ${art.hairline}`,
          backgroundColor: "#11151A",
          padding: 28,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: fonts.mono, fontSize: 15, color: art.accent, letterSpacing: "0.18em" }}>
          <span>HULL CROSS-SECTION // SUN SHIPBUILDING DESIGN</span>
          <span>MOON POOL: 199 FT × 74 FT</span>
        </div>

        <svg viewBox="0 0 1560 470" width="100%" height="92%" fill="none">
          {/* Sea Surface Line */}
          <line x1="60" y1="220" x2="1500" y2="220" stroke="rgba(198,134,66,0.45)" strokeWidth="2" strokeDasharray="10 8" />
          <text x="80" y="206" fill={art.mutedInk} fontSize="16" fontFamily="monospace" letterSpacing="3">
            WATERLINE // 0 FT
          </text>

          {/* Heavy Derrick Tower Above Moon Pool */}
          <polygon points="710,20 850,20 910,175 650,175" stroke="#8C97A3" strokeWidth="3" fill="#181D23" />
          <line x1="670" y1="125" x2="890" y2="125" stroke="#5A636E" strokeWidth="2" />
          <line x1="690" y1="75" x2="870" y2="75" stroke="#5A636E" strokeWidth="2" />
          <line x1="780" y1="20" x2="780" y2="335" stroke={art.accent} strokeWidth="4" />

          {/* Outer Ship Hull Cross-Section (Port & Starboard Wings) */}
          <path d="M220,175 L560,175 L560,340 L290,340 L220,270 Z" fill="#1E242B" stroke="#9AA5B1" strokeWidth="3" />
          <path d="M1000,175 L1340,175 L1340,270 L1270,340 L1000,340 Z" fill="#1E242B" stroke="#9AA5B1" strokeWidth="3" />

          {/* Internal Flooded Moon Pool Chamber */}
          <rect x="560" y="175" width="440" height="165" fill="#0B131A" stroke={art.accent} strokeWidth="2" strokeDasharray="6 4" />
          <text x="780" y="212" textAnchor="middle" fill={art.accent} fontSize="20" fontFamily="monospace" letterSpacing="3">
            DRY / FLOODABLE MOON POOL (199 × 74 FT)
          </text>

          {/* Clementine Rising Inside Moon Pool */}
          <g transform={`translate(625, ${218 + clawRise})`}>
            <rect x="0" y="12" width="310" height="32" fill="#323942" stroke="#C68642" strokeWidth="2" />
            <path d="M40,44 L10,100 L65,112" stroke="#EDE7DA" strokeWidth="5" fill="none" />
            <path d="M270,44 L300,100 L245,112" stroke="#EDE7DA" strokeWidth="5" fill="none" />
          </g>

          {/* Giant Sliding Bottom Hull Doors */}
          <rect x={560 - doorSlide} y="340" width="220" height="22" fill="#C68642" stroke="#EDE7DA" strokeWidth="1.5" />
          <rect x={780 + doorSlide} y="340" width="220" height="22" fill="#C68642" stroke="#EDE7DA" strokeWidth="1.5" />

          {/* Dimension Callout */}
          <line x1="220" y1="415" x2="1340" y2="415" stroke={art.mutedInk} strokeWidth="2" />
          <text x="780" y="446" textAnchor="middle" fill={art.ink} fontSize="20" fontFamily="monospace" letterSpacing="4">
            618 FT LENGTH // 50,500-TON LIGHT DISPLACEMENT
          </text>
        </svg>
      </div>
    </PlateFrame>
  );
};

/**
 * Scene 22: Vertical drill-pipe telemetry descending 0 -> 16,500 FT with 60-ft steel joints counter.
 */
export const PipeStringDerrick: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [10, 195], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const jointCount = Math.round(progress * 275);
  const depthFt = Math.round(progress * 16500);
  const pipeShift = (frame * 3.5) % 60;

  return (
    <PlateFrame>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 0.9fr",
          gap: 48,
          height: "100%",
        }}
      >
        {/* Left: Animated Vertical Ocean Column & Pipe Stack */}
        <div
          style={{
            border: `1px solid ${art.hairline}`,
            backgroundColor: "#0D1217",
            position: "relative",
            overflow: "hidden",
            padding: 28,
          }}
        >
          <div style={{ fontFamily: fonts.mono, fontSize: 15, letterSpacing: "0.18em", color: art.accent }}>
            VERTICAL DRILL STRING // 60-FT STEEL SEGMENTS
          </div>
          <svg viewBox="0 0 700 460" width="100%" height="92%" fill="none">
            {/* Ocean Depth Gradient Lines */}
            {[80, 160, 240, 320, 400].map((y, idx) => (
              <g key={y}>
                <line x1="40" y1={y} x2="660" y2={y} stroke="rgba(237,231,218,0.12)" strokeWidth="1" />
                <text x="50" y={y - 8} fill={art.mutedInk} fontSize="14" fontFamily="monospace">
                  {(idx + 1) * 3300} FT
                </text>
              </g>
            ))}

            {/* Animated Repeating 60-ft Pipe Couplings */}
            {[0, 60, 120, 180, 240, 300, 360].map((offset) => {
              const py = 20 + offset + pipeShift;
              return (
                <g key={offset}>
                  <rect x="338" y={py} width="24" height="52" fill="#46505A" stroke="#8C97A3" strokeWidth="1.5" />
                  <rect x="331" y={py + 46} width="38" height="10" rx="2" fill="#C68642" />
                </g>
              );
            })}

            {/* Target Seabed Line */}
            <path d="M40 428 Q220 412 380 426 T660 420" stroke="#786852" strokeWidth="3" fill="none" />
            <circle cx="350" cy={80 + progress * 330} r="10" fill={art.alert} />
          </svg>
        </div>

        {/* Right: Precision Odometer Readouts */}
        <div
          style={{
            border: `1px solid ${art.hairline}`,
            borderLeft: `6px solid ${art.accent}`,
            backgroundColor: art.surface,
            padding: 44,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontFamily: fonts.mono, fontSize: 15, letterSpacing: "0.2em", color: art.mutedInk }}>
              THREADED PIPE JOINTS
            </div>
            <div style={{ fontFamily: fonts.display, fontSize: 120, fontWeight: 700, color: art.accent, lineHeight: 0.95, marginTop: 12 }}>
              {String(jointCount).padStart(3, "0")}
            </div>
          </div>

          <div style={{ borderTop: `1px solid ${art.hairline}`, paddingTop: 28 }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 15, letterSpacing: "0.2em", color: art.mutedInk }}>
              CURRENT STRING DEPTH
            </div>
            <div style={{ fontFamily: fonts.display, fontSize: 78, fontWeight: 700, color: art.ink, marginTop: 8 }}>
              {depthFt.toLocaleString()} FT
            </div>
            <div style={{ fontFamily: fonts.mono, fontSize: 16, color: art.mutedInk, marginTop: 6 }}>
              60 FT PER SEGMENT // ~3.1 MILES TO K-129
            </div>
          </div>
        </div>
      </div>
    </PlateFrame>
  );
};

/**
 * Scene 30: Maraging steel tine stress curve hitting redline & fracturing on August 8, 1974.
 */
export const ClawFracturePlate: React.FC = () => {
  const frame = useCurrentFrame();
  const stress = interpolate(frame, [10, 115], [0.22, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fractured = frame >= 105;
  const flash = frame >= 105 && frame <= 116 ? 0.35 : 0;

  return (
    <PlateFrame>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 44, height: "100%" }}>
        {/* Left: Structural Stress Telemetry Curve */}
        <div
          style={{
            backgroundColor: art.surface,
            border: `1px solid ${fractured ? art.alert : art.hairline}`,
            padding: 36,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: fonts.mono, fontSize: 15, color: fractured ? art.alert : art.accent }}>
            <span>TENSILE LOAD // MARAGING STEEL</span>
            <span>{fractured ? "FRACTURE EVENT" : "WINCHING ASCENDING"}</span>
          </div>

          <svg viewBox="0 0 640 310" width="100%" height="290" fill="none">
            {/* Yield Limit Line */}
            <line x1="40" y1="82" x2="600" y2="82" stroke={art.alert} strokeWidth="2" strokeDasharray="8 6" />
            <text x="48" y="70" fill={art.alert} fontSize="15" fontFamily="monospace" letterSpacing="2">
              CRITICAL YIELD THRESHOLD
            </text>

            {/* Stress Curve */}
            <path
              d="M40 270 Q180 245 290 190 T470 95 L575 48"
              stroke={fractured ? art.alert : art.accent}
              strokeWidth="5"
              strokeDasharray="700"
              strokeDashoffset={interpolate(stress, [0.22, 1], [620, 0])}
            />
            {fractured ? (
              <g>
                <circle cx="485" cy="82" r="14" fill={art.alert} />
                <text x="330" y="148" fill={art.ink} fontSize="22" fontFamily="monospace" fontWeight="bold">
                  AUG 8, 1974 // TINE SNAP
                </text>
              </g>
            ) : null}
          </svg>

          <div style={{ fontFamily: fonts.mono, fontSize: 16, color: art.mutedInk }}>
            HYDROSTATIC &amp; DYNAMIC STRESS EXCEEDED BRITTLE ALLOY TOLERANCE
          </div>
        </div>

        {/* Right: Clementine Claw Visual Fracture */}
        <div
          style={{
            backgroundColor: "#11151A",
            border: `1px solid ${fractured ? art.alert : art.hairline}`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <ClementineClawSvg openRatio={0.28} stressRatio={stress} brokenRight={fractured} showSubTarget showPipeString />
          {flash > 0 ? (
            <AbsoluteFill style={{ backgroundColor: art.alert, opacity: flash }} />
          ) : null}
        </div>
      </div>
    </PlateFrame>
  );
};

/**
 * Scene 42: Legal binary trap diagram for Phillippi v. CIA resolving into the Glomar response.
 */
export const GlomarTrapPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const topIn = spring({ frame, fps, config: { damping: 18, stiffness: 150 } });
  const branchIn = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 18, stiffness: 150 } });
  const sealIn = spring({ frame: Math.max(0, frame - 85), fps, config: { damping: 16, stiffness: 180 } });

  return (
    <PlateFrame>
      <div
        style={{
          height: "100%",
          border: `1px solid ${art.hairline}`,
          backgroundColor: "#13171C",
          padding: "32px 48px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Top Trigger Node */}
        <div
          style={{
            padding: "14px 34px",
            backgroundColor: art.surface,
            border: `1px solid ${art.accent}`,
            fontFamily: fonts.mono,
            fontSize: 20,
            letterSpacing: "0.18em",
            color: art.ink,
            opacity: topIn,
          }}
        >
          FOIA DEMAND // HARRIET ANN PHILLIPPI
        </div>

        {/* Split Binary Legal Trap */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, width: "100%", opacity: branchIn }}>
          <div style={{ padding: 26, backgroundColor: "#1A1D22", border: `1px solid ${art.alert}` }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 16, color: art.alert, letterSpacing: "0.16em" }}>
              OPTION A // ADMIT RECORDS EXIST
            </div>
            <div style={{ fontFamily: fonts.display, fontSize: 40, color: art.ink, marginTop: 8 }}>
              COVERT OPERATION EXPOSED
            </div>
            <div style={{ fontFamily: fonts.body, fontSize: 19, color: art.mutedInk, marginTop: 8 }}>
              Confirms secret CIA salvage mission publicly.
            </div>
          </div>

          <div style={{ padding: 26, backgroundColor: "#1A1D22", border: `1px solid ${art.alert}` }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 16, color: art.alert, letterSpacing: "0.16em" }}>
              OPTION B // DENY RECORDS EXIST
            </div>
            <div style={{ fontFamily: fonts.display, fontSize: 40, color: art.ink, marginTop: 8 }}>
              FALSEHOOD / BLIND SPOT
            </div>
            <div style={{ fontFamily: fonts.body, fontSize: 19, color: art.mutedInk, marginTop: 8 }}>
              Unlawful misrepresentation or reveals intelligence gaps.
            </div>
          </div>
        </div>

        {/* Bottom Legal Paradox Resolution */}
        <div
          style={{
            width: "100%",
            padding: "20px 36px",
            backgroundColor: art.accent,
            color: art.ground,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            transform: `scale(${0.92 + sealIn * 0.08})`,
            opacity: sealIn,
          }}
        >
          <span style={{ fontFamily: fonts.display, fontSize: 44, fontWeight: 700, letterSpacing: "0.04em" }}>
            GLOMAR RESPONSE // NEITHER CONFIRM NOR DENY
          </span>
          <span style={{ fontFamily: fonts.mono, fontSize: 16, fontWeight: 700, letterSpacing: "0.18em" }}>
            546 F.2d 1009 (1976)
          </span>
        </div>
      </div>
    </PlateFrame>
  );
};
