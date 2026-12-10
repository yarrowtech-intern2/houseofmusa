import type { ContactDetails, GalleryFramesSetting, HomepageContent, MeadowSceneSetting, SeoSettings } from "@hausofmusa/types";

export const defaultHomepageContent: HomepageContent = {
  heroTitle: "Beyond Engineering.",
  heroSubtitle: "Enterprise ERP, SaaS, and AI-ready infrastructure - engineered from a single digital headquarters.",
  primaryCtaLabel: "Book Consultation",
  secondaryCtaLabel: "View Products",
  secondaryCtaHref: "/products",
  storySections: [
    {
      eyebrow: "Innovation",
      title: "Every wing of this building solves a different problem.",
      body: "From ERP cores to AI-ready infrastructure, our teams are organized the way our headquarters is built - purpose-designed spaces, not one-size-fits-all software.",
    },
    {
      eyebrow: "Technology",
      title: "Modern stacks, chosen for longevity.",
      body: "Next.js, cloud-native services, and typed foundations throughout - built so what we ship today still makes sense to maintain in five years.",
    },
    {
      eyebrow: "Engineering",
      title: "Discipline is the product.",
      body: "Code review, testing, and observability are not afterthoughts. They are why enterprise clients trust us with systems that cannot go down.",
    },
    {
      eyebrow: "Trust",
      title: "Partnerships measured in years, not tickets.",
      body: "We embed with your team through digital transformation, not just deliver and disappear. Long-term relationships are how enterprise software should work.",
    },
    {
      eyebrow: "Quality",
      title: "Reviewed at every level, shipped without compromise.",
      body: "Design, architecture, and code all pass through the same bar - the one you would expect from the systems running your business.",
    },
    {
      eyebrow: "Products",
      title: "Walk through what we have built.",
      body: "Eight flagship products spanning ERP, SaaS, and cloud infrastructure - each with a real case study behind it.",
      href: "/products",
      linkLabel: "Explore the products",
    },
    {
      eyebrow: "Future",
      title: "Built for what enterprise software becomes next.",
      body: "AI-ready by default, cloud-native from day one - infrastructure designed for where your business is headed, not just where it is today.",
    },
  ],
};

export const defaultContactDetails: ContactDetails = {
  email: "official@houseofmusa.co.in",
  phone: "",
  location: "Remote-first",
  address: "",
  whatsappUrl: "",
  calendlyUrl: "",
};

export const defaultGalleryFrames: GalleryFramesSetting = {
  frames: Array.from({ length: 8 }, (_, index) => ({
    albumKey: `album${index + 1}` as GalleryFramesSetting["frames"][number]["albumKey"],
    productSlug: "",
    label: "",
    enabled: true,
  })),
};

export const defaultSeoSettings: SeoSettings = {
  defaultTitle: "Haus of Musa - Engineering Tomorrow",
  defaultDescription:
    "Haus of Musa builds enterprise ERP systems, SaaS products, AI-ready infrastructure, and digital transformation solutions for ambitious companies.",
  ogImage: "",
  routes: [
    {
      path: "/",
      title: "Haus of Musa - Engineering Tomorrow",
      description:
        "Enterprise ERP, SaaS, and AI-ready infrastructure engineered from a single digital headquarters.",
      ogImage: "",
    },
    {
      path: "/products",
      title: "Products",
      description: "Explore Haus of Musa products across ERP, SaaS, AI infrastructure, cloud, and web platforms.",
      ogImage: "",
    },
    {
      path: "/careers",
      title: "Careers",
      description: "Join Haus of Musa and help build durable enterprise software systems.",
      ogImage: "",
    },
  ],
};

// Mirrors apps/web/src/components/home/MeadowControls.tsx's
// DEFAULT_MEADOW_SCENE_CONFIG - keep the two in sync by hand (same
// duplication pattern as the other defaults in this file vs.
// apps/web/src/lib/siteSettings.ts).
export const defaultMeadowScene: MeadowSceneSetting = {
  background: "#0b0d10",
  season: "spring",
  weather: { kind: "auto", rain: 15, snow: 80, leafFall: 110 },
  grass: {
    height: 130,
    density: 150,
    bladeColor: "#405e2b",
    tipColor: "#5f793b",
    dryColor: "#7c7452",
    dry: 30,
  },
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
  tree: {
    x: 15.5,
    z: -31,
    size: 100,
    turn: 0,
    sway: 10,
    leafTint: "#e7efdd",
    barkTint: "#f6f1ec",
  },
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
  sky: {
    exposure: 100,
    warmth: -10,
    sunSize: 100,
    sunGlow: 140,
    rays: 140,
    haze: 100,
    stars: 110,
    moonSize: 110,
    meteors: 110,
    nightSky: 110,
  },
  placement: { x: 0, y: 0, angle: 0, tilt: 0 },
  intro: true,
  interaction: { brush: 9.5, spring: 4.5, gusts: true, zoom: false },
  day: { start: 1.3, scroll: "auto", sensitivity: 9 },
  wind: { strength: 9.5, direction: 345 },
  advanced: { camHeight: 1.58, fov: 47, camYaw: 0, detail: 100, pixelRatio: 1.3 },
};

export const defaultSettings = {
  "homepage-content": defaultHomepageContent,
  "contact-details": defaultContactDetails,
  "gallery-frames": defaultGalleryFrames,
  seo: defaultSeoSettings,
  "meadow-scene": defaultMeadowScene,
};

export type SettingKey = keyof typeof defaultSettings;
