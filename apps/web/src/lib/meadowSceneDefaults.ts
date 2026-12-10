// Plain, server-safe module - deliberately has ZERO runtime dependency on
// "@hausofmusa/meadow-scene" or "@/components/home/MeadowControls" (a "use
// client" file). siteSettings.ts needs this as a static-content fallback
// and is reachable from server-rendered pages (e.g. the contact page);
// importing a value from a "use client" module there was pulling the
// engine's entire three.js-dependent component into that page's client JS
// (~670kB) just to read a handful of default numbers/strings. These are a
// hand-tuned admin-facing snapshot (see MeadowControls.tsx's own comment on
// DEFAULT_MEADOW_SCENE_CONFIG) rather than values derived from the engine's
// internal neutral defaults, so hardcoding them here has no drift risk.
export interface MeadowSceneConfig {
  background: string;
  season: "spring" | "summer" | "autumn" | "winter";
  weather: { kind: "auto" | "clear" | "rain" | "snow"; rain: number; snow: number; leafFall: number };
  grass: { height: number; density: number; bladeColor: string; tipColor: string; dryColor: string; dry: number };
  seasonColors: {
    springBlade: string;
    springTip: string;
    autumnBlade: string;
    autumnTip: string;
    winterBlade: string;
    winterTip: string;
    blossom: string;
    leafA: string;
    leafB: string;
    leafC: string;
    snow: string;
  };
  tree: { x: number; z: number; size: number; turn: number; sway: number; leafTint: string; barkTint: string };
  vehicle: {
    show: boolean;
    type: "van" | "car" | "bike";
    x: number;
    z: number;
    size: number;
    turn: number;
    body: string;
    roof: string;
    carPaint: string;
    carRoof: string;
    bikePaint: string;
    bikeFrame: string;
    lights: "auto" | "on" | "off";
    headColor: string;
    windowColor: string;
    power: number;
  };
  meadow: {
    tree: boolean;
    birds: number;
    squirrel: boolean;
    swallows: boolean;
    dandelions: number;
    wildflowers: number;
    motes: boolean;
    flowerA: string;
    flowerB: string;
    flowerC: string;
  };
  sky: {
    exposure: number;
    warmth: number;
    sunSize: number;
    sunGlow: number;
    rays: number;
    haze: number;
    stars: number;
    moonSize: number;
    meteors: number;
    nightSky: number;
  };
  placement: { x: number; y: number; angle: number; tilt: number };
  intro: boolean;
  interaction: { brush: number; spring: number; gusts: boolean; zoom: boolean };
  day: { start: number; scroll: "auto" | "page" | "off" | "wheel"; sensitivity: number };
  wind: { strength: number; direction: number };
  advanced: { camHeight: number; fov: number; camYaw: number; detail: number; pixelRatio: number };
}

export const DEFAULT_MEADOW_SCENE_CONFIG: MeadowSceneConfig = {
  background: "#0b0d10",
  season: "spring",
  weather: { kind: "auto", rain: 15, snow: 80, leafFall: 110 },
  grass: { height: 130, density: 150, bladeColor: "#405e2b", tipColor: "#5f793b", dryColor: "#7c7452", dry: 30 },
  seasonColors: {
    springBlade: "#467a24",
    springTip: "#8fb24a",
    autumnBlade: "#5a5626",
    autumnTip: "#b58f45",
    winterBlade: "#7d7156",
    winterTip: "#cbbb95",
    blossom: "#a782dc",
    leafA: "#e0a531",
    leafB: "#cf5a1f",
    leafC: "#8f341a",
    snow: "#f3f6fa",
  },
  tree: { x: 15.5, z: -31, size: 100, turn: 0, sway: 10, leafTint: "#e7efdd", barkTint: "#f6f1ec" },
  vehicle: {
    show: true,
    type: "van",
    x: 0.3,
    z: -7.4,
    size: 100,
    turn: 0,
    body: "#ffffff",
    roof: "#f1eee6",
    carPaint: "#c4573a",
    carRoof: "#efece4",
    bikePaint: "#a8322b",
    bikeFrame: "#202124",
    lights: "auto",
    headColor: "#fff0d7",
    windowColor: "#ffd19b",
    power: 5,
  },
  meadow: {
    tree: true,
    birds: 12,
    squirrel: true,
    swallows: true,
    dandelions: 180,
    wildflowers: 180,
    motes: true,
    flowerA: "#f3c227",
    flowerB: "#f7f4ec",
    flowerC: "#9a78e2",
  },
  // Left at the engine's own neutral framing - `angle` is a camera roll
  // (degrees), and even a modest value here reads as a visibly tilted
  // horizon once the camera settles into its resting pose.
  sky: { exposure: 100, warmth: -10, sunSize: 100, sunGlow: 140, rays: 140, haze: 100, stars: 110, moonSize: 110, meteors: 110, nightSky: 110 },
  placement: { x: 0, y: 0, angle: 0, tilt: 0 },
  intro: true,
  interaction: { brush: 9.5, spring: 4.5, gusts: true, zoom: false },
  day: { start: 1.3, scroll: "auto", sensitivity: 9 },
  wind: { strength: 9.5, direction: 345 },
  advanced: { camHeight: 1.58, fov: 47, camYaw: 0, detail: 100, pixelRatio: 1.3 },
};
