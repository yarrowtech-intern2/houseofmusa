"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export const GROUNDS_MODEL_PATH = "/models/grounds.glb";
const DRACO_DECODER_PATH = "/draco/gltf/";

// Meshes whose material gets the wind-sway vertex patch below - grass
// blades and wildflower stems/petals, the only geometry built with a
// "SwayMask" colour attribute (see build_grounds.py).
const WIND_SWAY_MESH_NAMES = new Set(["GrassBlades", "Flowers"]);

// Separate asset from house.glb by design - loaded and positioned
// independently so the grounds can be swapped/adjusted without touching the
// house. Pre-centered at world origin, matching house.glb's convention.
//
// Grass/flowers are static baked geometry - they can't animate on their
// own, so "waving" has to happen here at runtime rather than in Blender.
// build_grounds.py stores a 0 (root, planted - must not move) -> 1 (tip,
// free to flex) weight in a second vertex-colour attribute ("SwayMask",
// exported as glTF COLOR_1, which three.js's GLTFLoader exposes as the
// geometry attribute "color_1"). The patch below reads it back in a
// material.onBeforeCompile hook to displace each vertex sideways by an
// amount scaled by that weight and a two-frequency sine driven by a
// uTime uniform, phase-offset by world position so the field doesn't
// sway in rigid lockstep.
export function GroundsModel() {
  const { scene } = useGLTF(GROUNDS_MODEL_PATH, DRACO_DECODER_PATH);
  const windUniforms = useRef<{ value: number }[]>([]);

  useEffect(() => {
    windUniforms.current = [];
    scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (!WIND_SWAY_MESH_NAMES.has(child.name)) return;
      if (!child.geometry.attributes.color_1) return;

      const material = child.material as THREE.MeshStandardMaterial;
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = { value: 0 };
        shader.vertexShader = shader.vertexShader
          .replace(
            "void main() {",
            "attribute vec3 color_1;\nuniform float uTime;\nvoid main() {",
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            float windSway = color_1.r;
            float windPhase = transformed.x * 0.55 + transformed.z * 0.55;
            float sway = sin(uTime * 1.6 + windPhase) * 0.12 + sin(uTime * 3.4 + windPhase * 1.8) * 0.045;
            transformed.x += sway * windSway;
            transformed.z += sway * windSway * 0.6;`,
          );
        windUniforms.current.push(shader.uniforms.uTime);
      };
      material.needsUpdate = true;
    });
  }, [scene]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    for (const uniform of windUniforms.current) uniform.value = t;
  });

  return <primitive object={scene} />;
}

useGLTF.preload(GROUNDS_MODEL_PATH, DRACO_DECODER_PATH);
