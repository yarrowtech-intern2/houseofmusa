"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import Link from "@/components/transitions/TransitionLink";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const BUTTON_CLASSES =
  "group relative isolate inline-flex items-center overflow-hidden bg-secondary px-7 py-3.5 text-sm font-medium uppercase tracking-[0.2em] text-white transition-colors";

function useLiquidFill() {
  const fillRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  const grow = () => {
    if (!fillRef.current) return;
    if (reducedMotion) {
      gsap.set(fillRef.current, { clipPath: "circle(150% at 50% 100%)" });
      return;
    }
    gsap.killTweensOf(fillRef.current);
    gsap.fromTo(
      fillRef.current,
      { clipPath: "circle(0% at 50% 100%)" },
      { clipPath: "circle(150% at 50% 100%)", duration: 0.9, ease: "elastic.out(1, 0.55)" },
    );
  };

  const shrink = () => {
    if (!fillRef.current) return;
    if (reducedMotion) {
      gsap.set(fillRef.current, { clipPath: "circle(0% at 50% 100%)" });
      return;
    }
    gsap.killTweensOf(fillRef.current);
    gsap.to(fillRef.current, { clipPath: "circle(0% at 50% 100%)", duration: 0.5, ease: "power3.in" });
  };

  return { fillRef, grow, shrink };
}

/**
 * Solid-blue CTA with sharp corners that liquid-fills orange on hover: the
 * fill clips in as a growing circle from the bottom edge, eased with an
 * overshoot-then-settle (elastic) curve so it reads as a fluid wobble
 * rather than a flat wipe. Deliberately CSS clip-path + GSAP rather than a
 * WebGL shader - a prior attempt at a literal fluid-sim button (VelourBolster)
 * was removed for being heavy/laggy; this gets the same "liquid" read for a
 * small text-sized button at a fraction of the cost.
 */
export function LiquidCtaButton({ href, label }: { href: string; label: string }) {
  const { fillRef, grow, shrink } = useLiquidFill();

  return (
    <Link href={href} onMouseEnter={grow} onMouseLeave={shrink} onFocus={grow} onBlur={shrink} className={BUTTON_CLASSES}>
      <span ref={fillRef} aria-hidden="true" className="absolute inset-0 bg-primary" style={{ clipPath: "circle(0% at 50% 100%)" }} />
      <span className="relative">{label}</span>
    </Link>
  );
}

/** Same liquid-fill button, for links that leave the site (external URLs) -
 * a plain anchor with target/rel instead of the in-app TransitionLink. */
export function LiquidCtaLinkExternal({ href, label }: { href: string; label: string }) {
  const { fillRef, grow, shrink } = useLiquidFill();

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={grow}
      onMouseLeave={shrink}
      onFocus={grow}
      onBlur={shrink}
      className={BUTTON_CLASSES}
    >
      <span ref={fillRef} aria-hidden="true" className="absolute inset-0 bg-primary" style={{ clipPath: "circle(0% at 50% 100%)" }} />
      <span className="relative">{label}</span>
    </a>
  );
}
