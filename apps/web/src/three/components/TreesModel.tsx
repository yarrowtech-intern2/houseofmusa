"use client";

import { useGLTF } from "@react-three/drei";

export const TREES_MODEL_PATH = "/models/trees.glb";
const DRACO_DECODER_PATH = "/draco/gltf/";

// Separate asset from grounds.glb (and house.glb) by the same convention -
// a forest band scattered from real Poly Haven tree scans, independently
// swappable/re-scattered without re-baking the ground. Pre-centered at
// world origin, matching grounds.glb's convention.
//
// Deliberately NOT preloaded at module scope (unlike GroundsModel) - this
// is an 11MB background layer rendered only once the scene reports ready
// (see ExperienceCanvas.tsx), and a top-level preload() call would start
// the fetch immediately on import regardless, competing with the house
// for bandwidth during the critical initial load.
export function TreesModel() {
  const { scene } = useGLTF(TREES_MODEL_PATH, DRACO_DECODER_PATH);
  return <primitive object={scene} />;
}
