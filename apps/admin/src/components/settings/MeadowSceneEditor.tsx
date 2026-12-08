"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Save } from "lucide-react";
import type { MeadowSceneSetting } from "@hausofmusa/types";
import { Button, Input, Label, cn } from "@hausofmusa/ui";
import { DataError, updateSetting } from "@hausofmusa/data";
import { getBrowserDb } from "@/lib/supabase/browser";

// Dynamic + ssr:false: this constructs a raw WebGLRenderer in an effect and
// has no reason to run during the server render pass - same pattern
// apps/web's ExperienceProvider already uses for the same component.
const MeadowSundown = dynamic(() => import("@hausofmusa/meadow-scene").then((m) => m.MeadowSundown), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-xs text-foreground/40 dark:text-white/40">
      Loading preview…
    </div>
  ),
});

type ScalarKey = "background" | "season" | "intro";
type GroupKey = Exclude<keyof MeadowSceneSetting, ScalarKey>;

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-foreground/8 p-4 dark:border-white/10 sm:p-5">
      <h2 className="font-display text-lg font-semibold text-foreground dark:text-white">{title}</h2>
      {description && <p className="mt-1 text-xs text-foreground/45 dark:text-white/45">{description}</p>}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function NumberField({
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full accent-primary"
      />
      <Input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-9 w-20 shrink-0 px-2 text-xs"
      />
    </div>
  );
}

function ColorField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-foreground/12 bg-transparent p-0 dark:border-white/15"
      />
      <Input value={value} onChange={(e) => onChange(e.target.value)} className="h-9 text-xs" />
    </div>
  );
}

function ToggleField({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={cn(
        "h-9 w-full rounded-xl text-xs font-semibold uppercase tracking-wide transition",
        value
          ? "bg-primary text-white"
          : "bg-foreground/[0.06] text-foreground/60 hover:bg-foreground/10 dark:bg-white/[0.08] dark:text-white/60 dark:hover:bg-white/15",
      )}
    >
      {value ? "On" : "Off"}
    </button>
  );
}

function SelectField<T extends string>({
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
      className="h-9 rounded-xl border border-foreground/12 bg-white/70 px-3 text-xs text-foreground dark:border-white/15 dark:bg-white/[0.08] dark:text-white"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

const SEASON_OPTIONS = [
  { value: "spring" as const, label: "Spring" },
  { value: "summer" as const, label: "Summer" },
  { value: "autumn" as const, label: "Autumn" },
  { value: "winter" as const, label: "Winter" },
];
const WEATHER_OPTIONS = [
  { value: "auto" as const, label: "Auto (drifts on its own)" },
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
const VEHICLE_TYPE_OPTIONS = [
  { value: "van" as const, label: "Van (unused - house.glb always renders)" },
  { value: "car" as const, label: "Car (unused)" },
  { value: "bike" as const, label: "Bike (unused)" },
];
const LIGHTS_OPTIONS = [
  { value: "auto" as const, label: "Auto (unused)" },
  { value: "on" as const, label: "On (unused)" },
  { value: "off" as const, label: "Off (unused)" },
];

/**
 * Admin-only editor for the home hero's MeadowSundown 3D scene default -
 * persisted to the "meadow-scene" setting, read by apps/web's
 * getPublicSiteSettings() to seed every fresh visitor's initial view. The
 * visitor-facing panel (apps/web's MeadowControls) can still override this
 * live for that one visitor's session, but a reload always falls back to
 * whatever is saved here.
 */
export function MeadowSceneEditor({ meadowScene }: { meadowScene: MeadowSceneSetting }) {
  const router = useRouter();
  const [scene, setScene] = useState(meadowScene);
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const setScalar = <K extends ScalarKey>(key: K, value: MeadowSceneSetting[K]) =>
    setScene((current) => ({ ...current, [key]: value }));
  const setGroup = <K extends GroupKey>(key: K, patch: Partial<MeadowSceneSetting[K]>) =>
    setScene((current) => ({ ...current, [key]: { ...current[key], ...patch } }));

  const save = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      await updateSetting(getBrowserDb(), "meadow-scene", scene);
      setMessage("Saved. Every fresh visitor to the home page now starts from this scene.");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof DataError ? err.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground dark:text-white">
            Meadow Scene
          </h1>
          <p className="mt-1 text-sm text-foreground/50 dark:text-white/50">
            Default look of the home page&rsquo;s 3D meadow/house hero. Visitors can nudge things live via the
            scene-settings button on the home page, but a reload always comes back to what&rsquo;s saved here.
          </p>
        </div>
        <Button onClick={save} disabled={isSaving} className="w-full sm:w-auto">
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {message && (
        <p className="rounded-xl bg-foreground/[0.04] px-4 py-3 text-sm text-foreground/60 dark:bg-white/[0.05] dark:text-white/65">
          {message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[34rem_1fr] xl:items-start">
        {/* top-20: the dashboard's own topbar is `sticky top-0` and roughly
            4.5rem tall, so a smaller offset here would stick the preview
            partly behind it instead of clearing it. */}
        <div className="xl:sticky xl:top-20">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-foreground/8 bg-black dark:border-white/10">
            <MeadowSundown
              style={{ position: "absolute", inset: 0 }}
              hasModel
              background={scene.background}
              season={scene.season}
              weather={scene.weather}
              grass={scene.grass}
              seasonColors={scene.seasonColors}
              tree={scene.tree}
              vehicle={scene.vehicle}
              meadow={scene.meadow}
              sky={scene.sky}
              placement={scene.placement}
              intro={scene.intro}
              interaction={scene.interaction}
              day={scene.day}
              wind={scene.wind}
              advanced={scene.advanced}
            />
          </div>
          <p className="mt-2 text-xs text-foreground/40 dark:text-white/40">
            Live preview - updates as you edit the fields below. Loads the real house.glb, so the first render takes a
            few seconds.
          </p>
        </div>

        <div className="space-y-6">
          <Section title="Background">
            <Field label="Color">
              <ColorField value={scene.background} onChange={(v) => setScalar("background", v)} />
            </Field>
          </Section>

      <Section title="Season & Weather" description="Weather set to Auto drifts on its own every few minutes.">
        <Field label="Season">
          <SelectField value={scene.season} options={SEASON_OPTIONS} onChange={(v) => setScalar("season", v)} />
        </Field>
        <Field label="Weather">
          <SelectField value={scene.weather.kind} options={WEATHER_OPTIONS} onChange={(v) => setGroup("weather", { kind: v })} />
        </Field>
        <Field label="Rain amount">
          <NumberField value={scene.weather.rain} min={0} max={200} step={5} onChange={(v) => setGroup("weather", { rain: v })} />
        </Field>
        <Field label="Snow amount">
          <NumberField value={scene.weather.snow} min={0} max={200} step={5} onChange={(v) => setGroup("weather", { snow: v })} />
        </Field>
        <Field label="Leaf fall">
          <NumberField value={scene.weather.leafFall} min={0} max={200} step={5} onChange={(v) => setGroup("weather", { leafFall: v })} />
        </Field>
      </Section>

      <Section title="Grass">
        <Field label="Height">
          <NumberField value={scene.grass.height} min={20} max={300} step={5} onChange={(v) => setGroup("grass", { height: v })} />
        </Field>
        <Field label="Density">
          <NumberField value={scene.grass.density} min={10} max={200} step={5} onChange={(v) => setGroup("grass", { density: v })} />
        </Field>
        <Field label="Dryness">
          <NumberField value={scene.grass.dry} min={0} max={60} step={1} onChange={(v) => setGroup("grass", { dry: v })} />
        </Field>
        <Field label="Blade color">
          <ColorField value={scene.grass.bladeColor} onChange={(v) => setGroup("grass", { bladeColor: v })} />
        </Field>
        <Field label="Tip color">
          <ColorField value={scene.grass.tipColor} onChange={(v) => setGroup("grass", { tipColor: v })} />
        </Field>
        <Field label="Dry patch color">
          <ColorField value={scene.grass.dryColor} onChange={(v) => setGroup("grass", { dryColor: v })} />
        </Field>
      </Section>

      <Section title="Season Colors">
        <Field label="Spring blade">
          <ColorField value={scene.seasonColors.springBlade} onChange={(v) => setGroup("seasonColors", { springBlade: v })} />
        </Field>
        <Field label="Spring tip">
          <ColorField value={scene.seasonColors.springTip} onChange={(v) => setGroup("seasonColors", { springTip: v })} />
        </Field>
        <Field label="Autumn blade">
          <ColorField value={scene.seasonColors.autumnBlade} onChange={(v) => setGroup("seasonColors", { autumnBlade: v })} />
        </Field>
        <Field label="Autumn tip">
          <ColorField value={scene.seasonColors.autumnTip} onChange={(v) => setGroup("seasonColors", { autumnTip: v })} />
        </Field>
        <Field label="Winter blade">
          <ColorField value={scene.seasonColors.winterBlade} onChange={(v) => setGroup("seasonColors", { winterBlade: v })} />
        </Field>
        <Field label="Winter tip">
          <ColorField value={scene.seasonColors.winterTip} onChange={(v) => setGroup("seasonColors", { winterTip: v })} />
        </Field>
        <Field label="Blossom">
          <ColorField value={scene.seasonColors.blossom} onChange={(v) => setGroup("seasonColors", { blossom: v })} />
        </Field>
        <Field label="Autumn leaf A">
          <ColorField value={scene.seasonColors.leafA} onChange={(v) => setGroup("seasonColors", { leafA: v })} />
        </Field>
        <Field label="Autumn leaf B">
          <ColorField value={scene.seasonColors.leafB} onChange={(v) => setGroup("seasonColors", { leafB: v })} />
        </Field>
        <Field label="Autumn leaf C">
          <ColorField value={scene.seasonColors.leafC} onChange={(v) => setGroup("seasonColors", { leafC: v })} />
        </Field>
        <Field label="Snow">
          <ColorField value={scene.seasonColors.snow} onChange={(v) => setGroup("seasonColors", { snow: v })} />
        </Field>
      </Section>

      <Section title="House" description="'Vehicle' in the engine - house.glb renders here regardless of type/paint fields below, which are dead weight left from the original van/car/bike geometry.">
        <Field label="Show">
          <ToggleField value={scene.vehicle.show} onChange={(v) => setGroup("vehicle", { show: v })} />
        </Field>
        <Field label="Position X">
          <NumberField value={scene.vehicle.x} min={-20} max={20} step={0.1} onChange={(v) => setGroup("vehicle", { x: v })} />
        </Field>
        <Field label="Position Z">
          <NumberField value={scene.vehicle.z} min={-40} max={10} step={0.1} onChange={(v) => setGroup("vehicle", { z: v })} />
        </Field>
        <Field label="Size">
          <NumberField value={scene.vehicle.size} min={20} max={300} step={5} onChange={(v) => setGroup("vehicle", { size: v })} />
        </Field>
        <Field label="Turn">
          <NumberField value={scene.vehicle.turn} min={-180} max={180} step={1} onChange={(v) => setGroup("vehicle", { turn: v })} />
        </Field>
        <Field label="Tint">
          <ColorField value={scene.vehicle.body} onChange={(v) => setGroup("vehicle", { body: v })} />
        </Field>
        <Field label="Type (unused)">
          <SelectField value={scene.vehicle.type} options={VEHICLE_TYPE_OPTIONS} onChange={(v) => setGroup("vehicle", { type: v })} />
        </Field>
        <Field label="Lights mode (unused)">
          <SelectField value={scene.vehicle.lights} options={LIGHTS_OPTIONS} onChange={(v) => setGroup("vehicle", { lights: v })} />
        </Field>
      </Section>

      <Section title="Meadow">
        <Field label="Tree visible">
          <ToggleField value={scene.meadow.tree} onChange={(v) => setGroup("meadow", { tree: v })} />
        </Field>
        <Field label="Birds">
          <NumberField value={scene.meadow.birds} min={0} max={14} step={1} onChange={(v) => setGroup("meadow", { birds: v })} />
        </Field>
        <Field label="Squirrel">
          <ToggleField value={scene.meadow.squirrel} onChange={(v) => setGroup("meadow", { squirrel: v })} />
        </Field>
        <Field label="Swallows">
          <ToggleField value={scene.meadow.swallows} onChange={(v) => setGroup("meadow", { swallows: v })} />
        </Field>
        <Field label="Dandelions">
          <NumberField value={scene.meadow.dandelions} min={0} max={200} step={5} onChange={(v) => setGroup("meadow", { dandelions: v })} />
        </Field>
        <Field label="Wildflowers">
          <NumberField value={scene.meadow.wildflowers} min={0} max={200} step={5} onChange={(v) => setGroup("meadow", { wildflowers: v })} />
        </Field>
        <Field label="Motes">
          <ToggleField value={scene.meadow.motes} onChange={(v) => setGroup("meadow", { motes: v })} />
        </Field>
        <Field label="Flower A">
          <ColorField value={scene.meadow.flowerA} onChange={(v) => setGroup("meadow", { flowerA: v })} />
        </Field>
        <Field label="Flower B">
          <ColorField value={scene.meadow.flowerB} onChange={(v) => setGroup("meadow", { flowerB: v })} />
        </Field>
        <Field label="Flower C">
          <ColorField value={scene.meadow.flowerC} onChange={(v) => setGroup("meadow", { flowerC: v })} />
        </Field>
      </Section>

      <Section title="Tree">
        <Field label="Position X">
          <NumberField value={scene.tree.x} min={-20} max={40} step={0.5} onChange={(v) => setGroup("tree", { x: v })} />
        </Field>
        <Field label="Position Z">
          <NumberField value={scene.tree.z} min={-60} max={10} step={0.5} onChange={(v) => setGroup("tree", { z: v })} />
        </Field>
        <Field label="Size">
          <NumberField value={scene.tree.size} min={20} max={300} step={5} onChange={(v) => setGroup("tree", { size: v })} />
        </Field>
        <Field label="Turn">
          <NumberField value={scene.tree.turn} min={-180} max={180} step={1} onChange={(v) => setGroup("tree", { turn: v })} />
        </Field>
        <Field label="Sway">
          <NumberField value={scene.tree.sway} min={0} max={10} step={0.5} onChange={(v) => setGroup("tree", { sway: v })} />
        </Field>
        <Field label="Leaf tint">
          <ColorField value={scene.tree.leafTint} onChange={(v) => setGroup("tree", { leafTint: v })} />
        </Field>
        <Field label="Bark tint">
          <ColorField value={scene.tree.barkTint} onChange={(v) => setGroup("tree", { barkTint: v })} />
        </Field>
      </Section>

      <Section title="Sky">
        <Field label="Exposure">
          <NumberField value={scene.sky.exposure} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { exposure: v })} />
        </Field>
        <Field label="Warmth">
          <NumberField value={scene.sky.warmth} min={-100} max={100} step={5} onChange={(v) => setGroup("sky", { warmth: v })} />
        </Field>
        <Field label="Sun size">
          <NumberField value={scene.sky.sunSize} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { sunSize: v })} />
        </Field>
        <Field label="Sun glow">
          <NumberField value={scene.sky.sunGlow} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { sunGlow: v })} />
        </Field>
        <Field label="Rays">
          <NumberField value={scene.sky.rays} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { rays: v })} />
        </Field>
        <Field label="Haze">
          <NumberField value={scene.sky.haze} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { haze: v })} />
        </Field>
        <Field label="Stars">
          <NumberField value={scene.sky.stars} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { stars: v })} />
        </Field>
        <Field label="Moon size">
          <NumberField value={scene.sky.moonSize} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { moonSize: v })} />
        </Field>
        <Field label="Meteors">
          <NumberField value={scene.sky.meteors} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { meteors: v })} />
        </Field>
        <Field label="Night sky">
          <NumberField value={scene.sky.nightSky} min={0} max={200} step={5} onChange={(v) => setGroup("sky", { nightSky: v })} />
        </Field>
      </Section>

      <Section title="Placement" description="Camera framing offsets - angle/tilt roll and pitch the whole view, use sparingly.">
        <Field label="Frame X">
          <NumberField value={scene.placement.x} min={-50} max={50} step={1} onChange={(v) => setGroup("placement", { x: v })} />
        </Field>
        <Field label="Frame Y">
          <NumberField value={scene.placement.y} min={-50} max={50} step={1} onChange={(v) => setGroup("placement", { y: v })} />
        </Field>
        <Field label="Angle (roll)">
          <NumberField value={scene.placement.angle} min={-180} max={180} step={1} onChange={(v) => setGroup("placement", { angle: v })} />
        </Field>
        <Field label="Tilt (pitch)">
          <NumberField value={scene.placement.tilt} min={-90} max={90} step={1} onChange={(v) => setGroup("placement", { tilt: v })} />
        </Field>
      </Section>

      <Section title="Intro & Interaction">
        <Field label="Play intro">
          <ToggleField value={scene.intro} onChange={(v) => setScalar("intro", v)} />
        </Field>
        <Field label="Grass brush strength">
          <NumberField value={scene.interaction.brush} min={0} max={10} step={0.5} onChange={(v) => setGroup("interaction", { brush: v })} />
        </Field>
        <Field label="Spring-back strength">
          <NumberField value={scene.interaction.spring} min={0} max={10} step={0.5} onChange={(v) => setGroup("interaction", { spring: v })} />
        </Field>
        <Field label="Click gusts">
          <ToggleField value={scene.interaction.gusts} onChange={(v) => setGroup("interaction", { gusts: v })} />
        </Field>
        <Field label="Click-to-zoom">
          <ToggleField value={scene.interaction.zoom} onChange={(v) => setGroup("interaction", { zoom: v })} />
        </Field>
      </Section>

      <Section title="Day Cycle" description="On Auto, the day (and weather above, if set to Auto) drift on their own over roughly 30 minutes.">
        <Field label="Mode">
          <SelectField value={scene.day.scroll} options={SCROLL_OPTIONS} onChange={(v) => setGroup("day", { scroll: v })} />
        </Field>
        <Field label="Start time (0=noon, 3=night)">
          <NumberField value={scene.day.start} min={0} max={3} step={0.05} onChange={(v) => setGroup("day", { start: v })} />
        </Field>
        <Field label="Scrub sensitivity">
          <NumberField value={scene.day.sensitivity} min={1} max={10} step={0.5} onChange={(v) => setGroup("day", { sensitivity: v })} />
        </Field>
      </Section>

      <Section title="Wind">
        <Field label="Strength">
          <NumberField value={scene.wind.strength} min={0} max={10} step={0.5} onChange={(v) => setGroup("wind", { strength: v })} />
        </Field>
        <Field label="Direction (degrees)">
          <NumberField value={scene.wind.direction} min={0} max={360} step={1} onChange={(v) => setGroup("wind", { direction: v })} />
        </Field>
      </Section>

      <Section title="Advanced" description="Camera-framing fields - keep changes modest, these are the most likely to visibly break the shot.">
        <Field label="Camera height">
          <NumberField value={scene.advanced.camHeight} min={0.3} max={6} step={0.05} onChange={(v) => setGroup("advanced", { camHeight: v })} />
        </Field>
        <Field label="Field of view">
          <NumberField value={scene.advanced.fov} min={20} max={90} step={1} onChange={(v) => setGroup("advanced", { fov: v })} />
        </Field>
        <Field label="Camera yaw">
          <NumberField value={scene.advanced.camYaw} min={-180} max={180} step={1} onChange={(v) => setGroup("advanced", { camYaw: v })} />
        </Field>
        <Field label="Pixel ratio">
          <NumberField value={scene.advanced.pixelRatio} min={0.5} max={2} step={0.05} onChange={(v) => setGroup("advanced", { pixelRatio: v })} />
        </Field>
        <Field label="Grass detail (requires reload to take effect)">
          <NumberField value={scene.advanced.detail} min={20} max={150} step={5} onChange={(v) => setGroup("advanced", { detail: v })} />
        </Field>
      </Section>
        </div>
      </div>
    </div>
  );
}
