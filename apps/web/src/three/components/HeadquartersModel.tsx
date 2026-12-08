"use client";

import { useEffect, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import type { Group, Object3D } from "three";
import { Mesh } from "three";
import { PlaceholderMonument } from "./PlaceholderMonument";
import type { DeviceTier } from "@/hooks/useDeviceTier";

export const HOUSE_MODEL_PATH = "/models/house.glb";
const DRACO_DECODER_PATH = "/draco/gltf/";

function RealHeadquartersModel({
  tier,
  onDoorHingeReady,
}: {
  tier: DeviceTier;
  onDoorHingeReady?: (hinge: Object3D) => void;
}) {
  const { scene } = useGLTF(HOUSE_MODEL_PATH, DRACO_DECODER_PATH);
  const ref = useRef<Group>(null);

  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof Mesh) {
        child.castShadow = tier !== "low";
        child.receiveShadow = true;
      }
    });

    const hinge = scene.getObjectByName("Door_Hinge");
    if (hinge) onDoorHingeReady?.(hinge);
  }, [scene, tier, onDoorHingeReady]);

  // house.glb is now house-only geometry (the bundled "Winter_Trees"/"Snow_"
  // environment pack was extracted out separately - see
  // tools/blender/extract_house.py and assets/blender/house.blend for the
  // editable source). The export is pre-centered at world origin, base
  // flush with y=0, scaled so its width is 8 units - no manual scale/offset
  // math needed here. "Door_Hinge" is a named empty in the glTF scene graph
  // - rotating its local Y axis (the vertical hinge axis) swings the door
  // open/closed; see ExperienceCameraRig for the tween that drives it.
  return <primitive ref={ref} object={scene} />;
}

/**
 * `hasModel` is resolved server-side (fs.existsSync) in the page component —
 * see public/models/README.md. Keeps the loader from ever attempting to
 * fetch a file we already know is absent.
 */
export function HeadquartersModel({
  hasModel,
  tier,
  onDoorHingeReady,
}: {
  hasModel: boolean;
  tier: DeviceTier;
  onDoorHingeReady?: (hinge: Object3D) => void;
}) {
  if (hasModel) return <RealHeadquartersModel tier={tier} onDoorHingeReady={onDoorHingeReady} />;
  return <PlaceholderMonument tier={tier} />;
}
