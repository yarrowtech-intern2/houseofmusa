-- ---------------------------------------------------------------------------------------------
-- Add "meadow-scene" as a valid settings key (home hero's MeadowSundown 3D scene defaults).
-- ---------------------------------------------------------------------------------------------

alter table public.settings drop constraint settings_key_check;
alter table public.settings add constraint settings_key_check
  check (key in ('homepage-content', 'contact-details', 'gallery-frames', 'seo', 'meadow-scene'));
