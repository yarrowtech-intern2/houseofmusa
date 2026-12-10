"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouchDevice } from "@/hooks/useIsTouchDevice";

gsap.registerPlugin(ScrollTrigger);

// Clears the fixed nav (SiteNav is h-auto but sits at inset-x-0 top-0 with
// generous padding) so the cord visibly drops out from underneath it.
const TOP_OFFSET = 96;
// Intro is a fraction of total page-scroll progress: the cord fades/grows
// in over the first 4%, whatever that translates to in px on a given page
// length. The outro (dissolving into the footer) is NOT a fixed fraction -
// see `getOutroWindow` - because the fraction of the page the footer
// occupies varies hugely by layout: HorizontalShowcase only pins (and
// therefore inflates total page height) at >=1024px, so the same footer
// height is a much bigger slice of a much shorter mobile page. A fixed
// "last 12%" window tuned against a long, pinned desktop page started the
// footer's own blend before the cord was anywhere near it on mobile.
const INTRO_END = 0.04;
const OUTRO_FALLBACK_START = 0.88;
// How far sideways the cord arcs while passing directly over an obstacle,
// and how far past the obstacle's own edges that arc starts ramping in/out.
const MAX_BEND = 72;
const INFLUENCE_RADIUS = 160;
// Vertical easing zone above/below an obstacle's own box: the bend ramps in
// and out across this many px instead of kinking on at its exact edge.
const EDGE_PAD = 70;
// The comet trail only covers this fraction of the full travel distance at
// rest - everything further back is masked out, not just dimmer.
const TRAIL_FRACTION = 0.32;
// Scroll velocity (px/s, smoothed) that maps to "fully energized": longer
// streaking trail, brighter halo, elongated head. Tuned for Lenis-eased
// desktop scroll speeds, not raw instantaneous wheel deltas.
const VELOCITY_REFERENCE = 2200;
const SPEED_SMOOTHING = 0.14;

type Obstacle = { top: number; bottom: number; left: number; right: number; bendScale: number; el: HTMLElement };
type Point = { x: number; y: number };
type BendResult = { offset: number; dominant: HTMLElement | null; dominantStrength: number };

function smoothstep(t: number) {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

function clamp01(x: number) {
  return Math.min(Math.max(x, 0), 1);
}

// Total-page-progress fraction at which the footer's top (start) and bottom
// (end) edges reach the viewport's bottom edge - i.e. the exact same
// scroll positions that drive the footer's OWN "top bottom" -> "bottom
// bottom" blend trigger in SiteFooter. Using the footer's real measured
// position (not a fixed guess) is what keeps the cord's fade-out in sync
// with the footer's flood on any page length, pinned or not.
function getOutroWindow(footerEl: Element | null) {
  if (!footerEl) return { start: OUTRO_FALLBACK_START, end: 1 };

  const rect = footerEl.getBoundingClientRect();
  const footerTopDoc = rect.top + window.scrollY;
  const footerBottomDoc = rect.bottom + window.scrollY;
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);

  const start = clamp01((footerTopDoc - window.innerHeight) / maxScroll);
  const end = Math.max(clamp01((footerBottomDoc - window.innerHeight) / maxScroll), start + 0.02);
  return { start, end };
}

// Sideways offset at a given Y, plus which obstacle (if any card) the cord
// is most "over" right now. Each obstacle contributes an arc that's zero at
// its (widened) left/right bounds and peaks - alternating left/right by
// index - directly over its own center, like the cord stepping over it
// rather than cutting straight through. Blending uses a power-weighted
// average (not a plain one) so whichever single obstacle the cord is most
// over dominates the result - a plain average would let two neighbors
// pulling opposite ways cancel out almost everywhere.
function evaluateBend(y: number, anchorX: number, obstacles: Obstacle[]): BendResult {
  let num = 0;
  let den = 0;
  let dominant: HTMLElement | null = null;
  let dominantStrength = 0;

  obstacles.forEach((o, index) => {
    const vDist = y < o.top ? o.top - y : y > o.bottom ? y - o.bottom : 0;
    if (vDist > EDGE_PAD) return;
    const vFalloff = 1 - smoothstep(vDist / EDGE_PAD);

    const zoneLeft = o.left - INFLUENCE_RADIUS;
    const zoneRight = o.right + INFLUENCE_RADIUS;
    if (anchorX <= zoneLeft || anchorX >= zoneRight) return;
    const t = (anchorX - zoneLeft) / (zoneRight - zoneLeft);
    const arc = Math.sin(t * Math.PI); // 0 at zone edges, 1 directly over the obstacle's center

    const contribution = arc * vFalloff;
    if (contribution <= 0) return;

    const dir = index % 2 === 0 ? 1 : -1;
    const weight = contribution ** 3;
    num += dir * contribution * o.bendScale * weight;
    den += weight;

    // Cards only - a highlight on the hero heading doesn't read as anything.
    if (o.el.tagName === "ARTICLE" && contribution > dominantStrength) {
      dominantStrength = contribution;
      dominant = o.el;
    }
  });

  return { offset: den === 0 ? 0 : (num / den) * MAX_BEND, dominant, dominantStrength };
}

// Catmull-Rom through `points`, converted to cubic bezier segments - gives a
// genuinely curvy path through the sampled points instead of a polyline.
function smoothPath(points: Point[]) {
  if (points.length < 2) return "";
  const first = points[0]!;
  let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p0 = points[i - 1] ?? p1;
    const p3 = points[i + 2] ?? p2;

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  return d;
}

// Same pool-and-flood idea as the footer landing, applied live to whichever
// card the cord is currently under: a radial bloom grows from the point
// where the cord enters the card's top edge, instead of a flat highlight.
// Driven straight off `strength` (0 at the card's edges, 1 directly over its
// center) rather than a scroll-triggered tween, since - unlike the footer,
// which floods once - a card's pool has to bloom in and recede every single
// time the cord passes under a different one. `lightweight` (touch devices)
// skips the backgroundImage repaint - a radial-gradient fill over the whole
// card is the priciest part of this per frame, so touch keeps just the
// border/box-shadow glow.
function setCardGlow(el: HTMLElement, strength: number, poolXPercent: number, lightweight: boolean) {
  el.style.boxShadow = `0 0 ${40 + strength * 50}px ${6 + strength * 12}px rgba(255,111,0,${(0.1 + strength * 0.32).toFixed(3)})`;
  el.style.borderColor = `rgba(255,111,0,${(0.15 + strength * 0.55).toFixed(3)})`;
  if (lightweight) return;
  const poolR = strength * 85;
  el.style.backgroundImage = `radial-gradient(circle at ${poolXPercent.toFixed(1)}% 0%, rgba(255,111,0,${(0.22 + strength * 0.45).toFixed(3)}) 0%, rgba(255,111,0,${(strength * 0.16).toFixed(3)}) ${poolR.toFixed(1)}%, transparent ${(poolR + 18).toFixed(1)}%)`;
}

function clearCardGlow(el: HTMLElement) {
  el.style.boxShadow = "";
  el.style.borderColor = "";
  el.style.backgroundImage = "";
}

/**
 * A neon cord + bulb that hangs from the nav and travels down the page in
 * lockstep with scroll, rendered as a comet - only the last ~third of its
 * travel distance stays lit (masked by a scroll-updated gradient), fading
 * to nothing behind the head, rather than a beam that fills in and stays
 * filled. Reacts to actual scroll velocity (GSAP ScrollTrigger's
 * getVelocity, smoothed): fast scrolling streaks the trail longer, brightens
 * the halo, and elongates the head along its direction of travel; slow or
 * stopped scrolling settles it back to a calm glow. The core also carries a
 * subtle CSS-only flicker so it never looks perfectly inert.
 *
 * At every tick it re-samples its route and nudges sideways away from
 * whichever headline/card edges currently sit near its resting column (see
 * `evaluateBend`), and whichever card it's most directly over gets the same
 * pool-and-flood treatment as the footer landing - a radial bloom growing
 * from wherever the cord enters its top edge - instead of just a flat
 * highlight, so the "reflecting off components" idea reads as the light
 * actually landing on each card in turn, not just bending near it.
 *
 * Fades in on the first scroll tick, dissolves as it reaches the footer, and
 * hands off its live X position to SiteFooter's pool-and-flood blend via a
 * CSS variable set directly on the footer element. Driven entirely by GSAP
 * ScrollTrigger scrub, so reverse-scrolling reverses every stage - bend,
 * travel, trail, and fade - automatically.
 */
export function NeonScrollLight() {
  const groupRef = useRef<SVGGElement>(null);
  const haloOuterRef = useRef<SVGPathElement>(null);
  const haloInnerRef = useRef<SVGPathElement>(null);
  const coreRef = useRef<SVGPathElement>(null);
  const bulbGlowRef = useRef<SVGCircleElement>(null);
  const bulbCoreRef = useRef<SVGCircleElement>(null);
  const trailGradientRef = useRef<SVGLinearGradientElement>(null);
  // Touch's per-layer fade gradients - used directly as each path's `stroke`
  // instead of desktop's single shared mask, so there's no separate
  // compositing pass and no blur: the fade-to-transparent is just baked
  // into the gradient's own stops, in that layer's own color.
  const touchOuterGradientRef = useRef<SVGLinearGradientElement>(null);
  const touchInnerGradientRef = useRef<SVGLinearGradientElement>(null);
  const touchCoreGradientRef = useRef<SVGLinearGradientElement>(null);
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  useLayoutEffect(() => {
    if (reducedMotion || !groupRef.current) return;

    const samples = isTouch ? 14 : 22;
    const footerEl = document.querySelector("footer");
    let smoothedSpeed = 0;
    let activeCardEl: HTMLElement | null = null;

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: isTouch ? true : 0.5,
      // HorizontalShowcase's pinned section (refreshPriority 0, the
      // default) inflates total page height with a pin-spacer that's
      // measured during the same refresh pass this trigger's "bottom
      // bottom" depends on. A lower priority forces this one to refresh
      // after every pin on the page has already locked in its spacer size.
      refreshPriority: -1,
      onUpdate: (self) => {
        const p = self.progress;
        const travel = Math.max(window.innerHeight - TOP_OFFSET - 24, 0);
        const bulbY = TOP_OFFSET + p * travel;
        const anchorX = window.innerWidth / 2;

        const targetSpeed = clamp01(Math.abs(self.getVelocity()) / VELOCITY_REFERENCE);
        smoothedSpeed += (targetSpeed - smoothedSpeed) * SPEED_SMOOTHING;

        // The hero title and every card in the row are what the cord
        // reacts to. Reading rects fresh each frame (not cached) is what
        // lets the bend track cards sliding horizontally during the
        // pinned showcase - cheap since it's read-only, no interleaved
        // writes to force a layout between reads. The headline is a
        // single near-full-width box with no real gaps to weave through,
        // so it gets a muted bend (an acknowledging lean, not a full
        // arc) - cards get the full effect.
        const obstacles: Obstacle[] = Array.from(document.querySelectorAll<HTMLElement>("main h1, main article")).map(
          (el) => {
            const r = el.getBoundingClientRect();
            return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, bendScale: el.tagName === "H1" ? 0.35 : 1, el };
          },
        );

        const trailPx = travel * TRAIL_FRACTION * (1 + smoothedSpeed * 1.4);
        const tailStartY = Math.max(TOP_OFFSET, bulbY - trailPx);

        const points: Point[] = [];
        let tipBend: BendResult = { offset: 0, dominant: null, dominantStrength: 0 };
        for (let i = 0; i <= samples; i++) {
          const t = i / samples;
          const y = tailStartY + t * (bulbY - tailStartY);
          const bend = evaluateBend(y, anchorX, obstacles);
          points.push({ x: anchorX + bend.offset, y });
          if (i === samples) tipBend = bend;
        }

        const d = smoothPath(points);
        const tip = points[points.length - 1] ?? { x: anchorX, y: bulbY };
        const prev = points[points.length - 2] ?? tip;

        const outroWindow = getOutroWindow(footerEl);
        const introVisibility = Math.min(p / INTRO_END, 1);
        const outroVisibility = 1 - clamp01((p - outroWindow.start) / (outroWindow.end - outroWindow.start));
        const visibility = introVisibility * outroVisibility;

        haloOuterRef.current?.setAttribute("d", d);
        haloInnerRef.current?.setAttribute("d", d);
        coreRef.current?.setAttribute("d", d);
        haloOuterRef.current?.setAttribute("stroke-width", String(14 + smoothedSpeed * 9));
        haloOuterRef.current?.setAttribute("stroke-opacity", String(0.32 + smoothedSpeed * 0.3));

        // Desktop fades the trail via one shared mask gradient; touch fades
        // it via three per-layer gradients used directly as `stroke` (see
        // JSX) - same tail-to-head coordinates either way, just applied to
        // different elements, so only one of these two blocks does
        // anything per frame.
        if (isTouch) {
          const gradients = [touchOuterGradientRef, touchInnerGradientRef, touchCoreGradientRef];
          for (const ref of gradients) {
            ref.current?.setAttribute("x1", String(anchorX));
            ref.current?.setAttribute("y1", String(tailStartY));
            ref.current?.setAttribute("x2", String(anchorX));
            ref.current?.setAttribute("y2", String(bulbY));
          }
        } else {
          trailGradientRef.current?.setAttribute("x1", String(anchorX));
          trailGradientRef.current?.setAttribute("y1", String(tailStartY));
          trailGradientRef.current?.setAttribute("x2", String(anchorX));
          trailGradientRef.current?.setAttribute("y2", String(bulbY));
        }

        const travelAngle = Math.atan2(tip.y - prev.y, tip.x - prev.x) * (180 / Math.PI) - 90;

        gsap.set(groupRef.current, { opacity: visibility });
        gsap.set([bulbGlowRef.current, bulbCoreRef.current], {
          x: tip.x,
          y: tip.y,
          rotation: travelAngle,
          scaleX: 0.7 + visibility * 0.3,
          scaleY: 0.7 + visibility * 0.3 + smoothedSpeed * 0.9,
          transformOrigin: "50% 50%",
        });

        // Handed off before the fade-out starts, so the footer's pool
        // lands wherever the cord last visibly was, not wherever its
        // now-invisible tail happens to drift to afterward.
        if (footerEl && p < outroWindow.start) {
          footerEl.style.setProperty("--pool-x", `${(tip.x / window.innerWidth) * 100}%`);
        }

        // Whichever card the head is currently arcing over gets a soft
        // highlight, synced to how strongly it's dominating the bend and
        // to the cord's own visibility (no glow while it's faded out).
        const nextCard = visibility > 0.02 && tipBend.dominantStrength > 0.02 ? tipBend.dominant : null;
        if (nextCard !== activeCardEl) {
          if (activeCardEl) clearCardGlow(activeCardEl);
          activeCardEl = nextCard;
        }
        if (activeCardEl) {
          const activeRect = obstacles.find((o) => o.el === activeCardEl);
          const poolXPercent = activeRect
            ? clamp01((anchorX - activeRect.left) / (activeRect.right - activeRect.left)) * 100
            : 50;
          setCardGlow(activeCardEl, tipBend.dominantStrength * visibility, poolXPercent, isTouch);
        }
      },
    });

    return () => {
      trigger.kill();
      if (activeCardEl) clearCardGlow(activeCardEl);
    };
  }, [reducedMotion, isTouch]);

  if (reducedMotion) return null;

  // Touch (phones, and touch tablets) skips every GPU-costly piece: the two
  // feGaussianBlur filters (recomputed every scroll frame since the path's
  // `d` changes constantly - the single most expensive part of this effect)
  // and the mask (a whole extra compositing pass). The comet fade still
  // happens - via three plain per-layer gradients used as each path's own
  // `stroke`, cheaper than either a blur or a mask since it's just a paint
  // shader, no extra rasterization pass - so the tail still softly dissolves
  // instead of cutting off hard, it's just a touch crisper-edged than
  // desktop's blurred version.
  return (
    // z-0, not stacked above content: the cards (bumped to z-10 where they're
    // rendered) sit above this, so the cord visibly passes behind/under them
    // - fully hidden where a card's body covers it, bleeding softly through
    // where the card surface is translucent - rather than drawing on top.
    <svg aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-screen w-screen">
      <defs>
        {!isTouch && (
          <>
            <filter id="neon-blur-outer" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
            <filter id="neon-blur-inner" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </>
        )}
        <radialGradient id="neon-bulb-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF7EE" />
          <stop offset="45%" stopColor="#FFB066" />
          <stop offset="100%" stopColor="#FF6F00" stopOpacity="0" />
        </radialGradient>
        {/* Cheap stand-in for the outer glow's blur filter on touch: a radial
            gradient already fades to transparent on its own, no rasterize-
            and-blur pass needed. */}
        <radialGradient id="neon-bulb-halo-flat" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF6F00" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FF6F00" stopOpacity="0" />
        </radialGradient>
        {isTouch ? (
          <>
            {/* Each gradient fades 0 -> full opacity in that layer's own
                color, tail to head - the fade shape lives entirely in the
                gradient stops, while each path's own stroke-opacity
                attribute still carries the overall intensity (including the
                velocity brightening on the outer layer), same as desktop. */}
            <linearGradient ref={touchOuterGradientRef} id="neon-touch-outer" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF6F00" stopOpacity="0" />
              <stop offset="100%" stopColor="#FF6F00" stopOpacity="1" />
            </linearGradient>
            <linearGradient ref={touchInnerGradientRef} id="neon-touch-inner" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF8A2B" stopOpacity="0" />
              <stop offset="100%" stopColor="#FF8A2B" stopOpacity="1" />
            </linearGradient>
            <linearGradient ref={touchCoreGradientRef} id="neon-touch-core" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF4E6" stopOpacity="0" />
              <stop offset="100%" stopColor="#FFF4E6" stopOpacity="1" />
            </linearGradient>
          </>
        ) : (
          <>
            {/* Drives the comet fade: transparent at the tail end, opaque at
                the head. Coordinates are rewritten every tick to track the
                current tail/head positions, so the same two-stop gradient
                always maps onto whatever stretch of path currently exists. */}
            <linearGradient ref={trailGradientRef} id="neon-trail-fade" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff" stopOpacity="0" />
              <stop offset="100%" stopColor="#fff" stopOpacity="1" />
            </linearGradient>
            <mask id="neon-trail-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
              <rect x="0" y="0" width="100%" height="100%" fill="url(#neon-trail-fade)" />
            </mask>
          </>
        )}
      </defs>
      <g ref={groupRef} style={{ opacity: 0 }}>
        <g mask={isTouch ? undefined : "url(#neon-trail-mask)"}>
          <path
            ref={haloOuterRef}
            fill="none"
            stroke={isTouch ? "url(#neon-touch-outer)" : "#FF6F00"}
            strokeWidth={14}
            strokeOpacity={0.32}
            strokeLinecap="round"
            filter={isTouch ? undefined : "url(#neon-blur-outer)"}
          />
          <path
            ref={haloInnerRef}
            fill="none"
            stroke={isTouch ? "url(#neon-touch-inner)" : "#FF8A2B"}
            strokeWidth={5}
            strokeOpacity={0.65}
            strokeLinecap="round"
            filter={isTouch ? undefined : "url(#neon-blur-inner)"}
          />
          <path
            ref={coreRef}
            fill="none"
            stroke={isTouch ? "url(#neon-touch-core)" : "#FFF4E6"}
            strokeWidth={1.6}
            strokeOpacity={0.95}
            strokeLinecap="round"
            className="animate-neon-flicker"
          />
        </g>
        <circle
          ref={bulbGlowRef}
          r={22}
          fill={isTouch ? "url(#neon-bulb-halo-flat)" : "#FF6F00"}
          opacity={0.35}
          filter={isTouch ? undefined : "url(#neon-blur-outer)"}
        />
        <circle ref={bulbCoreRef} r={9} fill="url(#neon-bulb-core)" className="animate-neon-flicker" />
      </g>
    </svg>
  );
}
