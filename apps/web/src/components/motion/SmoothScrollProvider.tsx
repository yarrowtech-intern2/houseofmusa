"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouchDevice } from "@/hooks/useIsTouchDevice";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  // Lenis re-implements wheel-driven scroll easing for desktop trackpads/
  // mice; touch devices already get smooth, native momentum scrolling from
  // the OS, so Lenis buys nothing there and only adds its own permanent
  // gsap.ticker-driven rAF loop running alongside the home route's WebGL
  // frame loop - on mobile that's a second piece of per-frame JS competing
  // for the same budget, felt as extra scroll jank on top of an already
  // GPU-heavy page.
  const isTouch = useIsTouchDevice();
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    // /gallery's entire UI is position:fixed chrome over a persistent R3F
    // canvas (see GalleryDomChrome) - zero-height document, its own nested
    // overflow-y-auto scroll containers for the list/project overlays, and
    // wheel input doubling as 3D walk-mode camera movement. A page-level
    // Lenis instance has nothing to virtually-scroll there, but still
    // intercepts and swallows every wheel event before those nested
    // containers (or the 3D canvas) see it - so it's excluded exactly like
    // /about, which has the same "owns its own scroll" shape.
    if (reducedMotion || isTouch || pathname === "/about" || pathname === "/gallery") return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [pathname, reducedMotion, isTouch]);

  useEffect(() => {
    // The (site) layout — and this Lenis instance — persists across
    // client-side navigations (Next App Router keeps shared layouts
    // mounted). Lenis measures scrollable height once at init; without an
    // explicit resize on route change, navigating from a tall page (home)
    // to a short one (e.g. a route shell) leaves it using the old, taller
    // limit, so short pages' footers can end up effectively unreachable.
    const raf = requestAnimationFrame(() => lenisRef.current?.resize());
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return <>{children}</>;
}
