"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Deliberately bypasses TransitionLink/RouteTransitionProvider's orange
 * curtain wipe - this one gets its own "push forward then cut" transition: a
 * soft black iris grows from screen center to fully cover the viewport, stays
 * covered until the route has actually changed underneath (same signal
 * RouteTransitionProvider's own curtain waits on), then disappears instantly
 * - no fade-out - so the gallery just appears, cut-style.
 */
export function EnterGalleryButton() {
  const router = useRouter();
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [transitioning, setTransitioning] = useState(false);
  const pendingRef = useRef(false);

  useEffect(() => {
    if (!pendingRef.current || pathname !== "/gallery") return;
    pendingRef.current = false;
    const el = overlayRef.current;
    if (el) gsap.set(el, { autoAlpha: 0, scale: 0.2 });
    setTransitioning(false);
  }, [pathname]);

  const handleClick = () => {
    if (transitioning) return;

    if (reducedMotion) {
      router.push("/gallery");
      return;
    }

    setTransitioning(true);
    requestAnimationFrame(() => {
      const el = overlayRef.current;
      if (!el) {
        router.push("/gallery");
        return;
      }
      gsap.set(el, { autoAlpha: 0, scale: 0.2 });
      gsap.to(el, {
        autoAlpha: 1,
        scale: 3,
        duration: 0.55,
        ease: "power2.in",
        onComplete: () => {
          pendingRef.current = true;
          router.push("/gallery");
        },
      });
    });
  };

  return (
    <>
      <div className="flex justify-center py-16 sm:py-20">
        <button
          type="button"
          onClick={handleClick}
          disabled={transitioning}
          // Plain white/dark-mode variants don't apply here - this sits
          // directly over the 3D scene, which swings from bright noon to
          // near-black night, so (like the nav pills and hero copy) it needs
          // to read against either one, not toggle with a theme that isn't
          // wired up on this page.
          className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-7 py-3.5 text-sm font-medium tracking-tight text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-black/55 disabled:pointer-events-none disabled:opacity-60"
        >
          Enter Gallery
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>

      {transitioning && (
        <div
          ref={overlayRef}
          aria-hidden
          className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center opacity-0"
        >
          <div className="size-[140vmax] rounded-full bg-black blur-[2px]" />
        </div>
      )}
    </>
  );
}
