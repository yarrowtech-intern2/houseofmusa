"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PIN_BREAKPOINT = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * Pins the section and translates its track horizontally as the page
 * scrolls vertically past it (desktop, motion allowed). Below that
 * breakpoint - small screens, or reduced motion - it's just a normal
 * horizontally-scrollable row, swiped/dragged directly; no scroll-jacking.
 */
export function HorizontalShowcase({ children, className }: { children: ReactNode; className?: string }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();

    mm.add(PIN_BREAKPOINT, () => {
      const getScrollDistance = () => Math.max(0, track.scrollWidth - section.clientWidth);

      const tween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getScrollDistance()}`,
          scrub: 0.6,
          pin: true,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={sectionRef}
      className={
        className ??
        "relative overflow-x-auto overflow-y-hidden lg:flex lg:h-screen lg:items-center lg:overflow-hidden lg:pb-[12vh]"
      }
    >
      <div
        ref={trackRef}
        className="grid w-max grid-flow-col grid-rows-2 items-start gap-6 px-6 sm:px-12 lg:flex lg:gap-8 lg:px-24"
      >
        {children}
      </div>
    </div>
  );
}
