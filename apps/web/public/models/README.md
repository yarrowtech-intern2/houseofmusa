# 3D Models

- `house.glb` — the headquarters model used in the cinematic home page hero
  (`three/components/HeadquartersModel.tsx`). Loaded automatically since the
  file is present; `app/(site)/page.tsx` checks for it via `fs.existsSync`
  and falls back to a procedural placeholder if it's ever removed.

  This is house-only geometry, extracted from an earlier export that also
  bundled a "Winter_Trees"/"Snow_" environment asset pack in the same file.
  The editable source is `assets/blender/house.blend`; the extraction
  pipeline (import -> strip environment objects -> recenter/rescale ->
  re-export with Draco compression) lives in `tools/blender/extract_house.py`
  and is re-runnable. The export is pre-centered at world origin, base
  flush with y=0, scaled to 8 units wide — no manual scale/offset math
  needed when loading it.

  A real, swingable front door was added on top of this
  (`tools/blender/add_door.py`) at the ground-floor entrance, which
  previously had only a flat painted-on door texture with no actual
  geometry. The relevant nodes in the glTF scene graph:
  - `Door_Hinge` — an empty at the door's hinge-side vertical edge.
    Rotating its local Z axis (e.g. 0 -> ~-110°) is what opens/closes the
    door; `Door_Leaf` and `Door_Handle` are parented under it so they
    swing together.
  - `Door_Frame_Left` / `Door_Frame_Right` / `Door_Frame_Top` /
    `Door_Threshold` — static trim around the opening, unaffected by the
    hinge rotation.

- `gallery.glb` — the gallery environment, for the first-person 3D gallery
  (`docs/ROADMAP.md` phase 3). Not wired up yet.

- `grounds.glb` — the environment map surrounding the house: rolling
  grass terrain and a horizon of mountains (`three/components/GroundsModel.tsx`,
  loaded independently of `house.glb` into the same scene —
  `three/scenes/ExperienceCanvas.tsx`). The old bundled winter/snow terrain
  was discarded, and an intermediate version built from downloaded Poly
  Haven scans (grass tufts, pine trees, boulders, ferns) was replaced in
  turn — per explicit request, this is built entirely from scratch,
  directly in Blender, with no external/downloaded assets.

  The editable source is `assets/blender/grounds.blend`; the build script
  is `tools/blender/build_grounds.py` (re-runnable headless: `blender
  --background --python tools/blender/build_grounds.py`), with
  `tools/blender/render_grounds_preview.py` for a quick visual check
  afterwards. Current scope (phase 1 of the from-scratch rebuild) is
  ground + grass + mountains only; trees/path/water are a deliberate
  later phase, to be built the same procedural way.

  Since glTF has no concept of a procedural shader node graph — only
  images and flat per-vertex colors — the build uses two different
  export-safe techniques: the ground's grass look is a real Blender
  shader (layered noise, color ramps, a fibrous bump) that gets
  Cycles-baked down to an actual base color / roughness / normal texture
  set before export; the grass blades (real triangle geometry scattered
  near the house, not a particle system) and the two-layer mountain
  horizon instead have their final color computed directly in Python per
  vertex, read into Base Color through a single Vertex Color node — the
  one pattern Blender's glTF exporter reliably recognises. House scale
  convention (8 units wide, base flush at y=0, centered at the origin)
  is matched throughout.

- `trees.glb` — a forest band scattered between the grass and the
  mountains (`three/components/TreesModel.tsx`, loaded alongside
  `grounds.glb` in `three/scenes/ExperienceCanvas.tsx`). Unlike
  grounds.glb's from-scratch approach, this phase explicitly uses real
  scans — six Poly Haven tree models (2 pine, 3 fir, 1 broadleaf,
  CC0) — fetched and decimated in a live, Poly-Haven-enabled Blender MCP
  session (`search_assets` + `import_asset`), then cached locally as
  `tools/blender/polyhaven_cache/models/trees/*.glb` since the headless
  build has no network/addon access. The raw scans are 1-6 million
  polygons each; a two-stage Decimate (collapse ~0.06-0.1, then
  ~0.25-0.6 of that) gets each down to roughly 85k-125k polys while still
  holding the needle/leaf silhouette — a single aggressive pass straight
  to a low count shatters the thin foliage cards into shards instead.
  Texture resolution is downsized to 512px before caching; this is a
  background/midground asset, not a close-up one.

  The build script is `tools/blender/build_trees.py` (re-runnable
  headless, same invocation style as build_grounds.py). It opens
  `assets/blender/grounds.blend` read-only (never re-saved) to ray-cast
  placement against the real terrain height, scatters ~220 instances
  sharing mesh data per species (glTF stores each tree's geometry once
  regardless of instance count — this is what keeps a few-hundred-tree
  forest affordable), and exports only the new tree objects to
  `trees.glb`, independent of grounds.glb so either can be iterated on
  without re-running the other's (expensive, Cycles-bake-based) build.

  The forest ring sits at radius 100-118 from the origin — deliberately
  *beyond* the hero camera's farthest waypoint (`FAR`, radius ~95 in
  `three/hooks/useExperienceCamera.ts`). An earlier attempt placed it at
  44-115, which put the camera's own starting position inside the
  forest, with tree trunks filling the frame. Any future change to that
  camera's reach needs to keep this radius in mind.
