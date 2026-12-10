"use client";

import Link from "@/components/transitions/TransitionLink";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ContactDetails } from "@hausofmusa/types";
import { cn } from "@hausofmusa/ui";
import { getPublicSettings } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function SiteFooter({ contactDetails }: { contactDetails?: ContactDetails }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Products and careers are the only pages with the neon scroll-light
  // (NeonScrollLight) dropping into the footer, so the footer only picks up
  // its own orange-blend-on-approach here - elsewhere the footer stays its
  // plain light/dark self with no visual cause for the color shift.
  const hasNeonLight = pathname === "/products" || pathname === "/careers";
  const [liveContactDetails, setLiveContactDetails] = useState(contactDetails);
  const [blended, setBlended] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const email = liveContactDetails?.email ?? "official@houseofmusa.co.in";

  useEffect(() => {
    if (!CAN_USE_API) return;
    let cancelled = false;

    getPublicSettings(getDb())
      .then((settings) => {
        if (!cancelled && settings.contactDetails) setLiveContactDetails(settings.contactDetails);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useLayoutEffect(() => {
    if (!hasNeonLight || reducedMotion || !footerRef.current) return;
    const el = footerRef.current;

    const ctx = gsap.context(() => {
      // NeonScrollLight writes --pool-x directly onto this element as it
      // travels, so by the time this tween starts it already holds the
      // cord's live X position - the "impact point" the pool floods from.
      gsap.set(el, { "--pool-x": "50%", "--pool-r": "0%" });

      gsap.to(el, {
        "--pool-r": "160%",
        ease: "none",
        scrollTrigger: {
          trigger: el,
          // "bottom bottom" - footer's own bottom edge meeting the
          // viewport's bottom edge - is also exactly the page's max
          // scroll position, since the footer is the last element in
          // the document. That keeps this tween landing fully flooded
          // right as NeonScrollLight's travel (also 0-1 over the whole
          // document) finishes fading out, instead of stalling partway.
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.4,
          // Footer's document-relative position depends on the products
          // page's pinned horizontal showcase above it having already
          // sized its pin-spacer - same refresh-ordering reason as
          // NeonScrollLight's whole-page trigger.
          refreshPriority: -1,
          onUpdate: (self) => {
            setBlended(self.progress > 0.5);
            // A quick bright spike right as the cord "hits" the footer's
            // top edge, then it fades out well before the pool finishes
            // flooding - reads as a splash on impact, not a steady light.
            const flash = Math.max(0, 1 - Math.abs(self.progress - 0.08) / 0.08);
            if (flashRef.current) gsap.set(flashRef.current, { opacity: flash });
          },
          onLeaveBack: () => setBlended(false),
        },
      });
    }, footerRef);

    return () => {
      ctx.revert();
      setBlended(false);
    };
  }, [hasNeonLight, reducedMotion]);

  if (pathname === "/about") return null;

  // On /products, `blended` only flips true once the neon scroll-light has
  // scrolled the footer in and the background tween has crossed halfway -
  // everywhere else it's permanently false and this reads exactly as isHome.
  const lightText = isHome || blended;

  return (
    <footer
      ref={footerRef}
      className={cn(
        "relative z-0 px-6 py-16 transition-colors duration-500 sm:px-12",
        // The home page's content above (story sections) is fully
        // transparent over the 3D scene - without this, the orange starts
        // dead flat with nothing easing into it. A shadow cast upward off
        // the footer's own top edge blends the cut instead of a hard line.
        isHome
          ? "bg-primary shadow-[0_-32px_56px_-16px_rgba(0,0,0,0.4)]"
          : "border-t border-foreground/8 bg-surface",
      )}
      style={
        hasNeonLight
          ? {
              // `ellipse <rx> <ry>` (not `circle <r>`) on purpose: a circle's
              // percentage size resolves against the box's diagonal
              // (sqrt(w²+h²)/√2), which on a narrow-but-tall mobile footer
              // is shorter than the height itself - so the flood's reach
              // overshot the actual reveal by ~1.3x there, looking "fully
              // flooded" while only the top sliver was even visible yet. An
              // ellipse's percentages resolve against width/height
              // independently, so --pool-r going 0% up tracks how much of
              // the footer has scrolled into view, on any footer shape.
              //
              // It overshoots 100% (to 160%) on purpose, for a reason that
              // isn't obvious from the numbers alone: an ellipse whose ry
              // exactly equals the box height only touches the bottom edge
              // dead-center - every other point along that edge (including
              // both bottom corners) is strictly farther from the top-center
              // origin than ry, so it's left outside and unflooded even at
              // "100% done". 160% is the smallest round number that pulls
              // the far corners back inside the gradient's *solid* 0-78%
              // band (not just inside the ellipse's outer, already-fading
              // edge) - below ~143% a corner is geometrically still outside
              // the ellipse altogether; below ~160% it's inside but only in
              // the fading rim, so it reads as a pale, not-quite-flooded
              // streak rather than full color. The stops are fixed
              // proportions *within* that sized ellipse - solid core, soft
              // rim at the very edge - scaling uniformly as --pool-r grows,
              // rather than needing their own offset math. --pool-x (impact
              // X) is set by NeonScrollLight, so the flood spreads from
              // wherever the cord actually landed rather than a fixed point.
              backgroundImage:
                "radial-gradient(ellipse var(--pool-r, 0%) var(--pool-r, 0%) at var(--pool-x, 50%) 0%, #FF6F00 0%, #FF6F00 78%, transparent 100%)",
            }
          : undefined
      }
    >
      {hasNeonLight && (
        <div
          ref={flashRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-md"
          style={{ left: "var(--pool-x, 50%)", background: "radial-gradient(circle, #FFF4E6 0%, #FF6F00 45%, transparent 72%)" }}
        />
      )}
      <div className="mx-auto flex max-w-5xl flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightText ? "/logo/logo-light.png" : "/logo/logo-dark.png"}
            alt="Haus of Musa"
            loading="lazy"
            decoding="async"
            className="h-5 w-auto sm:h-6"
          />
          <p className={cn("mt-3 max-w-xs text-sm transition-colors duration-500", lightText ? "text-white/75" : "text-foreground/50")}>
            Enterprise ERP, SaaS, and AI-ready infrastructure - engineered from a single digital headquarters.
          </p>
          <div className={cn("mt-4 flex flex-col gap-1 text-sm transition-colors duration-500", lightText ? "text-white/70" : "text-foreground/55")}>
            <a href={`mailto:${email}`} className="hover:text-primary">
              {email}
            </a>
            {liveContactDetails?.phone && <span>{liveContactDetails.phone}</span>}
            {liveContactDetails?.location && <span>{liveContactDetails.location}</span>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:flex sm:gap-12">
          <div className="flex flex-col gap-3">
            <span
              className={cn(
                "text-xs font-semibold uppercase tracking-wide transition-colors duration-500",
                lightText ? "text-white/60" : "text-foreground/40",
              )}
            >
              Company
            </span>
            <Link
              href="/about"
              className={cn("transition-colors duration-500", lightText ? "text-white/85 hover:text-white" : "text-foreground/70 hover:text-foreground")}
            >
              About
            </Link>
            <Link
              href="/careers"
              className={cn("transition-colors duration-500", lightText ? "text-white/85 hover:text-white" : "text-foreground/70 hover:text-foreground")}
            >
              Careers
            </Link>
            <Link
              href="/contact"
              className={cn("transition-colors duration-500", lightText ? "text-white/85 hover:text-white" : "text-foreground/70 hover:text-foreground")}
            >
              Contact
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            <span
              className={cn(
                "text-xs font-semibold uppercase tracking-wide transition-colors duration-500",
                lightText ? "text-white/60" : "text-foreground/40",
              )}
            >
              Work
            </span>
            <Link
              href="/products"
              className={cn("transition-colors duration-500", lightText ? "text-white/85 hover:text-white" : "text-foreground/70 hover:text-foreground")}
            >
              Products
            </Link>
            <Link
              href="/gallery"
              className={cn("transition-colors duration-500", lightText ? "text-white/85 hover:text-white" : "text-foreground/70 hover:text-foreground")}
            >
              3D Gallery
            </Link>
          </div>
        </div>
      </div>
      <p className={cn("mx-auto mt-16 max-w-5xl text-xs transition-colors duration-500", lightText ? "text-white/50" : "text-foreground/40")}>
        &copy; {new Date().getFullYear()} Haus of Musa. All rights reserved.
      </p>
    </footer>
  );
}
