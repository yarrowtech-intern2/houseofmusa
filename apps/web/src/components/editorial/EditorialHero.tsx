"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Hero block for the editorial (products/careers) page template: a huge,
 * near-invisible watermark word behind a normally-sized title+description,
 * with the title clip-path-wiping in on load.
 */
export function EditorialHero({
  eyebrow,
  ghostWord,
  title,
  description,
}: {
  eyebrow: string;
  ghostWord: string;
  title: string;
  description: string;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (!titleRef.current || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        titleRef.current,
        { clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power4.out", delay: 0.15 },
      );
    });

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section className="relative flex min-h-[64vh] flex-col justify-center overflow-hidden px-6 pb-20 pt-40 sm:px-12 lg:px-24">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[10%] -translate-x-1/2 whitespace-nowrap text-[clamp(4.5rem,18vw,15rem)] font-black uppercase leading-none tracking-[-0.04em] text-black/[0.05]"
      >
        {ghostWord}
      </span>

      <div className="relative z-10 max-w-6xl">
        <p className="text-xs uppercase tracking-[0.3em] text-black/50">{eyebrow}</p>
        <h1
          ref={titleRef}
          className="mt-6 break-words font-hero-azonix text-display-2xl font-semibold leading-[0.95] tracking-tight text-primary"
        >
          {title}
        </h1>
        <p className="mt-8 max-w-xl text-base text-black/60 sm:text-lg">{description}</p>
      </div>
    </section>
  );
}
