import type { ArtDirection, ThemePresetId } from "../types/video";

/**
 * Topic-driven visual presets designed to reject generic "AI neon glow" slop.
 * Scripts may pass any preset or override individual color/texture tokens.
 */
export const ART_PRESETS: Record<ThemePresetId, ArtDirection> = {
  archivalNoir: {
    preset: "archivalNoir",
    ground: "#0E1012",
    surface: "#181B1F",
    ink: "#EDE7DA",
    mutedInk: "#A69E8E",
    accent: "#C68642",
    alert: "#B83B2B",
    hairline: "rgba(237, 231, 218, 0.16)",
    fontMood: "archival",
    grainOpacity: 0.08,
    vignetteStrength: 0.52,
  },
  editorialPaper: {
    preset: "editorialPaper",
    ground: "#F2EDE2",
    surface: "#E6DFD0",
    ink: "#161615",
    mutedInk: "#5A554C",
    accent: "#9E2A2B",
    alert: "#C44536",
    hairline: "rgba(22, 22, 21, 0.15)",
    fontMood: "editorial",
    grainOpacity: 0.04,
    vignetteStrength: 0.18,
  },
  tactileTelemetry: {
    preset: "tactileTelemetry",
    ground: "#0B1116",
    surface: "#131D24",
    ink: "#EAECEF",
    mutedInk: "#8FA1B0",
    accent: "#D97724",
    alert: "#D64045",
    hairline: "rgba(234, 236, 239, 0.15)",
    fontMood: "technical",
    grainOpacity: 0.05,
    vignetteStrength: 0.45,
  },
  geopoliticalAtlas: {
    preset: "geopoliticalAtlas",
    ground: "#121614",
    surface: "#1B221E",
    ink: "#EFECE4",
    mutedInk: "#9EA69D",
    accent: "#C29B48",
    alert: "#A93226",
    hairline: "rgba(239, 236, 228, 0.16)",
    fontMood: "editorial",
    grainOpacity: 0.06,
    vignetteStrength: 0.48,
  },
  deepCosmos: {
    preset: "deepCosmos",
    ground: "#07090D",
    surface: "#10141D",
    ink: "#F4F3EE",
    mutedInk: "#99A2B2",
    accent: "#D4A359",
    alert: "#C84B31",
    hairline: "rgba(244, 243, 238, 0.14)",
    fontMood: "technical",
    grainOpacity: 0.05,
    vignetteStrength: 0.56,
  },
};

export function resolveArtDirection(partial?: Partial<ArtDirection>): ArtDirection {
  const presetKey: ThemePresetId = partial?.preset ?? "archivalNoir";
  const base = ART_PRESETS[presetKey] ?? ART_PRESETS.archivalNoir;
  return {
    ...base,
    ...partial,
    preset: presetKey,
  };
}
