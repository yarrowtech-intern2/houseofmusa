// Shared domain types — mirror the Mongoose schemas in apps/api/src/models.
// Kept dependency-free so both Next.js apps and the API can import from here.

export interface BaseDocument {
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectType =
  | "erp"
  | "saas"
  | "enterprise-software"
  | "custom-software"
  | "ai-infrastructure"
  | "digital-transformation"
  | "cloud-solutions"
  | "web-mobile";

export interface Product extends BaseDocument {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ProjectType;
  techStack: string[];
  coverImage: string;
  gallery: string[];
  caseStudyUrl?: string;
  liveDemoUrl?: string;
  githubUrl?: string;
  featured: boolean;
  order: number;
  published: boolean;
}

export type EmploymentType = "full-time" | "part-time" | "contract" | "internship" | "remote";

export interface CareerRole extends BaseDocument {
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  description: string;
  responsibilities: string[];
  requirements: string[];
  published: boolean;
}

export type ApplicationStatus = "new" | "reviewing" | "interviewing" | "offered" | "rejected" | "hired";

export interface Application extends BaseDocument {
  roleId: string;
  fullName: string;
  email: string;
  phone: string;
  resumeUrl: string;
  coverLetterUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  expectedSalary?: string;
  experienceYears: number;
  skills: string[];
  availability: string;
  status: ApplicationStatus;
}

export type ContactBudget = "under-10k" | "10k-50k" | "50k-150k" | "150k-plus" | "not-sure";

export interface Contact extends BaseDocument {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  budget: ContactBudget;
  projectType: ProjectType | "other";
  message: string;
  status: "new" | "contacted" | "qualified" | "closed";
}

export type AdminRole = "super-admin" | "editor" | "recruiter";

export interface Admin extends BaseDocument {
  name: string;
  email: string;
  role: AdminRole;
}

export interface AnalyticsEvent extends BaseDocument {
  type: "page-view" | "contact-submit" | "application-submit" | "product-view" | "gallery-visit";
  path: string;
  meta?: Record<string, unknown>;
}

export interface Media extends BaseDocument {
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  category: "product" | "gallery-frame" | "homepage" | "misc";
}

export interface Setting extends BaseDocument {
  key: string;
  value: unknown;
}

export interface StorySectionContent {
  eyebrow: string;
  title: string;
  body: string;
  href?: string;
  linkLabel?: string;
}

export interface HomepageContent {
  heroTitle: string;
  heroSubtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  storySections: StorySectionContent[];
}

export interface ContactDetails {
  email: string;
  phone?: string;
  location?: string;
  address?: string;
  whatsappUrl?: string;
  calendlyUrl?: string;
}

export interface GalleryFrameAssignment {
  albumKey: `album${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;
  productSlug: string;
  label?: string;
  enabled: boolean;
}

export interface GalleryFramesSetting {
  frames: GalleryFrameAssignment[];
}

export interface SeoRouteSetting {
  path: string;
  title: string;
  description: string;
  ogImage?: string;
}

export interface SeoSettings {
  defaultTitle: string;
  defaultDescription: string;
  ogImage?: string;
  routes: SeoRouteSetting[];
}

export interface MeadowGrassSetting {
  height: number;
  density: number;
  bladeColor: string;
  tipColor: string;
  dryColor: string;
  dry: number;
}

export interface MeadowSeasonColorsSetting {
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
}

export interface MeadowTreeSetting {
  x: number;
  z: number;
  size: number;
  turn: number;
  sway: number;
  leafTint: string;
  barkTint: string;
}

/** "vehicle" in the engine - the house.glb occupies this slot. Paint/type
 * fields are dead weight left from the original van/car/bike geometry. */
export interface MeadowHouseSetting {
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
}

export interface MeadowMeadowPartsSetting {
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
}

export interface MeadowWeatherSetting {
  kind: "auto" | "clear" | "rain" | "snow";
  rain: number;
  snow: number;
  leafFall: number;
}

export interface MeadowSkySetting {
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
}

export interface MeadowPlacementSetting {
  x: number;
  y: number;
  angle: number;
  tilt: number;
}

export interface MeadowInteractionSetting {
  brush: number;
  spring: number;
  gusts: boolean;
  zoom: boolean;
}

export interface MeadowDaySetting {
  start: number;
  scroll: "wheel" | "page" | "off" | "auto";
  sensitivity: number;
}

export interface MeadowWindSetting {
  strength: number;
  direction: number;
}

export interface MeadowAdvancedSetting {
  camHeight: number;
  fov: number;
  camYaw: number;
  detail: number;
  pixelRatio: number;
}

/** Default scene for the home hero's MeadowSundown 3D renderer - mirrors
 * apps/web/src/components/home/MeadowControls.tsx's MeadowSceneConfig. */
export interface MeadowSceneSetting {
  background: string;
  season: "spring" | "summer" | "autumn" | "winter";
  weather: MeadowWeatherSetting;
  grass: MeadowGrassSetting;
  seasonColors: MeadowSeasonColorsSetting;
  tree: MeadowTreeSetting;
  vehicle: MeadowHouseSetting;
  meadow: MeadowMeadowPartsSetting;
  sky: MeadowSkySetting;
  placement: MeadowPlacementSetting;
  intro: boolean;
  interaction: MeadowInteractionSetting;
  day: MeadowDaySetting;
  wind: MeadowWindSetting;
  advanced: MeadowAdvancedSetting;
}

export interface SiteSettings {
  homepageContent?: HomepageContent;
  contactDetails?: ContactDetails;
  galleryFrames?: GalleryFramesSetting;
  seo?: SeoSettings;
  meadowScene?: MeadowSceneSetting;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  fieldErrors?: Record<string, string[]>;
}
