import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { getFontPairing } from "../design/fonts";
import { ART_PRESETS } from "../design/themes";

interface ClementineClawSvgProps {
  openRatio?: number; // 0 = clamped shut, 1 = wide open
  stressRatio?: number; // 0..1 tension highlight
  brokenRight?: boolean;
  showSubTarget?: boolean;
  showPipeString?: boolean;
}

/**
 * Precision engineering vector illustration of the 2,000-ton Clementine capture vehicle.
 */
export const ClementineClawSvg: React.FC<ClementineClawSvgProps> = ({
  openRatio = 0.55,
  stressRatio = 0.15,
  brokenRight = false,
  showSubTarget = false,
  showPipeString = true,
}) => {
  const leftSwing = interpolate(openRatio, [0, 1], [-8, 34]);
  const rightSwing = interpolate(openRatio, [0, 1], [8, -34]);
  const brokenDrop = brokenRight ? 26 : 0;
  const brokenTilt = brokenRight ? 28 : 0;
  const stressGlow = stressRatio > 0.55 ? "#B83B2B" : "#C68642";

  return (
    <svg viewBox="0 0 900 700" width="100%" height="100%" fill="none">
      <defs>
        <linearGradient id="steelBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#58616B" />
          <stop offset="45%" stopColor="#2B3138" />
          <stop offset="100%" stopColor="#14181C" />
        </linearGradient>
        <linearGradient id="brassAccent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E3AC67" />
          <stop offset="55%" stopColor="#C68642" />
          <stop offset="100%" stopColor="#7C5123" />
        </linearGradient>
        <linearGradient id="subHullGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B4249" />
          <stop offset="50%" stopColor="#1E2328" />
          <stop offset="100%" stopColor="#0E1114" />
        </linearGradient>
      </defs>

      {/* Drill Pipe String & Heavy Swivel */}
      {showPipeString ? (
        <g>
          <rect x="438" y="0" width="24" height="122" fill="url(#steelBody)" stroke="#7F8A96" strokeWidth="1.5" />
          <rect x="430" y="34" width="40" height="10" rx="2" fill="url(#brassAccent)" />
          <rect x="430" y="78" width="40" height="10" rx="2" fill="url(#brassAccent)" />
          <line x1="450" y1="0" x2="450" y2="122" stroke="rgba(237,231,218,0.22)" strokeWidth="2" />
          {/* Twin stabilizer guide cables */}
          <line x1="392" y1="0" x2="365" y2="165" stroke="#6B7580" strokeWidth="2.5" strokeDasharray="6 4" />
          <line x1="508" y1="0" x2="535" y2="165" stroke="#6B7580" strokeWidth="2.5" strokeDasharray="6 4" />
        </g>
      ) : null}

      {/* Upper Yoke & Hydraulic Gimbal Block */}
      <polygon
        points="372,118 528,118 564,174 336,174"
        fill="url(#steelBody)"
        stroke="#8C97A3"
        strokeWidth="2"
      />
      <rect x="406" y="130" width="88" height="32" rx="4" fill="#14181D" stroke="url(#brassAccent)" strokeWidth="2" />
      <circle cx="426" cy="146" r="7" fill={stressGlow} />
      <circle cx="450" cy="146" r="7" fill="#C68642" />
      <circle cx="474" cy="146" r="7" fill={stressGlow} />

      {/* Main Capture Frame Truss Spine */}
      <rect x="175" y="174" width="550" height="62" rx="4" fill="url(#steelBody)" stroke="#929DA8" strokeWidth="2" />
      {/* Truss cross-bracing bays */}
      {[195, 265, 335, 405, 475, 545, 615].map((bx) => (
        <g key={bx}>
          <rect x={bx} y="184" width="60" height="42" fill="#13171B" stroke="#4D5660" strokeWidth="1.5" />
          <line x1={bx} y1="184" x2={bx + 60} y2="226" stroke="#636E7A" strokeWidth="2" />
          <line x1={bx + 60} y1="184" x2={bx} y2="226" stroke="#636E7A" strokeWidth="2" />
        </g>
      ))}
      {/* Rivet strip along beam */}
      {[200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700].map((rx) => (
        <circle key={rx} cx={rx} cy="179" r="2.2" fill="#C68642" />
      ))}

      {/* Optional Sunken Submarine Hull Section inside Grapple Zone */}
      {showSubTarget ? (
        <g transform="translate(0, 16)">
          <ellipse cx="450" cy="462" rx="198" ry="62" fill="url(#subHullGrad)" stroke="#68727D" strokeWidth="2" />
          <ellipse cx="645" cy="462" rx="22" ry="56" fill="#0B0D10" stroke="#78828D" strokeWidth="2" />
          <path d="M268 442 L620 442" stroke="rgba(237,231,218,0.18)" strokeWidth="2" strokeDasharray="10 8" />
          <path d="M315 415 L368 378 L428 378 L442 406" fill="#1E242B" stroke="#6B7580" strokeWidth="2" />
          <text
            x="450"
            y="472"
            textAnchor="middle"
            fill="#A69E8E"
            fontSize="16"
            fontFamily="monospace"
            letterSpacing="4"
          >
            K-129 // HULL SECTION
          </text>
        </g>
      ) : null}

      {/* LEFT ARTICULATED MARAGING STEEL TINE ARMS (Pair) */}
      <g transform={`translate(245, 224) rotate(${leftSwing})`}>
        {/* Hydraulic Piston */}
        <line x1="38" y1="-22" x2="-36" y2="95" stroke="#C68642" strokeWidth="7" strokeLinecap="round" />
        <line x1="38" y1="-22" x2="-10" y2="52" stroke="#EDE7DA" strokeWidth="3" />
        {/* Upper Tine Beam */}
        <path
          d="M-24,-10 L24,-10 L-46,162 L-82,148 Z"
          fill="url(#steelBody)"
          stroke="#9DA8B4"
          strokeWidth="2.5"
        />
        {/* Lower Curved Grappling Tine */}
        <path
          d="M-82,148 L-46,162 L38,274 L86,296 L72,312 L10,288 L-88,162 Z"
          fill="url(#steelBody)"
          stroke={stressRatio > 0.7 ? "#B83B2B" : "#C68642"}
          strokeWidth="2.5"
        />
        <circle cx="0" cy="0" r="14" fill="#171B20" stroke="#C68642" strokeWidth="3" />
        <circle cx="-64" cy="155" r="10" fill="#171B20" stroke="#C68642" strokeWidth="2.5" />
      </g>

      {/* INNER LEFT STABILIZER TINE */}
      <g transform={`translate(345, 224) rotate(${leftSwing * 0.72})`}>
        <path
          d="M-16,-6 L18,-6 L-28,150 L-56,140 Z"
          fill="#262C33"
          stroke="#7F8A96"
          strokeWidth="2"
        />
        <path
          d="M-56,140 L-28,150 L28,248 L60,266 L48,278 L8,256 L-62,150 Z"
          fill="#22272E"
          stroke="#9DA8B4"
          strokeWidth="2"
        />
        <circle cx="0" cy="0" r="11" fill="#14181C" stroke="#8C97A3" strokeWidth="2" />
      </g>

      {/* RIGHT ARTICULATED MARAGING STEEL TINE ARMS (Can show fracture!) */}
      <g transform={`translate(${655 + brokenDrop * 0.4}, ${224 + brokenDrop}) rotate(${rightSwing + brokenTilt})`}>
        {/* Hydraulic Piston */}
        <line x1="-38" y1="-22" x2="36" y2="95" stroke={brokenRight ? "#B83B2B" : "#C68642"} strokeWidth="7" strokeLinecap="round" />
        {/* Upper Tine Beam */}
        <path
          d="M-24,-10 L24,-10 L82,148 L46,162 Z"
          fill="url(#steelBody)"
          stroke={brokenRight ? "#B83B2B" : "#9DA8B4"}
          strokeWidth="2.5"
        />
        {/* Lower Curved Grappling Tine */}
        <path
          d="M46,162 L82,148 L88,162 L-10,288 L-72,312 L-86,296 L-38,274 Z"
          fill="url(#steelBody)"
          stroke={brokenRight || stressRatio > 0.7 ? "#B83B2B" : "#C68642"}
          strokeWidth="2.5"
        />
        <circle cx="0" cy="0" r="14" fill="#171B20" stroke={brokenRight ? "#B83B2B" : "#C68642"} strokeWidth="3" />
        <circle cx="64" cy="155" r="10" fill="#171B20" stroke={brokenRight ? "#B83B2B" : "#C68642"} strokeWidth="2.5" />
        {brokenRight ? (
          <path
            d="M42 130 L68 148 L52 162 L78 178"
            stroke="#FF5A45"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ) : null}
      </g>

      {/* INNER RIGHT STABILIZER TINE */}
      <g transform={`translate(555, ${224 + brokenDrop * 0.5}) rotate(${rightSwing * 0.72 + brokenTilt * 0.5})`}>
        <path
          d="M-18,-6 L16,-6 L56,140 L28,150 Z"
          fill="#262C33"
          stroke={brokenRight ? "#B83B2B" : "#7F8A96"}
          strokeWidth="2"
        />
        <path
          d="M28,150 L56,140 L62,150 L-8,256 L-48,278 L-60,266 L-28,248 Z"
          fill="#22272E"
          stroke={brokenRight ? "#B83B2B" : "#9DA8B4"}
          strokeWidth="2"
        />
        <circle cx="0" cy="0" r="11" fill="#14181C" stroke="#8C97A3" strokeWidth="2" />
      </g>
    </svg>
  );
};

/**
 * Looping animated blueprint GIF composition of Clementine capture vehicle (Scene 20).
 */
export const ClementineClawGif: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const art = ART_PRESETS.archivalNoir;
  const fonts = getFontPairing(art.fontMood);

  const phase = (frame / Math.max(1, durationInFrames)) * Math.PI * 2;
  const openRatio = 0.5 + 0.42 * Math.sin(phase);
  const stressRatio = 0.25 + 0.55 * (1 - openRatio);
  const hoverY = Math.sin(phase) * 10;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: art.ground,
        backgroundImage: `linear-gradient(${art.hairline} 1px, transparent 1px), linear-gradient(90deg, ${art.hairline} 1px, transparent 1px)`,
        backgroundSize: "64px 64px",
        padding: 36,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          border: `1px solid ${art.hairline}`,
          backgroundColor: "rgba(18, 22, 27, 0.72)",
          overflow: "hidden",
        }}
      >
        {/* Top blueprint header */}
        <div
          style={{
            position: "absolute",
            top: 22,
            left: 28,
            right: 28,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: fonts.mono,
            fontSize: 15,
            letterSpacing: "0.18em",
            color: art.accent,
          }}
        >
          <span>CAPTURE VEHICLE // CLEMENTINE</span>
          <span>MASS: 2,000+ TONS</span>
        </div>

        {/* Animated Mechanical Claw */}
        <div
          style={{
            position: "absolute",
            inset: "44px 40px 52px 40px",
            transform: `translateY(${hoverY}px)`,
          }}
        >
          <ClementineClawSvg openRatio={openRatio} stressRatio={stressRatio} showSubTarget showPipeString />
        </div>

        {/* Bottom jaw angle telemetry bar */}
        <div
          style={{
            position: "absolute",
            bottom: 18,
            left: 28,
            right: 28,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: fonts.mono,
            fontSize: 13,
            letterSpacing: "0.16em",
            color: art.mutedInk,
          }}
        >
          <span>HYDRAULIC JAW APERTURE: {Math.round(interpolate(openRatio, [0, 1], [12, 84]))}°</span>
          <span style={{ color: stressRatio > 0.65 ? art.alert : art.accent }}>
            MARAGING STEEL TINE LOAD: {Math.round(stressRatio * 100)}%
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Transparent still cutout of Clementine for multi-layer parallax & thumbnail assembly.
 */
export const ClementineClawCutout: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ClementineClawSvg openRatio={0.62} stressRatio={0.35} showSubTarget={false} showPipeString />
    </AbsoluteFill>
  );
};
