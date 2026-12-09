"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ContactDetails, HomepageContent, MeadowSceneSetting } from "@hausofmusa/types";
import { ArrivalSequence } from "@/components/loader/ArrivalSequence";
import { HeroOverlay } from "@/components/home/HeroOverlay";
import { StorySection } from "@/components/home/StorySection";
import { MeadowControls, type MeadowSceneConfig } from "@/components/home/MeadowControls";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GalleryDomChrome, type GalleryDomChromeApi } from "@/components/gallery/GalleryDomChrome";
import { GALLERY_PRODUCTS_FALLBACK } from "@/three/gallery-rotunda/galleryProductsFallback";
import type { GalleryPoseApi } from "@/three/gallery-rotunda/useGalleryPose";
import { getPublicSettings } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const ExperienceCanvas = dynamic(() => import("@/three/scenes/ExperienceCanvas").then((m) => m.ExperienceCanvas), {
  ssr: false,
});

const MeadowSundown = dynamic(() => import("@hausofmusa/meadow-scene").then((m) => m.MeadowSundown), {
  ssr: false,
});

const EXPERIENCE_PATHS = new Set(["/", "/gallery"]);

export function ExperienceProvider({
  children,
  hasModel,
  homepageContent,
  contactDetails,
  meadowScene,
}: {
  children: React.ReactNode;
  hasModel: boolean;
  homepageContent: HomepageContent;
  contactDetails: ContactDetails;
  meadowScene: MeadowSceneSetting;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isExperienceRoute = EXPERIENCE_PATHS.has(pathname);
  const homeActive = pathname === "/";
  const galleryActive = pathname === "/gallery";

  // Home (MeadowSundown) and gallery (ExperienceCanvas) are two entirely
  // separate renderers now, so each only mounts while its own route is
  // active - keeping both warm simultaneously would mean two live WebGL
  // contexts for a two-route marketing site, which isn't worth the remount
  // savings on switching between them.
  const [sceneReady, setSceneReady] = useState(false);
  const [liveHomepageContent, setLiveHomepageContent] = useState(homepageContent);
  const [liveContactDetails, setLiveContactDetails] = useState(contactDetails);
  // Visitor-facing scene controls (season/weather/day/wind) - seeded from the
  // admin-set default (meadowScene prop, from the "meadow-scene" setting),
  // then local to this browser session only from there - a visitor's own
  // tweaks aren't persisted anywhere, and reload goes back to the admin
  // default. Day and weather otherwise drift on their own (MeadowSundown's
  // "auto" modes); this just lets a visitor override that drift live.
  const [meadowConfig, setMeadowConfig] = useState<MeadowSceneConfig>(meadowScene);

  // Scroll-to-gallery handoff: no footer on home anymore, so reaching the
  // bottom of the story content (where it used to sit) eases the camera in
  // on the house instead, then hands off to /gallery once that settles.
  // Tracks live scroll position rather than a one-shot "hit bottom" flag so
  // scrolling back up before the ease finishes reverses it cleanly (see the
  // matching zoomToHouse watcher in MeadowSundown's frame loop).
  const [zoomToHouse, setZoomToHouse] = useState(false);
  const hasHandedOffRef = useRef(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // Reduced-motion visitors keep an explicit way into the gallery (the
    // nav bar's own "Gallery" link) - this scroll-driven camera animation
    // just never engages for them, rather than forcing it or skipping
    // straight to navigation.
    if (!homeActive || reducedMotion) return;
    // A momentum overscroll that taps the bottom and bounces back (or a
    // quick scroll-to-correct) shouldn't start the zoom at all - only
    // committing to it once the visitor has genuinely held at the bottom
    // for a beat keeps "scroll back up cancels it" meaningful in practice,
    // on top of the ease itself (in MeadowSundown) still being reversible
    // for as long as it's running.
    let holdTimer: number | null = null;
    const clearHold = () => {
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
    };
    const checkBottom = () => {
      if (hasHandedOffRef.current) return;
      const doc = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= doc.scrollHeight - 2;
      if (atBottom) {
        if (holdTimer === null) holdTimer = window.setTimeout(() => setZoomToHouse(true), 350);
      } else {
        clearHold();
        setZoomToHouse(false);
      }
    };
    checkBottom();
    window.addEventListener("scroll", checkBottom, { passive: true });
    window.addEventListener("resize", checkBottom);
    return () => {
      clearHold();
      window.removeEventListener("scroll", checkBottom);
      window.removeEventListener("resize", checkBottom);
    };
  }, [homeActive, reducedMotion]);

  const handleZoomSettled = useCallback(() => {
    if (hasHandedOffRef.current) return;
    hasHandedOffRef.current = true;
    router.push("/gallery");
  }, [router]);

  const galleryPoseApiRef = useRef<GalleryPoseApi | null>(null);
  const galleryInputActiveRef = useRef(true);
  const galleryDomRef = useRef<GalleryDomChromeApi>(null);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  // Must be referentially stable: ArrivalSequence's reveal effect depends on
  // this callback, so a fresh arrow function here would re-run (and tear
  // down) its in-flight GSAP timeline on every unrelated re-render - killing
  // the reveal before it finishes and leaving the full-screen curtain
  // mounted (and pointer-events: auto) forever, silently blocking all mouse
  // interaction with the scene behind it.
  const handleArrivalComplete = useCallback(() => {}, []);
  const handleGalleryHintFocusChange = useCallback((focused: boolean) => {
    galleryDomRef.current?.onHintFocusChange(focused);
  }, []);
  const handleGalleryOverPrintChange = useCallback((hovering: boolean, pos: { x: number; y: number } | null) => {
    galleryDomRef.current?.onOverPrintChange(hovering, pos);
  }, []);
  const handleGalleryOpenProject = useCallback((idx: number, rect: { left: number; top: number; width: number; height: number }) => {
    galleryDomRef.current?.onOpenProject(idx, rect);
  }, []);

  useEffect(() => {
    if (!CAN_USE_API) return;
    let cancelled = false;

    getPublicSettings(getDb())
      .then((settings) => {
        if (cancelled) return;
        if (settings.homepageContent) setLiveHomepageContent(settings.homepageContent);
        if (settings.contactDetails) setLiveContactDetails(settings.contactDetails);
        if (settings.meadowScene) setMeadowConfig(settings.meadowScene);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {homeActive && (
        <div className="fixed inset-0 -z-10">
          <MeadowSundown
            style={{ position: "absolute", inset: 0 }}
            onReady={handleSceneReady}
            hasModel={hasModel}
            background={meadowConfig.background}
            season={meadowConfig.season}
            weather={meadowConfig.weather}
            grass={meadowConfig.grass}
            seasonColors={meadowConfig.seasonColors}
            tree={meadowConfig.tree}
            vehicle={meadowConfig.vehicle}
            meadow={meadowConfig.meadow}
            sky={meadowConfig.sky}
            placement={meadowConfig.placement}
            intro={meadowConfig.intro}
            interaction={meadowConfig.interaction}
            day={meadowConfig.day}
            wind={meadowConfig.wind}
            advanced={meadowConfig.advanced}
            zoomToHouse={zoomToHouse}
            onZoomSettled={handleZoomSettled}
          />
        </div>
      )}

      {homeActive && <MeadowControls config={meadowConfig} onChange={setMeadowConfig} />}

      {galleryActive && (
        <div className="fixed inset-0 -z-10">
          <ExperienceCanvas
            active={galleryActive}
            galleryActive={galleryActive}
            galleryProducts={GALLERY_PRODUCTS_FALLBACK}
            galleryApiRef={galleryPoseApiRef}
            galleryInputActiveRef={galleryInputActiveRef}
            onGalleryHintFocusChange={handleGalleryHintFocusChange}
            onGalleryOverPrintChange={handleGalleryOverPrintChange}
            onGalleryOpenProject={handleGalleryOpenProject}
          />
        </div>
      )}

      {isExperienceRoute ? (
        homeActive ? (
          // pointer-events-none on <main> itself: MeadowSundown's canvas
          // sits behind this whole subtree (fixed, -z-10), and any plain
          // positioned box here - even an empty/transparent one, even just
          // <main>'s own box - swallows mouse moves before they reach it,
          // killing the grass-brush hover effect. Every child that actually
          // needs clicks (the curtain while it's up, story content) opts
          // back in with its own pointer-events-auto; only the hero wrapper
          // (decorative outside of HeroOverlay's own CTA buttons, which
          // already opt in internally) stays pass-through. No footer here -
          // scrolling past the story content hands off to /gallery instead
          // (see zoomToHouse/handleZoomSettled above).
          <main className="relative pointer-events-none">
            <ArrivalSequence sceneReady={sceneReady} onComplete={handleArrivalComplete} />

            <div className="relative z-0 flex min-h-screen items-end">
              <HeroOverlay content={liveHomepageContent} contactDetails={liveContactDetails} />
            </div>

            <div data-testid="story-container" className="relative z-0 pointer-events-auto">
              {liveHomepageContent.storySections.map((section, index) => (
                <StorySection key={`${section.eyebrow}-${index}`} {...section} />
              ))}
            </div>
          </main>
        ) : (
          // Gallery is a full-screen fixed-position experience with no
          // normal document flow (and its own complete chrome) - no footer
          // here, unlike every other route.
          <GalleryDomChrome
            ref={galleryDomRef}
            products={GALLERY_PRODUCTS_FALLBACK}
            apiRef={galleryPoseApiRef}
            inputActiveRef={galleryInputActiveRef}
          />
        )
      ) : (
        <>
          {children}
          <SiteFooter contactDetails={liveContactDetails} />
        </>
      )}
    </>
  );
}
