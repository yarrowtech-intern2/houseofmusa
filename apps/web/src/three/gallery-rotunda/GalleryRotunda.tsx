"use client";

import { useEffect, useMemo, useRef } from "react";
import type { MutableRefObject, RefObject } from "react";
import * as THREE from "three";
import type { GalleryProduct, ScreenRect } from "./types";
import {
  R,
  RIN,
  H,
  STEP,
  INNER_RING_COUNT,
  OUTER_RING_COUNT,
  vGradientTexture,
  floorTexture,
  buildPrintGroup,
  refreshLabelTexture,
} from "./rotundaGeometry";
import { useGalleryPose, type GalleryPoseApi } from "./useGalleryPose";

export function GalleryRotunda({
  active,
  products,
  groupOffset,
  apiRef,
  inputActiveRef,
  onHintFocusChange,
  onOverPrintChange,
  onOpenProject,
}: {
  active: boolean;
  products: GalleryProduct[];
  groupOffset: [number, number, number];
  apiRef: RefObject<GalleryPoseApi | null>;
  inputActiveRef: MutableRefObject<boolean>;
  onHintFocusChange?: (focused: boolean) => void;
  onOverPrintChange?: (hovering: boolean, screenPos: { x: number; y: number } | null) => void;
  onOpenProject?: (idx: number, fromRect: ScreenRect) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const printGroupsRef = useRef<THREE.Group[]>([]);
  const offset = useMemo(() => new THREE.Vector3(...groupOffset), [groupOffset]);
  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // A second click on an already-focused frame should open that project's
  // live site directly, not the in-room detail overlay - except for a
  // product with no url yet (comingSoon), which still falls through to the
  // overlay since there's nowhere else to send the click.
  function handleOpenProject(idx: number, fromRect: ScreenRect) {
    const product = products[idx];
    if (product?.url) {
      window.open(product.url, "_blank", "noopener,noreferrer");
      return;
    }
    onOpenProject?.(idx, fromRect);
  }

  useGalleryPose({
    apiRef,
    printGroupsRef,
    groupOffset: offset,
    inputActiveRef,
    activeRef,
    reducedMotion,
    callbacks: { onHintFocusChange, onOverPrintChange, onOpenProject: handleOpenProject },
  });

  useEffect(() => {
    const root = groupRef.current;
    if (!root || products.length === 0) return;

    const outerWallTex = vGradientTexture(
      [
        [0, "#F5EBD8"],
        [0.2, "#FBF3E3"],
        [0.6, "#FBF3E3"],
        [0.86, "#F8EDD9"],
        [1, "#EFDFC4"],
      ],
      4,
      256,
    );
    const outerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 160, 1, true),
      new THREE.MeshBasicMaterial({ map: outerWallTex, side: THREE.BackSide }),
    );
    outerWall.position.y = H / 2;
    root.add(outerWall);

    const innerPillarTex = vGradientTexture(
      [
        [0, "#F7EEDD"],
        [0.3, "#FFFAF0"],
        [0.8, "#FDF5E6"],
        [1, "#F1E1C6"],
      ],
      4,
      256,
    );
    const innerPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
      new THREE.MeshBasicMaterial({ map: innerPillarTex, side: THREE.FrontSide }),
    );
    innerPillar.position.y = H / 2;
    root.add(innerPillar);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ map: floorTexture() }));
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ color: "#FAF1E0", side: THREE.BackSide }),
    );
    ceiling.rotation.x = -Math.PI / 2;
    ceiling.position.y = H;
    root.add(ceiling);

    const n = products.length;
    const printGroups: THREE.Group[] = [];

    for (let s = 0; s < OUTER_RING_COUNT; s += 1) {
      const angle = s * STEP;
      const product = products[s % n]!;
      const grp = buildPrintGroup(product, s % n, "outer");
      grp.position.set(17.98 * Math.cos(angle), 0, 17.98 * Math.sin(angle));
      grp.lookAt(0, 0, 0);
      (grp.userData as { angle: number }).angle = angle;
      root.add(grp);
      printGroups.push(grp);
    }

    const innerOffset = Math.floor(n / 2);
    for (let k = 0; k < INNER_RING_COUNT; k += 1) {
      const angle = (k + 0.5) * ((2 * Math.PI) / INNER_RING_COUNT);
      const productIdx = (k + innerOffset) % n;
      const product = products[productIdx]!;
      const grp = buildPrintGroup(product, productIdx, "inner");
      grp.position.set(12.22 * Math.cos(angle), 0, 12.22 * Math.sin(angle));
      grp.lookAt(grp.position.x * 2, grp.position.y * 2, grp.position.z * 2);
      (grp.userData as { angle: number }).angle = angle;
      root.add(grp);
      printGroups.push(grp);
    }

    printGroupsRef.current = printGroups;

    return () => {
      printGroups.forEach((g) => root.remove(g));
      root.remove(outerWall, innerPillar, floor, ceiling);
      printGroupsRef.current = [];
    };
  }, [products]);

  // Keep label canvases in sync if product copy changes after first build
  // (e.g. real data arrives after the static fallback) without rebuilding
  // the whole room.
  useEffect(() => {
    if (products.length === 0) return;
    for (const grp of printGroupsRef.current) {
      const ud = grp.userData as { printIndex: number; printMesh: THREE.Mesh };
      const product = products[ud.printIndex];
      const labelTex = (ud.printMesh.userData as { labelTexture?: THREE.CanvasTexture }).labelTexture;
      if (product && labelTex) refreshLabelTexture(labelTex, product);
    }
  }, [products]);

  // `active` (the gallery route being current) also gates visibility here -
  // the room is built eagerly and kept mounted (not conditionally rendered)
  // so a future camera flythrough between house and gallery has something
  // to fly into without a pop-in, but it must stay invisible otherwise or
  // its print panels show through the home hero's fog as stray colour
  // behind the house.
  return <group ref={groupRef} position={groupOffset} visible={active} />;
}
