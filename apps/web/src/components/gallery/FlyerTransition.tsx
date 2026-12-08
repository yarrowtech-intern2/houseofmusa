"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import type { ScreenRect } from "@/three/gallery-rotunda/types";

export interface FlyerApi {
  run: (color: string, fromRect: ScreenRect, toRect: ScreenRect, onFinish: () => void) => void;
}

// Ported from gallerytest.html's runFlyer(): a DOM element cloned/positioned
// over the clicked 3D print's screen-space rect (computed once, via
// projectedRectOf in useGalleryPose), then animated via the Web Animations
// API to the destination print-frame's rect. This is a deliberate 3D->2D
// bridge - the 3D side only supplies a one-time screen position, everything
// after that is plain CSS/WAAPI, same as the original.
export const FlyerTransition = forwardRef<FlyerApi>((_props, ref) => {
  const elRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    run(color, fromRect, toRect, onFinish) {
      const el = elRef.current;
      if (!el) {
        onFinish();
        return;
      }
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.style.backgroundColor = color;
      el.style.left = `${fromRect.left}px`;
      el.style.top = `${fromRect.top}px`;
      el.style.width = `${fromRect.width}px`;
      el.style.height = `${fromRect.height}px`;
      el.style.transform = "translate(0px,0px) scale(1,1)";
      el.style.display = "block";

      const dx = toRect.left - fromRect.left;
      const dy = toRect.top - fromRect.top;
      const scaleX = toRect.width / fromRect.width;
      const scaleY = toRect.height / fromRect.height;

      const anim = el.animate(
        [
          { transform: "translate(0px,0px) scale(1,1)" },
          { transform: `translate(${dx}px,${dy}px) scale(${scaleX},${scaleY})` },
        ],
        { duration: reducedMotion ? 0 : 300, easing: "cubic-bezier(.25,.75,.25,1)", fill: "forwards" },
      );
      anim.onfinish = () => {
        el.style.display = "none";
        onFinish();
      };
    },
  }));

  return (
    <div
      ref={elRef}
      style={{
        position: "fixed",
        zIndex: 25,
        display: "none",
        transformOrigin: "0 0",
        boxShadow: "0 0 0 10px #F6EAD8",
      }}
    />
  );
});

FlyerTransition.displayName = "FlyerTransition";
