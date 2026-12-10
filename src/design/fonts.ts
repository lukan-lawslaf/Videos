import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import type { FontMood } from "../types/video";

const inter = loadInter("normal", { weights: ["400", "600", "700"], subsets: ["latin"] });
const mono = loadJetBrainsMono("normal", { weights: ["400", "600"], subsets: ["latin"] });
const oswald = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
const playfair = loadPlayfair("normal", { weights: ["600", "700"], subsets: ["latin"] });
const spaceGrotesk = loadSpaceGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] });

export interface FontPairing {
  display: string;
  body: string;
  mono: string;
}

export function getFontPairing(mood: FontMood): FontPairing {
  switch (mood) {
    case "editorial":
      return {
        display: playfair.fontFamily,
        body: inter.fontFamily,
        mono: mono.fontFamily,
      };
    case "technical":
      return {
        display: spaceGrotesk.fontFamily,
        body: inter.fontFamily,
        mono: mono.fontFamily,
      };
    case "archival":
    default:
      return {
        display: oswald.fontFamily,
        body: inter.fontFamily,
        mono: mono.fontFamily,
      };
  }
}
