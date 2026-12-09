"use client";

import { useEffect, useRef, useState } from "react";
import { RevealText } from "@/components/motion/RevealText";
import { MeshText } from "@/components/motion/MeshText";
import { useHoverPointer } from "@/hooks/useHoverPointer";

/**
 * The hero title: plays the usual word-reveal on load, then — only on
 * hover-capable pointer devices — swaps in a WebGL liquid-mesh canvas sized
 * and fonted to match the just-revealed heading exactly, so the handoff is
 * invisible. Touch devices never pay for the second WebGL context; they
 * just keep the plain revealed heading.
 */
export function InteractiveHeroTitle({
  text,
  className,
  fontFamily = "Azonix",
  fontWeight = 400,
}: {
  text: string;
  className?: string;
  fontFamily?: string;
  fontWeight?: number;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hasHoverPointer = useHoverPointer();
  const [revealed, setRevealed] = useState(false);
  const [metrics, setMetrics] = useState<{ fontSize: number; color: string } | null>(null);

  const showMesh = hasHoverPointer && revealed && metrics !== null;

  useEffect(() => {
    if (!revealed || !hasHoverPointer) return;
    const h1 = wrapperRef.current?.querySelector("h1");
    if (!h1) return;

    const measure = () => {
      const style = getComputedStyle(h1);
      setMetrics({ fontSize: parseFloat(style.fontSize), color: style.color });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(h1);
    return () => ro.disconnect();
  }, [revealed, hasHoverPointer]);

  return (
    <div ref={wrapperRef} className="relative">
      <RevealText
        as="h1"
        text={text}
        mode="word"
        trigger="immediate"
        delay={0.2}
        onComplete={() => setRevealed(true)}
        // Plain concatenation on purpose, not cn()/twMerge: twMerge doesn't
        // recognize the custom text-display-* font-size tokens and
        // misclassifies them as conflicting with text-color utilities
        // (e.g. text-white), silently dropping the font-size class.
        className={showMesh ? `${className ?? ""} invisible` : className}
      />
      {showMesh && metrics ? (
        <div className="absolute inset-0">
          <MeshText
            text={text}
            color={metrics.color}
            fontFamily={fontFamily}
            fontWeight={fontWeight}
            fontSize={metrics.fontSize}
            colorSplit
            customColors={["#FF6F00", "#2F78ED"]}
            force={18}
            className="pointer-events-auto size-full"
          />
        </div>
      ) : null}
    </div>
  );
}
