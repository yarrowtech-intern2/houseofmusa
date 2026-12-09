"use client";

import { useEffect, useState } from "react";

/**
 * True only for devices with a real hover-capable, precise pointer (mouse,
 * trackpad) — false for touch, even on large tablets. Used to gate effects
 * that are fundamentally pointer-hover interactions with no touch analog.
 */
export function useHoverPointer(): boolean {
  const [hasHoverPointer, setHasHoverPointer] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    setHasHoverPointer(query.matches);
    const listener = (event: MediaQueryListEvent) => setHasHoverPointer(event.matches);
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }, []);

  return hasHoverPointer;
}
