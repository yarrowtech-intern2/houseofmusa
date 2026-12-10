"use client";

import { Canvas } from "@react-three/fiber";
import type { MutableRefObject, RefObject } from "react";
import { GalleryRotunda } from "@/three/gallery-rotunda/GalleryRotunda";
import type { GalleryPoseApi } from "@/three/gallery-rotunda/useGalleryPose";
import type { GalleryProduct, ScreenRect } from "@/three/gallery-rotunda/types";
import { useDeviceTier } from "@/hooks/useDeviceTier";

const DPR_BY_TIER = { low: [1, 1] as [number, number], mid: [1, 1.5] as [number, number], high: [1, 2] as [number, number] };

// Where the rotunda sits - no longer offset relative to a house scene (the
// home route now has its own fully separate MeadowSundown renderer), kept at
// the origin now that this Canvas is gallery-only.
const GALLERY_OFFSET: [number, number, number] = [0, 1, 0];

export function ExperienceCanvas({
  active,
  galleryActive,
  galleryProducts,
  galleryApiRef,
  galleryInputActiveRef,
  onGalleryHintFocusChange,
  onGalleryOverPrintChange,
  onGalleryOpenProject,
}: {
  active: boolean;
  galleryActive: boolean;
  galleryProducts: GalleryProduct[];
  galleryApiRef: RefObject<GalleryPoseApi | null>;
  galleryInputActiveRef: MutableRefObject<boolean>;
  onGalleryHintFocusChange: (focused: boolean) => void;
  onGalleryOverPrintChange: (hovering: boolean, pos: { x: number; y: number } | null) => void;
  onGalleryOpenProject: (idx: number, rect: ScreenRect) => void;
}) {
  const tier = useDeviceTier();

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows={tier !== "low"}
      dpr={DPR_BY_TIER[tier]}
      gl={{ antialias: tier !== "low", powerPreference: "high-performance" }}
      camera={{ fov: 32, near: 0.1, far: 250 }}
      style={{ touchAction: "none" }}
    >
      <color attach="background" args={["#EBEBEB"]} />
      <fog attach="fog" args={["#EBEBEB", 60, 235]} />

      <ambientLight intensity={0.5} />
      <directionalLight
        position={[8, 10, 6]}
        intensity={1.4}
        color="#FFE3C2"
        castShadow={tier !== "low"}
        shadow-mapSize={tier === "high" ? [2048, 2048] : [1024, 1024]}
      />
      <directionalLight position={[-8, 4, -6]} intensity={0.3} color="#2F78ED" />

      <GalleryRotunda
        active={galleryActive}
        products={galleryProducts}
        groupOffset={GALLERY_OFFSET}
        apiRef={galleryApiRef}
        inputActiveRef={galleryInputActiveRef}
        onHintFocusChange={onGalleryHintFocusChange}
        onOverPrintChange={onGalleryOverPrintChange}
        onOpenProject={onGalleryOpenProject}
      />
    </Canvas>
  );
}
