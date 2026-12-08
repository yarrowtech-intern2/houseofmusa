"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@hausofmusa/ui";
import {
  DEFAULT_ADVANCED,
  DEFAULT_BACKGROUND,
  DEFAULT_DAY,
  DEFAULT_GRASS,
  DEFAULT_INTERACTION,
  DEFAULT_INTRO,
  DEFAULT_MEADOW,
  DEFAULT_PLACEMENT,
  DEFAULT_SEASON,
  DEFAULT_SEASON_COLORS,
  DEFAULT_SKY,
  DEFAULT_TREE,
  DEFAULT_VEHICLE,
  DEFAULT_WEATHER,
  DEFAULT_WIND,
} from "@hausofmusa/meadow-scene";

export interface MeadowSceneConfig {
  background: string;
  season: typeof DEFAULT_SEASON;
  weather: typeof DEFAULT_WEATHER;
  grass: typeof DEFAULT_GRASS;
  seasonColors: typeof DEFAULT_SEASON_COLORS;
  tree: typeof DEFAULT_TREE;
  vehicle: typeof DEFAULT_VEHICLE;
  meadow: typeof DEFAULT_MEADOW;
  sky: typeof DEFAULT_SKY;
  placement: typeof DEFAULT_PLACEMENT;
  intro: boolean;
  interaction: typeof DEFAULT_INTERACTION;
  day: typeof DEFAULT_DAY;
  wind: typeof DEFAULT_WIND;
  advanced: typeof DEFAULT_ADVANCED;
}

// Tuned from a hand-picked panel session rather than the component's own
// neutral defaults above - best-effort read off slider positions in
// screenshots (no numeric readout exists on the sliders themselves). A
// first pass read several sliders (grass height, FOV, camera height) as more
// extreme than intended and produced a broken close-up-in-the-blades view,
// so the camera-framing-sensitive fields (vehicle/house position+size, FOV,
// camera height, grass height) are kept close to the engine's own neutral
// defaults here; only the clearly-unambiguous picks (toggles, dropdowns, and
// sliders visibly pinned near an end of their track) are carried over.
// `weather.kind` and `day.scroll` are forced to "auto" regardless of what
// was shown (the screenshots had them on "Clear" / "Page scroll") since the
// explicit ask was for day and weather to keep drifting on their own every
// ~30 minutes.
export const DEFAULT_MEADOW_SCENE_CONFIG: MeadowSceneConfig = {
  background: DEFAULT_BACKGROUND,
  season: "spring",
  weather: { kind: "auto", rain: 15, snow: 80, leafFall: 110 },
  grass: { ...DEFAULT_GRASS, height: 130, density: 150, dry: 30 },
  seasonColors: DEFAULT_SEASON_COLORS,
  tree: { ...DEFAULT_TREE, sway: 10 },
  vehicle: DEFAULT_VEHICLE,
  meadow: { ...DEFAULT_MEADOW, birds: 12, dandelions: 180, wildflowers: 180 },
  sky: {
    ...DEFAULT_SKY,
    warmth: -10,
    sunGlow: 140,
    rays: 140,
    stars: 110,
    moonSize: 110,
    meteors: 110,
    nightSky: 110,
  },
  // Left at the engine's own neutral framing - `angle` is a camera roll
  // (degrees), and even a modest value here reads as a visibly tilted
  // horizon once the camera settles into its resting pose.
  placement: DEFAULT_PLACEMENT,
  intro: DEFAULT_INTRO,
  interaction: { brush: 9.5, spring: 4.5, gusts: true, zoom: false },
  day: { start: 1.3, scroll: "auto", sensitivity: 9 },
  wind: { strength: 9.5, direction: 345 },
  advanced: DEFAULT_ADVANCED,
};

type ScalarKey = "background" | "season" | "intro";
type GroupKey = Exclude<keyof MeadowSceneConfig, ScalarKey>;

function Group({ title, children, first }: { title: string; children: React.ReactNode; first?: boolean }) {
  return (
    <div className={cn("space-y-2.5 pt-3", !first && "border-t border-white/10")}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-white/70">{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

function ColorInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="color"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="size-6 cursor-pointer rounded-md border border-white/20 bg-transparent p-0"
    />
  );
}

function Slider({
  value,
  min,
  max,
  step,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-24 accent-orange-500"
    />
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={cn(
        "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide transition",
        value ? "bg-orange-500 text-white" : "bg-white/10 text-white/70 hover:bg-white/20",
      )}
    >
      {value ? "On" : "Off"}
    </button>
  );
}

function Select<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[11px] text-white"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-black text-white">
          {o.label}
        </option>
      ))}
    </select>
  );
}

function PillSelect<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full px-2 py-1.5 text-[11px] font-medium transition",
            value === o.value ? "bg-orange-500 text-white" : "bg-white/10 text-white/70 hover:bg-white/20",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const SEASON_OPTIONS = [
  { value: "spring" as const, label: "Spring" },
  { value: "summer" as const, label: "Summer" },
  { value: "autumn" as const, label: "Autumn" },
  { value: "winter" as const, label: "Winter" },
];

const WEATHER_OPTIONS = [
  { value: "auto" as const, label: "Auto" },
  { value: "clear" as const, label: "Clear" },
  { value: "rain" as const, label: "Rain" },
  { value: "snow" as const, label: "Snow" },
];

const SCROLL_OPTIONS = [
  { value: "auto" as const, label: "Auto-cycle" },
  { value: "wheel" as const, label: "Wheel scrub" },
  { value: "page" as const, label: "Page scroll" },
  { value: "off" as const, label: "Frozen" },
];

/**
 * Public, visitor-facing scene controls for the home hero's MeadowSundown
 * renderer - floating button bottom-left, opens a panel mirroring every
 * group the component originally exposed as Framer property controls
 * (background/grass/season colors/house/meadow/season/weather/tree/sky/
 * placement/intro/interaction/day/wind). Each visitor's choices only affect
 * their own live view (local React state, nothing persisted server-side);
 * day and weather otherwise drift on their own (MeadowSundown's "auto" day
 * scroll mode and "auto" weather kind).
 *
 * Two groups from the original panel are intentionally thinner here:
 * - "House" (formerly "Vehicle") only exposes show/position/size/turn/tint -
 *   the paint-color and type fields were for the procedural van/car/bike
 *   geometry that got replaced by the loaded house.glb, so they're dead
 *   weight now (`tint` reuses the one color slot that still does something,
 *   see MeadowSundown's HOUSE_FRAG uTint).
 * - "Advanced" omits `detail` - it's read once at mount to size grass
 *   instancing, not re-read per frame, so a live slider for it would silently
 *   do nothing without a full remount.
 */
export function MeadowControls({
  config,
  onChange,
}: {
  config: MeadowSceneConfig;
  onChange: (next: MeadowSceneConfig) => void;
}) {
  const [open, setOpen] = useState(false);

  const setScalar = <K extends ScalarKey>(key: K, value: MeadowSceneConfig[K]) =>
    onChange({ ...config, [key]: value });
  const setGroup = <K extends GroupKey>(key: K, patch: Partial<MeadowSceneConfig[K]>) =>
    onChange({ ...config, [key]: { ...config[key], ...patch } });

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-start px-6">
      <div className="pointer-events-auto flex flex-col items-start gap-3">
        {open && (
          <div className="max-h-[75vh] w-80 overflow-y-auto rounded-3xl border border-white/15 bg-black/70 p-5 text-white shadow-xl backdrop-blur-xl">
            <div className="mb-1 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Scene</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
                aria-label="Close scene controls"
              >
                <X className="size-4" />
              </button>
            </div>

            <Group title="Background" first>
              <Row label="Color">
                <ColorInput value={config.background} onChange={(v) => setScalar("background", v)} />
              </Row>
            </Group>

            <Group title="Grass">
              <Row label="Height">
                <Slider value={config.grass.height} min={20} max={300} step={5} onChange={(v) => setGroup("grass", { height: v })} />
              </Row>
              <Row label="Density">
                <Slider value={config.grass.density} min={10} max={200} step={5} onChange={(v) => setGroup("grass", { density: v })} />
              </Row>
              <Row label="Dryness">
                <Slider value={config.grass.dry} min={0} max={60} step={1} onChange={(v) => setGroup("grass", { dry: v })} />
              </Row>
              <Row label="Blade">
                <ColorInput value={config.grass.bladeColor} onChange={(v) => setGroup("grass", { bladeColor: v })} />
              </Row>
              <Row label="Tip">
                <ColorInput value={config.grass.tipColor} onChange={(v) => setGroup("grass", { tipColor: v })} />
              </Row>
              <Row label="Dry patch">
                <ColorInput value={config.grass.dryColor} onChange={(v) => setGroup("grass", { dryColor: v })} />
              </Row>
            </Group>

            <Group title="Season colors">
              <Row label="Spring blade">
                <ColorInput value={config.seasonColors.springBlade} onChange={(v) => setGroup("seasonColors", { springBlade: v })} />
              </Row>
              <Row label="Spring tip">
                <ColorInput value={config.seasonColors.springTip} onChange={(v) => setGroup("seasonColors", { springTip: v })} />
              </Row>
              <Row label="Autumn blade">
                <ColorInput value={config.seasonColors.autumnBlade} onChange={(v) => setGroup("seasonColors", { autumnBlade: v })} />
              </Row>
              <Row label="Autumn tip">
                <ColorInput value={config.seasonColors.autumnTip} onChange={(v) => setGroup("seasonColors", { autumnTip: v })} />
              </Row>
              <Row label="Winter blade">
                <ColorInput value={config.seasonColors.winterBlade} onChange={(v) => setGroup("seasonColors", { winterBlade: v })} />
              </Row>
              <Row label="Winter tip">
                <ColorInput value={config.seasonColors.winterTip} onChange={(v) => setGroup("seasonColors", { winterTip: v })} />
              </Row>
              <Row label="Blossom">
                <ColorInput value={config.seasonColors.blossom} onChange={(v) => setGroup("seasonColors", { blossom: v })} />
              </Row>
              <Row label="Autumn leaf A">
                <ColorInput value={config.seasonColors.leafA} onChange={(v) => setGroup("seasonColors", { leafA: v })} />
              </Row>
              <Row label="Autumn leaf B">
                <ColorInput value={config.seasonColors.leafB} onChange={(v) => setGroup("seasonColors", { leafB: v })} />
              </Row>
              <Row label="Autumn leaf C">
                <ColorInput value={config.seasonColors.leafC} onChange={(v) => setGroup("seasonColors", { leafC: v })} />
              </Row>
              <Row label="Snow">
                <ColorInput value={config.seasonColors.snow} onChange={(v) => setGroup("seasonColors", { snow: v })} />
              </Row>
            </Group>

            <Group title="House">
              <Row label="Show">
                <Toggle value={config.vehicle.show} onChange={(v) => setGroup("vehicle", { show: v })} />
              </Row>
              <Row label="Position X">
                <Slider value={config.vehicle.x} min={-20} max={20} step={0.1} onChange={(v) => setGroup("vehicle", { x: v })} />
              </Row>
              <Row label="Position Z">
                <Slider value={config.vehicle.z} min={-40} max={10} step={0.1} onChange={(v) => setGroup("vehicle", { z: v })} />
              </Row>
              <Row label="Size">
                <Slider value={config.vehicle.size} min={20} max={300} step={5} onChange={(v) => setGroup("vehicle", { size: v })} />
              </Row>
              <Row label="Turn">
                <Slider value={config.vehicle.turn} min={-180} max={180} step={1} onChange={(v) => setGroup("vehicle", { turn: v })} />
              </Row>
              <Row label="Tint">
                <ColorInput value={config.vehicle.body} onChange={(v) => setGroup("vehicle", { body: v })} />
              </Row>
            </Group>

            <Group title="Meadow">
              <Row label="Tree">
                <Toggle value={config.meadow.tree} onChange={(v) => setGroup("meadow", { tree: v })} />
              </Row>
              <Row label="Birds">
                <Slider value={config.meadow.birds} min={0} max={14} step={1} onChange={(v) => setGroup("meadow", { birds: v })} />
              </Row>
              <Row label="Squirrel">
                <Toggle value={config.meadow.squirrel} onChange={(v) => setGroup("meadow", { squirrel: v })} />
              </Row>
              <Row label="Swallows">
                <Toggle value={config.meadow.swallows} onChange={(v) => setGroup("meadow", { swallows: v })} />
              </Row>
              <Row label="Dandelions">
                <Slider value={config.meadow.dandelions} min={0} max={200} step={5} onChange={(v) => setGroup("meadow", { dandelions: v })} />
              </Row>
              <Row label="Wildflowers">
                <Slider value={config.meadow.wildflowers} min={0} max={200} step={5} onChange={(v) => setGroup("meadow", { wildflowers: v })} />
              </Row>
              <Row label="Motes">
                <Toggle value={config.meadow.motes} onChange={(v) => setGroup("meadow", { motes: v })} />
              </Row>
              <Row label="Flower A">
                <ColorInput value={config.meadow.flowerA} onChange={(v) => setGroup("meadow", { flowerA: v })} />
              </Row>
              <Row label="Flower B">
                <ColorInput value={config.meadow.flowerB} onChange={(v) => setGroup("meadow", { flowerB: v })} />
              </Row>
              <Row label="Flower C">
                <ColorInput value={config.meadow.flowerC} onChange={(v) => setGroup("meadow", { flowerC: v })} />
              </Row>
            </Group>

            <Group title="Season">
              <PillSelect value={config.season} options={SEASON_OPTIONS} onChange={(v) => setScalar("season", v)} />
            </Group>

            <Group title="Weather">
              <PillSelect value={config.weather.kind} options={WEATHER_OPTIONS} onChange={(v) => setGroup("weather", { kind: v })} />
              <Row label="Rain amount">
                <Slider value={config.weather.rain} min={0} max={200} step={5} onChange={(v) => setGroup("weather", { rain: v })} />
              </Row>
              <Row label="Snow amount">
                <Slider value={config.weather.snow} min={0} max={200} step={5} onChange={(v) => setGroup("weather", { snow: v })} />
              </Row>
              <Row label="Leaf fall">
                <Slider value={config.weather.leafFall} min={0} max={200} step={5} onChange={(v) => setGroup("weather", { leafFall: v })} />
              </Row>
            </Group>

            <Group title="Tree">
              <Row label="Position X">
                <Slider value={config.tree.x} min={-20} max={40} step={0.5} onChange={(v) => setGroup("tree", { x: v })} />
              </Row>
              <Row label="Position Z">
                <Slider value={config.tree.z} min={-60} max={10} step={0.5} onChange={(v) => setGroup("tree", { z: v })} />
              </Row>
              <Row label="Size">
                <Slider value={config.tree.size} min={20} max={300} step={5} onChange={(v) => setGroup("tree", { size: v })} />
              </Row>
              <Row label="Turn">
                <Slider value={config.tree.turn} min={-180} max={180} step={1} onChange={(v) => setGroup("tree", { turn: v })} />
              </Row>
              <Row label="Sway">
                <Slider value={config.tree.sway} min={0} max={10} step={0.5} onChange={(v) => setGroup("tree", { sway: v })} />
              </Row>
              <Row label="Leaf tint">
                <ColorInput value={config.tree.leafTint} onChange={(v) => setGroup("tree", { leafTint: v })} />
              </Row>
              <Row label="Bark tint">
                <ColorInput value={config.tree.barkTint} onChange={(v) => setGroup("tree", { barkTint: v })} />
              </Row>
            </Group>

            <Group title="Sky">
              <Row label="Exposure">
                <Slider value={config.sky.exposure} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { exposure: v })} />
              </Row>
              <Row label="Warmth">
                <Slider value={config.sky.warmth} min={-100} max={100} step={5} onChange={(v) => setGroup("sky", { warmth: v })} />
              </Row>
              <Row label="Sun size">
                <Slider value={config.sky.sunSize} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { sunSize: v })} />
              </Row>
              <Row label="Sun glow">
                <Slider value={config.sky.sunGlow} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { sunGlow: v })} />
              </Row>
              <Row label="Rays">
                <Slider value={config.sky.rays} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { rays: v })} />
              </Row>
              <Row label="Haze">
                <Slider value={config.sky.haze} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { haze: v })} />
              </Row>
              <Row label="Stars">
                <Slider value={config.sky.stars} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { stars: v })} />
              </Row>
              <Row label="Moon size">
                <Slider value={config.sky.moonSize} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { moonSize: v })} />
              </Row>
              <Row label="Meteors">
                <Slider value={config.sky.meteors} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { meteors: v })} />
              </Row>
              <Row label="Night sky">
                <Slider value={config.sky.nightSky} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { nightSky: v })} />
              </Row>
            </Group>

            <Group title="Placement">
              <Row label="Frame X">
                <Slider value={config.placement.x} min={-50} max={50} step={1} onChange={(v) => setGroup("placement", { x: v })} />
              </Row>
              <Row label="Frame Y">
                <Slider value={config.placement.y} min={-50} max={50} step={1} onChange={(v) => setGroup("placement", { y: v })} />
              </Row>
              <Row label="Angle">
                <Slider value={config.placement.angle} min={-180} max={180} step={1} onChange={(v) => setGroup("placement", { angle: v })} />
              </Row>
              <Row label="Tilt">
                <Slider value={config.placement.tilt} min={-90} max={90} step={1} onChange={(v) => setGroup("placement", { tilt: v })} />
              </Row>
            </Group>

            <Group title="Intro">
              <Row label="Play intro">
                <Toggle value={config.intro} onChange={(v) => setScalar("intro", v)} />
              </Row>
            </Group>

            <Group title="Interaction">
              <Row label="Grass brush">
                <Slider value={config.interaction.brush} min={0} max={10} step={0.5} onChange={(v) => setGroup("interaction", { brush: v })} />
              </Row>
              <Row label="Spring back">
                <Slider value={config.interaction.spring} min={0} max={10} step={0.5} onChange={(v) => setGroup("interaction", { spring: v })} />
              </Row>
              <Row label="Click gusts">
                <Toggle value={config.interaction.gusts} onChange={(v) => setGroup("interaction", { gusts: v })} />
              </Row>
              <Row label="Click zoom">
                <Toggle value={config.interaction.zoom} onChange={(v) => setGroup("interaction", { zoom: v })} />
              </Row>
            </Group>

            <Group title="Day">
              <Row label="Mode">
                <Select value={config.day.scroll} options={SCROLL_OPTIONS} onChange={(v) => setGroup("day", { scroll: v })} />
              </Row>
              <Row label="Time (frozen/start)">
                <Slider
                  value={config.day.start}
                  min={0}
                  max={3}
                  step={0.05}
                  onChange={(v) => setGroup("day", { start: v })}
                />
              </Row>
              <Row label="Scrub sensitivity">
                <Slider
                  value={config.day.sensitivity}
                  min={1}
                  max={10}
                  step={0.5}
                  onChange={(v) => setGroup("day", { sensitivity: v })}
                />
              </Row>
            </Group>

            <Group title="Wind">
              <Row label="Strength">
                <Slider value={config.wind.strength} min={0} max={10} step={0.5} onChange={(v) => setGroup("wind", { strength: v })} />
              </Row>
              <Row label="Direction">
                <Slider value={config.wind.direction} min={0} max={360} step={1} onChange={(v) => setGroup("wind", { direction: v })} />
              </Row>
            </Group>

            <Group title="Advanced">
              <Row label="Camera height">
                <Slider value={config.advanced.camHeight} min={0.3} max={6} step={0.05} onChange={(v) => setGroup("advanced", { camHeight: v })} />
              </Row>
              <Row label="Field of view">
                <Slider value={config.advanced.fov} min={20} max={90} step={1} onChange={(v) => setGroup("advanced", { fov: v })} />
              </Row>
              <Row label="Camera yaw">
                <Slider value={config.advanced.camYaw} min={-180} max={180} step={1} onChange={(v) => setGroup("advanced", { camYaw: v })} />
              </Row>
              <Row label="Pixel ratio">
                <Slider value={config.advanced.pixelRatio} min={0.75} max={2} step={0.05} onChange={(v) => setGroup("advanced", { pixelRatio: v })} />
              </Row>
            </Group>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close scene controls" : "Customize the scene"}
          className="flex size-12 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white shadow-xl backdrop-blur-xl transition hover:bg-black/70"
        >
          <SlidersHorizontal className="size-5" />
        </button>
      </div>
    </div>
  );
}
