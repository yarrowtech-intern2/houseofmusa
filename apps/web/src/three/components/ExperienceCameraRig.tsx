"use client";

import type { RefObject } from "react";
import type { Object3D } from "three";
import { useExperienceCamera } from "@/three/hooks/useExperienceCamera";
import type { ParallaxOffset } from "@/hooks/usePointerParallax";

export function ExperienceCameraRig({
  active,
  ready,
  storyContainerRef,
  parallaxRef,
  doorHingeRef,
}: {
  active: boolean;
  ready: boolean;
  storyContainerRef: RefObject<HTMLElement>;
  parallaxRef: RefObject<ParallaxOffset>;
  doorHingeRef: RefObject<Object3D | null>;
}) {
  useExperienceCamera({ active, ready, storyContainerRef, parallaxRef, doorHingeRef });
  return null;
}
