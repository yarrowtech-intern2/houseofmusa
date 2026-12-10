"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Newsreader, DM_Mono, Oswald } from "next/font/google";
import type { GalleryProduct, GalleryViewMode, ScreenRect } from "@/three/gallery-rotunda/types";
import type { GalleryPoseApi } from "@/three/gallery-rotunda/useGalleryPose";
import { FlyerTransition, type FlyerApi } from "./FlyerTransition";

// Imperative API exposed so the R3F layer (GalleryRotunda, a sibling
// mounted inside the Canvas, not a child of this DOM component) can drive
// this component's React state - the two trees can't share state via
// normal props since neither is an ancestor of the other; a ref held by
// their shared parent (ExperienceProvider) bridges them, same pattern as
// the pose API going the other direction.
export interface GalleryDomChromeApi {
  onHintFocusChange: (focused: boolean) => void;
  onOverPrintChange: (hovering: boolean, pos: { x: number; y: number } | null) => void;
  onOpenProject: (idx: number, rect: ScreenRect) => void;
}

const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-gallery-serif" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-gallery-mono" });
const oswald = Oswald({ subsets: ["latin"], weight: ["600"], variable: "--font-gallery-condensed" });

const INK = "#3A3550";
const INK_60 = "rgba(58,53,80,.6)";
const INK_35 = "rgba(58,53,80,.35)";
// Reserved for the bottom-of-screen UI cluster (hint text, view toggle,
// "Roam the.../Start exploring"), which always sits over the wood floor,
// not the cream wall -- INK reads as near-black there.
const PAPER_85 = "rgba(255,255,255,.85)";
const PAPER_55 = "rgba(255,255,255,.55)";
const PAPER_35 = "rgba(255,255,255,.35)";
const PAGE = "#FFF9EF";

function ThumbMedia({
  product,
  className,
  style,
}: {
  product: GalleryProduct;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        ...(product.image
          ? { backgroundImage: `url(${product.image})`, backgroundSize: "cover", backgroundPosition: "center" }
          : { backgroundColor: product.color }),
        ...style,
      }}
    />
  );
}

export const GalleryDomChrome = forwardRef<
  GalleryDomChromeApi,
  {
    products: GalleryProduct[];
    apiRef: React.RefObject<GalleryPoseApi | null>;
    inputActiveRef: React.MutableRefObject<boolean>;
  }
>(function GalleryDomChrome({ products, apiRef, inputActiveRef }, ref) {
  const [mode, setMode] = useState<GalleryViewMode>("gallery");
  const [activeIdx, setActiveIdx] = useState(0);
  const [hintFocused, setHintFocused] = useState(false);
  const [overPrint, setOverPrint] = useState(false);
  const [pillPos, setPillPos] = useState<{ x: number; y: number } | null>(null);
  const [printImgVisible, setPrintImgVisible] = useState(false);
  const [pageRightVisible, setPageRightVisible] = useState(false);

  const flyerRef = useRef<FlyerApi>(null);
  const printFrameRef = useRef<HTMLDivElement>(null);
  const pendingFlyerRef = useRef<{ fromRect: ScreenRect } | null>(null);
  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    inputActiveRef.current = mode === "gallery";
  }, [mode, inputActiveRef]);

  // Close an open overlay on Escape - owned here (not the 3D layer, see
  // useGalleryPose's onKeyDown comment on why it defers to this).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && mode !== "gallery") handleReturnToGallery();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    if (mode !== "project" || !pendingFlyerRef.current) return;
    const { fromRect } = pendingFlyerRef.current;
    pendingFlyerRef.current = null;
    setPrintImgVisible(false);
    setPageRightVisible(false);
    const raf = requestAnimationFrame(() => {
      const toEl = printFrameRef.current;
      const product = products[activeIdx];
      if (!toEl || !product) return;
      const toRect = toEl.getBoundingClientRect();
      flyerRef.current?.run(
        product.color,
        fromRect,
        { left: toRect.left, top: toRect.top, width: toRect.width, height: toRect.height },
        () => {
          setPrintImgVisible(true);
          window.setTimeout(() => setPageRightVisible(true), reducedMotion ? 0 : 1000);
        },
      );
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, activeIdx]);

  function handleOpenProject(idx: number, fromRect: ScreenRect) {
    setOverPrint(false);
    setPillPos(null);
    pendingFlyerRef.current = { fromRect };
    setActiveIdx(idx);
    setMode("project");
  }

  // Clicking a poster opens its live site directly - the detail overlay is
  // only a fallback for a product with no url yet (comingSoon).
  function handlePosterClick(idx: number, fromRect: ScreenRect) {
    const product = products[idx];
    if (product?.url) {
      window.open(product.url, "_blank", "noopener,noreferrer");
      return;
    }
    handleOpenProject(idx, fromRect);
  }

  function handleReturnToGallery() {
    setMode("gallery");
    apiRef.current?.focusNearestWithIndex(activeIdx);
  }

  function handleOpenList() {
    setMode("list");
  }

  useImperativeHandle(
    ref,
    () => ({
      onHintFocusChange: setHintFocused,
      onOverPrintChange: (hovering, pos) => {
        setOverPrint(hovering);
        setPillPos(pos);
      },
      onOpenProject: handleOpenProject,
    }),
    [],
  );

  const activeProduct = products[activeIdx];
  const related = products.length > 1
    ? Array.from({ length: Math.min(4, products.length - 1) }, (_, i) => products[(activeIdx + i + 1) % products.length]!)
    : [];

  return (
    <div className={`${newsreader.variable} ${dmMono.variable} ${oswald.variable}`} style={{ color: INK }}>
      {/* ---------- in-room GUI ---------- */}
      <div
        className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-300"
        style={{ opacity: mode === "gallery" ? 1 : 0, visibility: mode === "gallery" ? "visible" : "hidden" }}
      >
        <div className="pointer-events-auto absolute left-6 top-[30vh] flex flex-col gap-2.5 sm:left-10">
          <button
            type="button"
            aria-label="Previous"
            onClick={() => apiRef.current?.snapStep(-1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--wall)]"
            style={{ borderColor: INK, ["--wall" as string]: "#FFF9EC" }}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => apiRef.current?.snapStep(1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:text-white"
            style={{ borderColor: INK }}
            onMouseEnter={(e) => (e.currentTarget.style.background = INK)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            →
          </button>
        </div>

        <div
          className="absolute bottom-[28vh] right-6 text-right font-[family-name:var(--font-gallery-mono)] text-[11px] uppercase tracking-[0.12em] leading-relaxed sm:right-10"
          style={{ color: PAPER_85 }}
        >
          {hintFocused ? (
            <>
              <p>Click the project to open it</p>
              <p>Esc or click away to step back</p>
            </>
          ) : (
            <>
              <p>Scroll or drag to walk round</p>
              <p>Click a project to look closer</p>
            </>
          )}
        </div>

        <div
          className="pointer-events-auto absolute bottom-[22vh] right-6 flex gap-0.5 rounded-full border p-0.5 font-[family-name:var(--font-gallery-mono)] text-[11px] uppercase tracking-[0.12em] sm:right-10"
          style={{ borderColor: PAPER_35, color: PAPER_85 }}
        >
          <button
            type="button"
            onClick={handleReturnToGallery}
            className="h-6 rounded-full px-3.5"
            style={mode === "gallery" ? { background: INK, color: "#FFF9EC" } : undefined}
          >
            GALLERY
          </button>
          <button
            type="button"
            onClick={handleOpenList}
            className="h-6 rounded-full px-3.5"
            style={mode === "list" ? { background: INK, color: "#FFF9EC" } : undefined}
          >
            LIST
          </button>
        </div>

        <div className="absolute bottom-8 left-6 sm:left-10" style={{ color: PAPER_85 }}>
          <p className="mb-2.5 ml-0.5 font-[family-name:var(--font-gallery-mono)] text-[11px] tracking-[0.14em]">ROAM THE</p>
          <h1
            className="font-[family-name:var(--font-onest)] font-semibold leading-[0.82]"
            style={{ fontSize: "clamp(2.25rem, 8vw, 6.75rem)", color: "rgba(255,255,255,.5)", letterSpacing: "-1px" }}
          >
            PROJECT GALLERY
          </h1>
          <button
            type="button"
            onClick={handleOpenList}
            className="pointer-events-auto mt-3 inline-block border-b font-[family-name:var(--font-gallery-mono)] text-[11px] tracking-[0.12em]"
            style={{ borderColor: PAPER_55 }}
          >
            START EXPLORING →
          </button>
        </div>
      </div>

      {overPrint && pillPos && (
        <div
          className="pointer-events-none fixed z-[35] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 font-[family-name:var(--font-gallery-mono)] text-[11px] tracking-[0.14em] text-white"
          style={{ left: pillPos.x, top: pillPos.y, background: "#1e1b2b" }}
        >
          VIEW THIS PROJECT
        </div>
      )}

      <FlyerTransition ref={flyerRef} />

      {/* ---------- project page overlay ---------- */}
      <section
        className="fixed inset-0 z-[15] overflow-y-auto transition-opacity duration-300"
        style={{
          background: PAGE,
          opacity: mode === "project" ? 1 : 0,
          visibility: mode === "project" ? "visible" : "hidden",
        }}
      >
        {activeProduct && (
          <>
            <div className="grid grid-cols-1 gap-10 px-6 pb-24 pt-24 sm:px-16 lg:grid-cols-[1fr_1fr] lg:px-24">
              <div className="relative">
                <div className="lg:sticky lg:top-24">
                  <div
                    ref={printFrameRef}
                    className="aspect-[3/4.08] w-full max-w-md"
                    style={{ boxShadow: "0 0 0 10px #F6EAD8, 0 2px 10px 10px rgba(58,53,80,.06)" }}
                  >
                    <ThumbMedia
                      product={activeProduct}
                      className="h-full w-full"
                      style={{ visibility: printImgVisible ? "visible" : "hidden" }}
                    />
                  </div>
                </div>
              </div>

              <div className="transition-opacity duration-150" style={{ opacity: pageRightVisible ? 1 : 0 }}>
                <span
                  className="inline-flex h-7 items-center rounded-full border px-3.5 font-[family-name:var(--font-gallery-mono)] text-[11px] uppercase tracking-[0.1em]"
                  style={{ borderColor: INK_35 }}
                >
                  {activeProduct.comingSoon ? `${activeProduct.category} · Coming Soon` : activeProduct.category}
                </span>
                <h1 className="mt-4 font-[family-name:var(--font-gallery-condensed)] text-4xl font-semibold uppercase leading-none sm:text-5xl">
                  {activeProduct.name}
                </h1>
                <p className="mt-2 font-[family-name:var(--font-gallery-serif)] text-lg italic" style={{ color: INK_60 }}>
                  {activeProduct.tagline}
                </p>
                <p className="mt-5 max-w-xl text-sm leading-relaxed" style={{ color: INK_60 }}>
                  {activeProduct.description}
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                  {activeProduct.comingSoon ? (
                    <span
                      className="inline-flex h-12 items-center justify-center px-7 font-[family-name:var(--font-gallery-condensed)] text-sm font-medium tracking-[0.1em]"
                      style={{ background: INK_35, color: INK_60 }}
                    >
                      Coming Soon
                    </span>
                  ) : (
                    <a
                      href={activeProduct.url ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-12 items-center justify-center bg-[var(--ink)] px-7 font-[family-name:var(--font-gallery-condensed)] text-sm font-medium tracking-[0.1em] text-white transition-colors hover:bg-[#2a2640]"
                      style={{ background: INK }}
                    >
                      Visit Live Site →
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleReturnToGallery}
                    className="inline-flex h-12 items-center justify-center border px-7 font-[family-name:var(--font-gallery-condensed)] text-sm font-medium tracking-[0.1em] transition-colors hover:border-[var(--ink)]"
                    style={{ borderColor: INK_35 }}
                  >
                    Close (Esc)
                  </button>
                </div>
              </div>
            </div>

            {related.length > 0 && (
              <div className="mt-6 py-9 pl-6 sm:pl-16 lg:pl-24" style={{ background: "#FBF3E4" }}>
                <h2 className="font-[family-name:var(--font-gallery-condensed)] text-2xl font-semibold uppercase">
                  More Projects
                </h2>
                <div className="mt-7 flex gap-10 overflow-x-auto pb-4 pr-6">
                  {related.map((p) => {
                    const idx = products.indexOf(p);
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={(e) => handlePosterClick(idx, e.currentTarget.getBoundingClientRect())}
                        className="w-40 shrink-0 text-left"
                      >
                        <div className="aspect-[3/4] transition-transform duration-300 hover:-translate-y-1" style={{ boxShadow: "0 0 0 7px #F6EAD8" }}>
                          <ThumbMedia product={p} className="h-full w-full" />
                        </div>
                        <p className="mt-3 font-[family-name:var(--font-gallery-serif)] text-sm font-medium">{p.name}</p>
                        <p className="font-[family-name:var(--font-gallery-serif)] text-xs italic" style={{ color: INK_60 }}>
                          {p.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* ---------- list overlay ---------- */}
      <section
        className="fixed inset-0 z-[14] overflow-y-auto transition-opacity duration-300"
        style={{ background: PAGE, opacity: mode === "list" ? 1 : 0, visibility: mode === "list" ? "visible" : "hidden" }}
      >
        <div className="px-6 py-28 sm:px-16 lg:px-24">
          <h2 className="font-[family-name:var(--font-gallery-condensed)] text-2xl font-semibold uppercase sm:text-3xl">
            The Project Gallery — All Projects
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p, idx) => (
              <button key={p.slug} type="button" onClick={(e) => handlePosterClick(idx, e.currentTarget.getBoundingClientRect())} className="text-left">
                <div className="aspect-[3/4] transition-transform duration-300 hover:-translate-y-1" style={{ boxShadow: "0 0 0 7px #F6EAD8" }}>
                  <ThumbMedia product={p} className="h-full w-full" />
                </div>
                <p className="mt-3.5 font-[family-name:var(--font-gallery-serif)] text-sm font-medium">{p.name}</p>
                <p className="font-[family-name:var(--font-gallery-serif)] text-xs italic" style={{ color: INK_60 }}>
                  {p.tagline}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
});
