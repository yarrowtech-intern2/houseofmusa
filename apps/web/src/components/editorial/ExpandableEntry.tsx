"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@hausofmusa/ui";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/**
 * A clip-path-revealed card that expands in place ("see more") instead of
 * linking out to a separate detail page. Height animates via the
 * grid-template-rows 0fr/1fr trick, so no JS height measurement is needed.
 */
export function ExpandableEntry({
  index,
  eyebrow,
  title,
  summary,
  expanded,
  revealDelay = 0,
  className,
  titleClassName,
  media,
}: {
  index: string;
  eyebrow?: string;
  title: string;
  summary: string;
  expanded: ReactNode;
  revealDelay?: number;
  className?: string;
  titleClassName?: string;
  media?: ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    if (!cardRef.current || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { clipPath: "inset(100% 0 0 0)", opacity: 0 },
        {
          clipPath: "inset(0% 0 0 0)",
          opacity: 1,
          duration: 0.9,
          ease: "power4.out",
          delay: revealDelay,
          scrollTrigger: { trigger: cardRef.current, start: "top 88%" },
        },
      );
    });

    return () => ctx.revert();
  }, [reducedMotion, revealDelay]);

  return (
    <article
      ref={cardRef}
      className={cn(
        "flex shrink-0 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white/50 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-black/20 hover:bg-white/70 hover:shadow-soft-lg sm:p-8 lg:min-h-[21rem]",
        className,
      )}
    >
      {media}

      <span className="text-6xl font-black leading-none text-black/10 sm:text-7xl">{index}</span>

      {eyebrow ? <p className="mt-6 truncate text-xs uppercase tracking-[0.25em] text-black/50">{eyebrow}</p> : null}

      <h3
        className={cn(
          "mt-3 line-clamp-2 break-words font-display text-3xl font-semibold tracking-tight text-black sm:text-4xl",
          titleClassName,
        )}
      >
        {title}
      </h3>

      <p className="mt-4 line-clamp-3 text-sm text-black/60 sm:text-base">{summary}</p>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="mt-6 flex w-fit items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-black transition-opacity hover:opacity-60"
        aria-expanded={open}
      >
        {open ? "Show less" : "See more"}
        <span aria-hidden="true" className={cn("inline-block transition-transform duration-300", open && "rotate-45")}>
          +
        </span>
      </button>

      <div className="grid transition-[grid-template-rows] duration-500 ease-cinematic" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <div className="overflow-hidden">
          <div className="pt-6">{expanded}</div>
        </div>
      </div>
    </article>
  );
}
