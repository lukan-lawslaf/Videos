export type ThemePresetId =
  | "archivalNoir"
  | "editorialPaper"
  | "tactileTelemetry"
  | "geopoliticalAtlas"
  | "deepCosmos";

export type FontMood = "editorial" | "technical" | "archival";

export interface ArtDirection {
  preset: ThemePresetId;
  ground: string;
  surface: string;
  ink: string;
  mutedInk: string;
  accent: string;
  alert: string;
  hairline: string;
  fontMood: FontMood;
  grainOpacity: number;
  vignetteStrength: number;
}

export type SceneKind =
  | "archivalPlate"
  | "nanoLayers"
  | "threeStage"
  | "kineticData"
  | "videoClip";

export type ThreeMode = "artifactMonolith" | "orbitalGlobe" | "depthPlanes";

export type AzorianOverlayVariant =
  | "sosusRings"
  | "depthGauge"
  | "missileTubes"
  | "hullSplit"
  | "routeMap"
  | "radarSweep"
  | "radioWaveform"
  | "redactionPulse"
  | "filmHandoff1992"
  | "tensionMeter"
  | "bargeSubmerge"
  | "memorialPlate";

export interface SceneLayerAsset {
  /** Path relative to public/ (passed to staticFile) or absolute URL */
  src: string;
  isAnimatedGif?: boolean;
  /** Depth parallax multiplier (-1 to 1) */
  depth?: number;
  opacity?: number;
  fitMode?: "cover" | "contain";
}

export interface SceneSpec {
  id: string;
  kind: SceneKind;
  durationInSec: number;
  /** Optional chapter label shown on 16:9 progress rail */
  chapterTitle?: string;
  /** Small uppercase documentary tag (e.g. "ARCHIVE // 1913") */
  kicker?: string;
  headline: string;
  subline?: string;
  /** Highlight metric / number for kineticData or archival callouts */
  statValue?: string;
  statLabel?: string;
  /** Primary visual media under public/ */
  mediaSrc?: string;
  mediaIsGif?: boolean;
  fitMode?: "cover" | "contain";
  objectPosition?: string;
  /** Multi-layer PNG/SVG cutout stack for nanoLayers scenes */
  layers?: SceneLayerAsset[];
  /** 3D stage configuration for threeStage scenes */
  threeMode?: ThreeMode;
  /** Optional bespoke animated documentary overlay */
  overlayVariant?: AzorianOverlayVariant;
  /** Embedded MP4 clip (e.g. HyperFrames render) under public/ */
  videoSrc?: string;
  /** Optional transition into the next scene */
  transitionType?: "fade" | "wipe" | "slide" | "cut";
  transitionFrames?: number;
  /** Optional SFX file relative to public/ triggered at scene start */
  sfxSrc?: string;
  sfxVolume?: number;
  /** Citation / source credit corner micro-badge */
  sourceLabel?: string;
}

export interface CaptionEntry {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
}

export interface AudioMixSpec {
  narrationSrc?: string;
  narrationVolume?: number;
  narrationOffsetSec?: number;
  closingNarrationSrc?: string;
  closingNarrationOffsetSec?: number;
  closingNarrationVolume?: number;
  musicSrc?: string;
  /** Base music gain before ducking (typically 0.14 - 0.22) */
  musicBaseVolume?: number;
  /** Ducked music gain while narration plays (typically 0.05 - 0.09) */
  musicDuckedVolume?: number;
  /** Intro VENOM signature audio sting under public/ */
  stingSfxSrc?: string;
}

export interface VenomBrandConfig {
  /** Episode counter used for the VIDEO #N intro bumper */
  runNumber?: number;
  /** Optional topic-specific backdrop image under public/ for VIDEO #N intro */
  introBackdropSrc?: string;
  /** Optional eyebrow label on VIDEO #N intro (defaults to "VENOM // ARCHIVE") */
  introLabel?: string;
  /** Frame delay after hook starts before showing brief VENOM opening sting */
  introOffsetSec?: number;
  introDurationSec?: number;
  /** Hide top chapter rail during initial intro bumper (sec) */
  introSkipRailSec?: number;
  closingDurationSec?: number;
  closingStyle?: "default" | "teamVenom";
  /** Topic-specific monochrome archival backdrop under public/ for teamVenom closing */
  closingBackdropSrc?: string;
  /** Shorts loop bridge line or 16:9 next-episode teaser */
  closingSubtitle?: string;
}

export type VenomVideoProps = {
  slug: string;
  topic: string;
  artDirection: ArtDirection;
  scenes: SceneSpec[];
  captions: CaptionEntry[];
  audio: AudioMixSpec;
  brand?: VenomBrandConfig;
  showCaptions?: boolean;
};
