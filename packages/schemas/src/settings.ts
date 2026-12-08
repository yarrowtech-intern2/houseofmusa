import { z } from "zod";

export const settingKeyValues = ["homepage-content", "contact-details", "gallery-frames", "seo", "meadow-scene"] as const;
export const mediaCategoryValues = ["product", "gallery-frame", "homepage", "misc"] as const;

export const storySectionSchema = z.object({
  eyebrow: z.string().trim().min(1).max(40),
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(10).max(700),
  href: z.string().trim().optional().or(z.literal("")),
  linkLabel: z.string().trim().max(80).optional().or(z.literal("")),
});

export const homepageContentSchema = z.object({
  heroTitle: z.string().trim().min(2).max(120),
  heroSubtitle: z.string().trim().min(10).max(260),
  primaryCtaLabel: z.string().trim().min(2).max(60),
  secondaryCtaLabel: z.string().trim().min(2).max(60),
  secondaryCtaHref: z.string().trim().min(1).max(160),
  storySections: z.array(storySectionSchema).min(1).max(10),
});

export const contactDetailsSchema = z.object({
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  location: z.string().trim().max(120).optional().or(z.literal("")),
  address: z.string().trim().max(260).optional().or(z.literal("")),
  whatsappUrl: z.string().trim().url().optional().or(z.literal("")),
  calendlyUrl: z.string().trim().url().optional().or(z.literal("")),
});

export const galleryFrameSchema = z.object({
  albumKey: z
    .string()
    .trim()
    .regex(/^album[1-8]$/, "Album key must be album1 through album8"),
  productSlug: z.string().trim().min(1).max(80),
  label: z.string().trim().max(80).optional().or(z.literal("")),
  enabled: z.boolean().default(true),
});

export const galleryFramesSchema = z.object({
  frames: z.array(galleryFrameSchema).length(8),
});

export const seoRouteSchema = z.object({
  path: z.string().trim().min(1).max(120),
  title: z.string().trim().min(2).max(90),
  description: z.string().trim().min(10).max(220),
  ogImage: z.string().trim().max(240).optional().or(z.literal("")),
});

export const seoSettingsSchema = z.object({
  defaultTitle: z.string().trim().min(2).max(90),
  defaultDescription: z.string().trim().min(10).max(260),
  ogImage: z.string().trim().max(240).optional().or(z.literal("")),
  routes: z.array(seoRouteSchema).max(30).default([]),
});

// Mirrors apps/web's MeadowSundown engine groups (background/season/weather/
// grass/seasonColors/tree/vehicle/meadow/sky/placement/intro/interaction/
// day/wind/advanced) - this is the home hero's 3D scene default, editable
// here instead of hardcoded, with the visitor-facing panel
// (apps/web/src/components/home/MeadowControls.tsx) layering session-local
// overrides on top for whoever opens it.
export const meadowGrassSchema = z.object({
  height: z.number().min(20).max(300),
  density: z.number().min(10).max(200),
  bladeColor: z.string().trim().min(1).max(20),
  tipColor: z.string().trim().min(1).max(20),
  dryColor: z.string().trim().min(1).max(20),
  dry: z.number().min(0).max(60),
});

export const meadowSeasonColorsSchema = z.object({
  springBlade: z.string().trim().min(1).max(20),
  springTip: z.string().trim().min(1).max(20),
  autumnBlade: z.string().trim().min(1).max(20),
  autumnTip: z.string().trim().min(1).max(20),
  winterBlade: z.string().trim().min(1).max(20),
  winterTip: z.string().trim().min(1).max(20),
  blossom: z.string().trim().min(1).max(20),
  leafA: z.string().trim().min(1).max(20),
  leafB: z.string().trim().min(1).max(20),
  leafC: z.string().trim().min(1).max(20),
  snow: z.string().trim().min(1).max(20),
});

export const meadowTreeSchema = z.object({
  x: z.number().min(-20).max(40),
  z: z.number().min(-60).max(10),
  size: z.number().min(20).max(300),
  turn: z.number().min(-180).max(180),
  sway: z.number().min(0).max(10),
  leafTint: z.string().trim().min(1).max(20),
  barkTint: z.string().trim().min(1).max(20),
});

// "vehicle" in the engine - the house.glb occupies this slot now. Most
// paint/type fields are dead (left over from the original van/car/bike
// geometry this component shipped with) but still validated/stored so nothing
// breaks if a future change reintroduces them.
export const meadowHouseSchema = z.object({
  show: z.boolean(),
  type: z.enum(["van", "car", "bike"]),
  x: z.number().min(-20).max(20),
  z: z.number().min(-40).max(10),
  size: z.number().min(20).max(300),
  turn: z.number().min(-180).max(180),
  body: z.string().trim().min(1).max(20),
  roof: z.string().trim().min(1).max(20),
  carPaint: z.string().trim().min(1).max(20),
  carRoof: z.string().trim().min(1).max(20),
  bikePaint: z.string().trim().min(1).max(20),
  bikeFrame: z.string().trim().min(1).max(20),
  lights: z.enum(["auto", "on", "off"]),
  headColor: z.string().trim().min(1).max(20),
  windowColor: z.string().trim().min(1).max(20),
  power: z.number().min(0).max(10),
});

export const meadowMeadowPartsSchema = z.object({
  tree: z.boolean(),
  birds: z.number().min(0).max(14),
  squirrel: z.boolean(),
  swallows: z.boolean(),
  dandelions: z.number().min(0).max(200),
  wildflowers: z.number().min(0).max(200),
  motes: z.boolean(),
  flowerA: z.string().trim().min(1).max(20),
  flowerB: z.string().trim().min(1).max(20),
  flowerC: z.string().trim().min(1).max(20),
});

export const meadowWeatherSchema = z.object({
  kind: z.enum(["auto", "clear", "rain", "snow"]),
  rain: z.number().min(0).max(200),
  snow: z.number().min(0).max(200),
  leafFall: z.number().min(0).max(200),
});

export const meadowSkySchema = z.object({
  exposure: z.number().min(0).max(200),
  warmth: z.number().min(-100).max(100),
  sunSize: z.number().min(0).max(200),
  sunGlow: z.number().min(0).max(200),
  rays: z.number().min(0).max(200),
  haze: z.number().min(0).max(200),
  stars: z.number().min(0).max(200),
  moonSize: z.number().min(0).max(200),
  meteors: z.number().min(0).max(200),
  nightSky: z.number().min(0).max(200),
});

export const meadowPlacementSchema = z.object({
  x: z.number().min(-50).max(50),
  y: z.number().min(-50).max(50),
  angle: z.number().min(-180).max(180),
  tilt: z.number().min(-90).max(90),
});

export const meadowInteractionSchema = z.object({
  brush: z.number().min(0).max(10),
  spring: z.number().min(0).max(10),
  gusts: z.boolean(),
  zoom: z.boolean(),
});

export const meadowDaySchema = z.object({
  start: z.number().min(0).max(3),
  scroll: z.enum(["wheel", "page", "off", "auto"]),
  sensitivity: z.number().min(1).max(10),
});

export const meadowWindSchema = z.object({
  strength: z.number().min(0).max(10),
  direction: z.number().min(0).max(360),
});

export const meadowAdvancedSchema = z.object({
  camHeight: z.number().min(0.3).max(6),
  fov: z.number().min(20).max(90),
  camYaw: z.number().min(-180).max(180),
  detail: z.number().min(20).max(150),
  pixelRatio: z.number().min(0.5).max(2),
});

export const meadowSceneSchema = z.object({
  background: z.string().trim().min(1).max(20),
  season: z.enum(["spring", "summer", "autumn", "winter"]),
  weather: meadowWeatherSchema,
  grass: meadowGrassSchema,
  seasonColors: meadowSeasonColorsSchema,
  tree: meadowTreeSchema,
  vehicle: meadowHouseSchema,
  meadow: meadowMeadowPartsSchema,
  sky: meadowSkySchema,
  placement: meadowPlacementSchema,
  intro: z.boolean(),
  interaction: meadowInteractionSchema,
  day: meadowDaySchema,
  wind: meadowWindSchema,
  advanced: meadowAdvancedSchema,
});

export const settingsUpdateSchema = z.discriminatedUnion("key", [
  z.object({ key: z.literal("homepage-content"), value: homepageContentSchema }),
  z.object({ key: z.literal("contact-details"), value: contactDetailsSchema }),
  z.object({ key: z.literal("gallery-frames"), value: galleryFramesSchema }),
  z.object({ key: z.literal("seo"), value: seoSettingsSchema }),
  z.object({ key: z.literal("meadow-scene"), value: meadowSceneSchema }),
]);

export const mediaCreateSchema = z.object({
  url: z.string().trim().min(1).max(260),
  filename: z.string().trim().min(1).max(160),
  mimeType: z.string().trim().min(1).max(120),
  size: z.coerce.number().int().min(0),
  category: z.enum(mediaCategoryValues).default("misc"),
});

export type HomepageContentInput = z.infer<typeof homepageContentSchema>;
export type ContactDetailsInput = z.infer<typeof contactDetailsSchema>;
export type GalleryFramesInput = z.infer<typeof galleryFramesSchema>;
export type SeoSettingsInput = z.infer<typeof seoSettingsSchema>;
export type MeadowSceneInput = z.infer<typeof meadowSceneSchema>;
export type SettingsUpdateInput = z.infer<typeof settingsUpdateSchema>;
export type MediaCreateInput = z.infer<typeof mediaCreateSchema>;
