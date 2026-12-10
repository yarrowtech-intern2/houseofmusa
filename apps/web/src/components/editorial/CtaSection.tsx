"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@hausofmusa/ui";
import Link from "@/components/transitions/TransitionLink";
import { CircuitLineArt } from "@/components/editorial/CircuitLineArt";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * The closing "didn't find what you're after" prompt shared by the
 * products and careers pages - identical layout on both, just different
 * copy/link. The circuit-trace line art fills what was otherwise a large
 * stretch of empty background next to a single short line of text, and
 * lights up orange once the section scrolls into view.
 *
 * The "lighting up" is a single CSS color transition triggered by an
 * IntersectionObserver flip, not a scroll-linked tween - it fires once
 * and then the observer disconnects, so there's no per-frame cost (unlike
 * NeonScrollLight, which has to track scroll position continuously
 * because its cord moves *with* the scroll instead of just reacting to
 * arrival).
 */
export function CtaSection({ prompt, linkHref, linkLabel }: { prompt: ReactNode; linkHref: string; linkLabel: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLit(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="relative flex flex-col items-start gap-6 overflow-hidden px-6 py-32 sm:px-12 lg:px-24">
      <CircuitLineArt
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[34rem] transition-colors ease-out sm:block lg:w-[42rem]",
          reducedMotion ? "duration-0" : "duration-[1800ms]",
          lit ? "text-primary/40" : "text-black/[0.07]",
        )}
      />
      <p className="relative max-w-2xl break-words text-display-xl font-semibold leading-[0.95] tracking-tight text-black/60 sm:max-w-3xl lg:max-w-4xl">
        {prompt}
      </p>
      <Link href={linkHref} className="relative text-sm font-medium uppercase tracking-[0.2em] text-black underline underline-offset-4">
        {linkLabel}
      </Link>
    </section>
  );
}
