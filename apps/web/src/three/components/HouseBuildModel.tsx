"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { Object3D } from "three";
import type { DeviceTier } from "@/hooks/useDeviceTier";
import type { BuildProgressRef } from "@/three/hooks/useExperienceCamera";
import { PlaceholderMonument } from "./PlaceholderMonument";

export const NEW_HOUSE_MODEL_PATH = "/models/newhouse.glb";
const DRACO_DECODER_PATH = "/draco/gltf/";

// Construction order for the scroll-driven "wireframe -> laser-build -> solid"
// reveal: matches the part names baked into newhouse.glb by
// E:\s15\3Ds\models\hom\newhouse\build_newhouse.py (Foundation -> walls ->
// towers -> door/porch -> roofs -> medallion). Door_* nodes (Door_Hinge's
// subtree) and Porch_* nodes are grouped under one shared slice each so the
// whole door assembly / whole porch reveals together.
const BUILD_ORDER = [
  "Foundation",
  "Wall_Hall",
  "Tower_Left",
  "Tower_Right",
  "Door",
  "Porch",
  "Roof_Hall",
  "Roof_Tower_Left",
  "Roof_Tower_Right",
  "Gable_Medallion",
] as const;

// How far adjacent parts' reveal slices overlap, in units of one slice width -
// keeps the laser reading as one continuous sweep through the building
// instead of snapping part-to-part.
const SLICE_OVERLAP = 0.6;

const WIREFRAME_COLOR = new THREE.Color("#bfe6ff");
const LASER_COLOR = new THREE.Color("#ffcf6b");

function partKeyFor(name: string): string | null {
  if (name.startsWith("Door_")) return "Door";
  if (name.startsWith("Porch_")) return "Porch";
  return (BUILD_ORDER as readonly string[]).includes(name) ? name : null;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying float vLocalY;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vLocalY = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uGlowColor;
  uniform float uReveal;
  uniform float uMinY;
  uniform float uMaxY;
  varying vec3 vNormal;
  varying float vLocalY;

  void main() {
    float t = clamp((vLocalY - uMinY) / max(uMaxY - uMinY, 0.0001), 0.0, 1.0);
    if (t > uReveal) discard;

    vec3 lightDir = normalize(vec3(0.5, 0.75, 0.45));
    float diffuse = max(dot(normalize(vNormal), lightDir), 0.0);
    vec3 base = uColor * (0.45 + 0.55 * diffuse);

    float band = 1.0 - smoothstep(0.0, 0.06, uReveal - t);
    vec3 color = mix(base, uGlowColor, band);
    gl_FragColor = vec4(color, 1.0);
  }
`;

interface RevealEntry {
  revealUniform: { value: number };
  edgesMaterial: THREE.LineBasicMaterial;
  start: number;
  end: number;
}

function buildRevealEntries(scene: Object3D): RevealEntry[] {
  const n = BUILD_ORDER.length;
  const sliceFor = (key: string): [number, number] => {
    const i = BUILD_ORDER.indexOf(key as (typeof BUILD_ORDER)[number]);
    const start = Math.max(0, (i - SLICE_OVERLAP) / n);
    const end = Math.min(1, (i + 1 + SLICE_OVERLAP) / n);
    return [start, end];
  };

  const entries: RevealEntry[] = [];

  scene.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const key = partKeyFor(child.name);
    if (!key) return;

    const geometry = child.geometry as THREE.BufferGeometry;
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox!;

    const sourceColor =
      (child.material as THREE.MeshStandardMaterial)?.color ?? new THREE.Color("#ffffff");
    const [start, end] = sliceFor(key);

    const revealUniform = { value: 0 };
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: sourceColor.clone() },
        uGlowColor: { value: LASER_COLOR.clone() },
        uReveal: revealUniform,
        uMinY: { value: bbox.min.y },
        uMaxY: { value: bbox.max.y },
      },
    });
    child.material = material;

    const edgesGeometry = new THREE.EdgesGeometry(geometry, 1);
    const edgesMaterial = new THREE.LineBasicMaterial({
      color: WIREFRAME_COLOR,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    child.add(new THREE.LineSegments(edgesGeometry, edgesMaterial));

    entries.push({ revealUniform, edgesMaterial, start, end });
  });

  return entries;
}

function RealHouseBuildModel({
  tier,
  buildProgressRef,
  onDoorHingeReady,
}: {
  tier: DeviceTier;
  buildProgressRef: BuildProgressRef;
  onDoorHingeReady?: (hinge: Object3D) => void;
}) {
  const { scene } = useGLTF(NEW_HOUSE_MODEL_PATH, DRACO_DECODER_PATH);
  const entriesRef = useRef<RevealEntry[]>([]);

  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = tier !== "low";
        child.receiveShadow = true;
      }
    });

    entriesRef.current = buildRevealEntries(scene);

    const hinge = scene.getObjectByName("Door_Hinge");
    if (hinge) onDoorHingeReady?.(hinge);
  }, [scene, tier, onDoorHingeReady]);

  useFrame(() => {
    if (!buildProgressRef.current) return;
    const global = buildProgressRef.current.value;
    for (const entry of entriesRef.current) {
      const span = Math.max(entry.end - entry.start, 0.0001);
      const local = THREE.MathUtils.clamp((global - entry.start) / span, 0, 1);
      entry.revealUniform.value = local;
      entry.edgesMaterial.opacity = 1 - THREE.MathUtils.smoothstep(local, 0, 1);
    }
  });

  return <primitive object={scene} />;
}

export function HouseBuildModel({
  hasModel,
  tier,
  buildProgressRef,
  onDoorHingeReady,
}: {
  hasModel: boolean;
  tier: DeviceTier;
  buildProgressRef: BuildProgressRef;
  onDoorHingeReady?: (hinge: Object3D) => void;
}) {
  if (!hasModel) return <PlaceholderMonument tier={tier} />;
  return (
    <RealHouseBuildModel
      tier={tier}
      buildProgressRef={buildProgressRef}
      onDoorHingeReady={onDoorHingeReady}
    />
  );
}

useGLTF.preload(NEW_HOUSE_MODEL_PATH, DRACO_DECODER_PATH);
