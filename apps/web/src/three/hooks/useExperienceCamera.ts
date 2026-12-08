"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import type { RefObject } from "react";
import type { Object3D } from "three";
import type { ParallaxOffset } from "@/hooks/usePointerParallax";

gsap.registerPlugin(ScrollTrigger);

// Referenced by the (currently unwired) HouseBuildModel scroll-reveal
// prototype - kept here since that's where every other camera-progress ref
// shape in this file lives.
export type BuildProgressRef = RefObject<{ value: number }>;

interface Waypoint {
  position: readonly [number, number, number];
  lookAt: readonly [number, number, number];
  fov: number;
}

interface FlatCameraState {
  x: number;
  y: number;
  z: number;
  lx: number;
  ly: number;
  lz: number;
  fov: number;
}

// Ground truth, read directly from the loaded model at runtime (see the
// dev-only HOUSE_BOUNDS/DOOR_HINGE_WORLD console logs in
// HeadquartersModel.tsx) rather than assumed: house world-space bounds are
// x:[-4,4] y:[0,5.2] z:[-10.68,10.68], door hinge at (1.85, 0, 7.05). The
// door/colonnade facade faces outward along +X (confirmed by rendering the
// house from the +X side in Blender during the door-modeling phase, and
// three.js's x-axis is unrotated relative to Blender's on export - only y/z
// are remapped) - so "outside, looking at the door" means large +X,
// looking back toward -X, at the door's own z (7.05).
const DOOR_X = 1.85;
const DOOR_Z = 7.05;

// On the +X axis (not +Z) so the very first thing the viewer sees - before
// any scroll - is the door/colonnade facade, not the house's 21-unit-long
// side. (The house is only 8 units wide in X but 21+ long in Z; a +Z
// waypoint shows the long side.)
//
// lookAt targets DOOR_Z, not the bounding box's z=0 - the house's mass is
// not evenly distributed front-to-back (the colonnade/entrance facade,
// near the door, reads as far more visually prominent than the plain
// rear), so aiming at the pure geometric z-center renders the house
// looking shifted ~180px off-centre at this distance (confirmed by
// measuring rendered screenshots: both the FAR and mid-zoom distances
// independently back out a ~6.5-unit real offset, matching DOOR_Z almost
// exactly). Aiming at DOOR_Z instead keeps the house visually centred.
const FAR: Waypoint = { position: [95, 7, DOOR_Z], lookAt: [0, 3, DOOR_Z], fov: 30 };
// Also the orbit's angle=0 position - must match exactly so the zoom-in and
// orbit stages connect with no pop. Orbits the house's geometric center,
// radius 16 safely clears the house's half-diagonal (~11.4). The orbit's
// own (x, z) formula below is parametrized to match this +X start.
const ZOOM_END: Waypoint = { position: [16, 3.5, 0], lookAt: [0, 2.3, DOOR_Z], fov: 35 };
const ORBIT_RADIUS = 16;
const ORBIT_HEIGHT = 3.5;
const ORBIT_LOOKAT: readonly [number, number, number] = [0, 2.3, DOOR_Z];
const FRONT_VIEW: Waypoint = {
  position: [26, 2.8, DOOR_Z],
  lookAt: [DOOR_X, 2.3, DOOR_Z],
  fov: 30,
};
const DOOR_THRESHOLD: Waypoint = {
  position: [12, 2.3, DOOR_Z],
  lookAt: [-2, 2.1, DOOR_Z],
  fov: 28,
};

// Door_Hinge's local Y axis is the vertical hinge (Blender's Z-up rotation
// becomes three.js's Y-up rotation on export) - sign not yet confirmed
// empirically in three.js (was confirmed in Blender, but the axis
// conversion can flip handedness); verify visually and flip if the door
// swings into itself instead of clearing outward.
const DOOR_OPEN_RADIANS = THREE.MathUtils.degToRad(110);

function toFlatState(w: Waypoint): FlatCameraState {
  return {
    x: w.position[0],
    y: w.position[1],
    z: w.position[2],
    lx: w.lookAt[0],
    ly: w.lookAt[1],
    lz: w.lookAt[2],
    fov: w.fov,
  };
}

export function useExperienceCamera({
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
  const { camera } = useThree();
  const breathOffset = useRef(0);
  const lookAtTarget = useRef(new THREE.Vector3(...ZOOM_END.lookAt));
  const currentLookAt = useRef(new THREE.Vector3(...FAR.lookAt));
  // Ref (not the `active` prop directly) so the GSAP closures built below -
  // which capture whatever was true the one time this effect runs - always
  // read the latest value instead of a stale snapshot from when `ready`
  // first flipped true. Without this gate, this system and the gallery's
  // own pose system (useGalleryPose) would both write to the same global
  // camera every frame regardless of which route is actually active.
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useLayoutEffect(() => {
    if (!ready) return;

    const perspectiveCamera = camera as THREE.PerspectiveCamera;
    const applyState = (state: FlatCameraState) => {
      if (!activeRef.current) return;
      perspectiveCamera.position.set(state.x, state.y, state.z);
      perspectiveCamera.fov = state.fov;
      perspectiveCamera.updateProjectionMatrix();
      currentLookAt.current.set(state.lx, state.ly, state.lz);
    };

    const state = toFlatState(FAR);
    applyState(state);

    const ctx = gsap.context(() => {
      if (!storyContainerRef.current) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: storyContainerRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        },
      });

      // Stage 1: house remains far away until scroll begins, then zooms in
      // with a cinematic close-approach.
      timeline.to(state, {
        ...toFlatState(ZOOM_END),
        duration: 2,
        ease: "power2.inOut",
        onUpdate: () => applyState(state),
      });

      // Stage 2: full 360 degree orbit. Angle-driven (not waypoint-tweened)
      // so it traces an actual circle instead of cutting across the middle;
      // starts exactly at ZOOM_END's position (angle 0) for a seamless
      // handoff from stage 1.
      const orbit = { angle: 0 };
      timeline.to(orbit, {
        angle: Math.PI * 2,
        duration: 3,
        ease: "power1.inOut",
        onUpdate: () => {
          // cos/sin (not sin/cos) so angle=0 lands on (ORBIT_RADIUS, 0) -
          // matching ZOOM_END's +X position above.
          const x = Math.cos(orbit.angle) * ORBIT_RADIUS;
          const y = ORBIT_HEIGHT;
          const z = Math.sin(orbit.angle) * ORBIT_RADIUS;
          if (activeRef.current) {
            perspectiveCamera.position.set(x, y, z);
            currentLookAt.current.set(ORBIT_LOOKAT[0], ORBIT_LOOKAT[1], ORBIT_LOOKAT[2]);
          }
          // Keep the flat state in sync regardless, so the next tween
          // starts from the right place whenever this route becomes
          // active again.
          state.x = x;
          state.y = y;
          state.z = z;
          state.lx = ORBIT_LOOKAT[0];
          state.ly = ORBIT_LOOKAT[1];
          state.lz = ORBIT_LOOKAT[2];
        },
      });

      // Stage 3: shift back to a dead-on front view of the door.
      timeline.to(state, {
        ...toFlatState(FRONT_VIEW),
        duration: 1.5,
        ease: "power1.inOut",
        onUpdate: () => applyState(state),
      });

      // Stage 4: approach the threshold while the door swings open, in
      // lockstep (same timeline label -> same start time).
      timeline.to(
        state,
        {
          ...toFlatState(DOOR_THRESHOLD),
          duration: 2,
          ease: "power1.inOut",
          onUpdate: () => applyState(state),
        },
        "doorApproach",
      );

      if (doorHingeRef.current) {
        timeline.to(
          doorHingeRef.current.rotation,
          { y: DOOR_OPEN_RADIANS, duration: 2, ease: "power1.inOut" },
          "doorApproach",
        );
      }

      // Gentle idle "breathing" drift, layered additively in useFrame below.
      gsap.to(breathOffset, {
        current: 1,
        duration: 4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    });

    return () => ctx.revert();
  }, [ready, camera, storyContainerRef, doorHingeRef]);

  useFrame(() => {
    if (!ready || !activeRef.current) return;
    const perspectiveCamera = camera as THREE.PerspectiveCamera;
    const parallax = parallaxRef.current ?? { x: 0, y: 0 };

    lookAtTarget.current.lerp(
      new THREE.Vector3(
        currentLookAt.current.x + parallax.x * 0.35,
        currentLookAt.current.y + parallax.y * -0.2 + breathOffset.current * 0.08,
        currentLookAt.current.z,
      ),
      0.06,
    );
    perspectiveCamera.lookAt(lookAtTarget.current);
  });
}
