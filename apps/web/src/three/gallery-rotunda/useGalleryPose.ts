"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MutableRefObject, RefObject } from "react";
import type { ScreenRect } from "./types";
import { PW, PH } from "./rotundaGeometry";

// Ported from gallerytest.html's camera pose state machine (`state`,
// `poseToCamera`, `startGlide`/`focusOn`/`stepBack`, the wheel/drag/click
// input handlers, and `projectedRectOf`) - kept ref-based (not React state)
// since it all needs to run at 60fps without triggering re-renders.

export type PoseMode = "intro-wait" | "intro" | "walk" | "glide" | "focus";

interface Pose {
  th: number;
  r: number;
  yaw: number;
  y: number;
  pitch: number;
}

interface PoseConfig {
  walk: { r: number; yaw: number; y: number; pitch: number };
  focus: {
    yOffset: number;
    pitch: number;
    outer: { rOffset: number; yaw: number };
    inner: { rOffset: number; yaw: number };
  };
}

const POSE_CONFIG: { desktop: PoseConfig; smallPortrait: PoseConfig } = {
  desktop: {
    walk: { r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 },
    focus: { yOffset: -0.52, pitch: 0, outer: { rOffset: -4.26, yaw: Math.PI / 2 }, inner: { rOffset: 4.26, yaw: -Math.PI / 2 } },
  },
  smallPortrait: {
    walk: { r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 },
    focus: { yOffset: -1.05, pitch: 0, outer: { rOffset: -5.2, yaw: Math.PI / 2 }, inner: { rOffset: 5.2, yaw: -Math.PI / 2 } },
  },
};

const STEP_ANGLE = (2 * Math.PI) / 36;

function easeOutQuart(t: number) {
  return 1 - (1 - t) ** 4;
}
function easeOutQuad(t: number) {
  return 1 - (1 - t) ** 2;
}
function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export interface GalleryPoseApi {
  snapStep: (d: number) => void;
  focusOnGroup: (group: THREE.Group) => void;
  focusNearestWithIndex: (printIndex: number) => void;
}

export interface GalleryPoseCallbacks {
  onHintFocusChange?: (focused: boolean) => void;
  onOverPrintChange?: (hovering: boolean, screenPos: { x: number; y: number } | null) => void;
  onOpenProject?: (idx: number, fromRect: ScreenRect) => void;
}

export function useGalleryPose({
  apiRef,
  printGroupsRef,
  groupOffset,
  inputActiveRef,
  activeRef,
  reducedMotion,
  callbacks,
}: {
  apiRef: RefObject<GalleryPoseApi | null>;
  printGroupsRef: RefObject<THREE.Group[]>;
  groupOffset: THREE.Vector3;
  inputActiveRef: MutableRefObject<boolean>;
  activeRef: RefObject<boolean>;
  reducedMotion: boolean;
  callbacks: GalleryPoseCallbacks;
}) {
  const { camera, gl, size } = useThree();

  // The 32deg fov baked into ExperienceCanvas is a *vertical* fov tuned by
  // eye for the desktop view, which sits near 16:9. On a narrow portrait
  // phone screen, fixing the vertical fov leaves the horizontal fov far
  // narrower than that 16:9 reference (horizontalFov = f(verticalFov,
  // aspect), and aspect shrinks a lot in portrait) - everything reads as
  // zoomed in because you simply see less of the room side-to-side. This
  // keeps the *horizontal* framing constant across aspect ratios by solving
  // for whatever vertical fov reproduces it instead.
  useEffect(() => {
    const perspectiveCamera = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const REFERENCE_ASPECT = 16 / 9;
    const REFERENCE_VERTICAL_FOV = 32;
    const referenceHalfHorizontal = Math.atan(
      Math.tan(THREE.MathUtils.degToRad(REFERENCE_VERTICAL_FOV) / 2) * REFERENCE_ASPECT,
    );
    const newHalfVertical = Math.atan(Math.tan(referenceHalfHorizontal) / aspect);
    const newFov = THREE.MathUtils.radToDeg(newHalfVertical) * 2;
    perspectiveCamera.fov = THREE.MathUtils.clamp(newFov, REFERENCE_VERTICAL_FOV, 78);
    perspectiveCamera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  const stateRef = useRef({
    mode: "intro-wait" as PoseMode,
    th: 0,
    target: 0,
    pose: { th: 0, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 } as Pose,
    focusedMesh: null as THREE.Mesh | null,
    glide: null as { from: Pose; to: Pose; t: number; duration: number; onDone?: () => void } | null,
    intro: null as { from: Pose; to: Pose; t: number; duration: number } | null,
  });

  function isSmallPortrait() {
    if (typeof window === "undefined") return false;
    const small = window.matchMedia(
      "(max-width:819px), (orientation:portrait) and (max-width:1100px), (orientation:landscape) and (max-height:500px)",
    ).matches;
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    return small && portrait;
  }

  function poseCfg(): PoseConfig {
    return isSmallPortrait() ? POSE_CONFIG.smallPortrait : POSE_CONFIG.desktop;
  }
  function walkPose() {
    return poseCfg().walk;
  }
  function spawnAngle() {
    return isSmallPortrait() ? 0.14 + 0.9 * STEP_ANGLE : 0.14;
  }
  function focusPoseFor(group: THREE.Group, th: number): Pose {
    const cfg = poseCfg();
    const { wall } = group.userData as { wall: "outer" | "inner" };
    const wallCfg = wall === "outer" ? cfg.focus.outer : cfg.focus.inner;
    const baseR = wall === "outer" ? 18 : 12.2;
    return { th, r: baseR + wallCfg.rOffset, yaw: wallCfg.yaw, y: 1.95 + cfg.focus.yOffset, pitch: cfg.focus.pitch };
  }
  function nearestAngle(angle: number, th: number) {
    let a = angle;
    while (a - th > Math.PI) a -= 2 * Math.PI;
    while (a - th < -Math.PI) a += 2 * Math.PI;
    return a;
  }

  function poseToCamera(pose: Pose) {
    const { th, r, yaw, y, pitch } = pose;
    const tangent = new THREE.Vector3(Math.sin(th), 0, -Math.cos(th));
    const normal = new THREE.Vector3(Math.cos(th), 0, Math.sin(th));
    const pos = new THREE.Vector3(r * Math.cos(th), y, r * Math.sin(th));
    const dir = tangent.multiplyScalar(Math.cos(yaw)).add(normal.multiplyScalar(Math.sin(yaw)));
    const look = pos.clone().add(dir).add(new THREE.Vector3(0, pitch, 0));
    camera.position.copy(pos).add(groupOffset);
    camera.lookAt(look.add(groupOffset));
  }

  function startGlide(toPose: Pose, onDone?: () => void, duration = 0.95) {
    const s = stateRef.current;
    if (reducedMotion) {
      s.pose = { ...toPose };
      s.glide = null;
      onDone?.();
      return;
    }
    s.glide = { from: { ...s.pose }, to: { ...toPose }, t: 0, duration, onDone };
    s.mode = "glide";
  }

  function focusOnGroup(group: THREE.Group, fromCurrentPose = true) {
    const s = stateRef.current;
    const angle = (group.userData as { angle: number }).angle;
    const toPose = focusPoseFor(group, nearestAngle(angle, fromCurrentPose ? s.pose.th : s.th));
    startGlide(toPose, () => {
      s.mode = "focus";
      s.focusedMesh = (group.userData as { printMesh: THREE.Mesh }).printMesh;
      callbacks.onHintFocusChange?.(true);
    });
  }

  function stepBack() {
    const s = stateRef.current;
    if (s.mode !== "focus") return;
    const newTarget = s.pose.th + spawnAngle();
    s.target = newTarget;
    const wp = walkPose();
    startGlide({ th: newTarget, r: wp.r, yaw: wp.yaw, y: wp.y, pitch: wp.pitch }, () => {
      s.mode = "walk";
      s.th = newTarget;
      s.focusedMesh = null;
      callbacks.onHintFocusChange?.(false);
      callbacks.onOverPrintChange?.(false, null);
    });
  }

  function snapStep(d: number) {
    const s = stateRef.current;
    if (!inputActiveRef.current) return;
    if (s.mode === "focus") {
      stepBack();
      return;
    }
    if (s.mode === "glide") return;
    s.target = (Math.round((s.target - spawnAngle()) / STEP_ANGLE) - d) * STEP_ANGLE + spawnAngle();
  }

  function focusNearestWithIndex(printIndex: number) {
    const groups = printGroupsRef.current ?? [];
    const s = stateRef.current;
    let best: THREE.Group | null = null;
    let bestDist = Infinity;
    for (const g of groups) {
      const ud = g.userData as { printIndex: number; angle: number };
      if (ud.printIndex !== printIndex) continue;
      const a = nearestAngle(ud.angle, s.pose.th);
      const d = Math.abs(a - s.pose.th);
      if (d < bestDist) {
        bestDist = d;
        best = g;
      }
    }
    if (best) focusOnGroup(best, true);
  }

  useImperativeHandle(apiRef, () => ({ snapStep, focusOnGroup, focusNearestWithIndex }), []);

  function projectedRectOf(mesh: THREE.Mesh): ScreenRect {
    camera.updateMatrixWorld();
    mesh.updateWorldMatrix(true, false);
    const hw = PW / 2;
    const hh = PH / 2;
    const corners: Array<[number, number, number]> = [
      [-hw, -hh, 0],
      [hw, -hh, 0],
      [hw, hh, 0],
      [-hw, hh, 0],
    ];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const v = new THREE.Vector3();
    for (const c of corners) {
      v.set(c[0], c[1], c[2]).applyMatrix4(mesh.matrixWorld).project(camera);
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (1 - (v.y * 0.5 + 0.5)) * window.innerHeight;
      minX = Math.min(minX, sx);
      maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy);
      maxY = Math.max(maxY, sy);
    }
    return { left: minX, top: minY, width: maxX - minX, height: maxY - minY };
  }

  // ---- input wiring -------------------------------------------------
  useEffect(() => {
    const el = gl.domElement;
    const raycaster = new THREE.Raycaster();
    let pointerDown = false;
    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let dragStartAngle = 0;
    let activePointerId: number | null = null;

    function toNDC(cx: number, cy: number) {
      return new THREE.Vector2((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
    }

    function handleClick(cx: number, cy: number) {
      const s = stateRef.current;
      if (!activeRef.current || !inputActiveRef.current || s.mode === "glide") return;
      raycaster.setFromCamera(toNDC(cx, cy), camera);
      const groups = printGroupsRef.current ?? [];
      const meshes = groups.map((g) => (g.userData as { printMesh: THREE.Mesh }).printMesh);
      const hits = raycaster.intersectObjects(meshes);
      if (hits.length === 0) {
        if (s.mode === "focus") stepBack();
        return;
      }
      const mesh = hits[0]!.object as THREE.Mesh;
      const group = mesh.userData.group as THREE.Group;
      if (s.mode === "focus") {
        if (mesh === s.focusedMesh) {
          callbacks.onOpenProject?.((group.userData as { printIndex: number }).printIndex, projectedRectOf(mesh));
        } else {
          callbacks.onOverPrintChange?.(false, null);
          focusOnGroup(group, true);
        }
      } else if (s.mode === "walk") {
        focusOnGroup(group, true);
      }
    }

    function onWheel(e: WheelEvent) {
      if (!activeRef.current || !inputActiveRef.current) return;
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 33;
      const s = stateRef.current;
      if (s.mode === "focus") stepBack();
      s.target += -dy * 0.0016;
    }

    function onPointerDown(e: PointerEvent) {
      if (!activeRef.current || !inputActiveRef.current) return;
      pointerDown = true;
      isDragging = false;
      downX = e.clientX;
      downY = e.clientY;
      dragStartAngle = stateRef.current.target;
      activePointerId = e.pointerId;
      el.setPointerCapture(e.pointerId);
    }

    function onPointerMove(e: PointerEvent) {
      if (!activeRef.current || !inputActiveRef.current) return;
      const s = stateRef.current;
      if (pointerDown) {
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        if (!isDragging && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
          isDragging = true;
          if (s.mode === "focus") stepBack();
        }
        if (isDragging) {
          const small = window.matchMedia("(max-width:819px)").matches;
          const coef = small ? 0.0042 : 0.0022;
          const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          s.target = dragStartAngle + delta * coef;
        }
      } else if (s.mode === "focus" && s.focusedMesh) {
        raycaster.setFromCamera(toNDC(e.clientX, e.clientY), camera);
        const hit = raycaster.intersectObject(s.focusedMesh)[0];
        callbacks.onOverPrintChange?.(!!hit, hit ? { x: e.clientX, y: e.clientY } : null);
      }
    }

    function endPointer(e: PointerEvent) {
      if (!pointerDown) return;
      pointerDown = false;
      if (activePointerId != null) {
        try {
          el.releasePointerCapture(activePointerId);
        } catch {
          // ignore
        }
      }
      if (!isDragging) handleClick(e.clientX, e.clientY);
      isDragging = false;
    }

    function onKeyDown(e: KeyboardEvent) {
      // Closing an open project/list overlay on Escape is owned by the DOM
      // layer (GalleryDomChrome), which also sets inputActiveRef to false
      // while an overlay is open - so this handler deliberately no-ops in
      // that case rather than also stepping the camera back out of focus,
      // which would otherwise fire as a second, competing glide the same
      // frame the overlay's own Escape handler re-focuses the room.
      if (!activeRef.current || !inputActiveRef.current) return;
      if (e.key === "Escape") {
        if (stateRef.current.mode === "focus") stepBack();
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") snapStep(1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") snapStep(-1);
    }

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", endPointer);
    el.addEventListener("pointercancel", endPointer);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", endPointer);
      el.removeEventListener("pointercancel", endPointer);
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, camera]);

  // ---- intro (fly-in from spawn angle once mounted) -------------------
  useEffect(() => {
    const s = stateRef.current;
    s.th = s.target = spawnAngle();
    const wp = walkPose();
    const toPose = { th: spawnAngle(), r: wp.r, yaw: wp.yaw, y: wp.y, pitch: wp.pitch };
    const fromPose = { th: spawnAngle() + 0.16, r: wp.r - 0.35, yaw: wp.yaw, y: wp.y, pitch: wp.pitch };
    if (reducedMotion) {
      s.pose = toPose;
      s.mode = "walk";
      s.th = toPose.th;
      s.target = toPose.th;
    } else {
      s.pose = fromPose;
      s.mode = "intro";
      s.intro = { from: fromPose, to: toPose, t: 0, duration: 1.4 };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- per-frame update ------------------------------------------------
  useFrame((_, dt) => {
    const s = stateRef.current;
    const clampedDt = Math.min(dt, 0.1);

    if (s.mode === "intro" && s.intro) {
      const intro = s.intro;
      intro.t = Math.min(intro.t + clampedDt / intro.duration, 1);
      const e = 1 - 2 ** (-10 * intro.t);
      s.pose = {
        th: lerp(intro.from.th, intro.to.th, e),
        r: lerp(intro.from.r, intro.to.r, e),
        yaw: intro.to.yaw,
        y: intro.to.y,
        pitch: intro.to.pitch,
      };
      if (intro.t >= 1) {
        s.pose = { ...intro.to };
        s.mode = "walk";
        s.th = intro.to.th;
        s.target = intro.to.th;
        s.intro = null;
      }
    } else if (s.mode === "glide" && s.glide) {
      const gl2 = s.glide;
      gl2.t = Math.min(gl2.t + clampedDt / gl2.duration, 1);
      s.pose = {
        th: lerp(gl2.from.th, gl2.to.th, easeOutQuart(gl2.t)),
        yaw: lerp(gl2.from.yaw, gl2.to.yaw, easeOutQuad(gl2.t)),
        r: lerp(gl2.from.r, gl2.to.r, easeOutCubic(gl2.t)),
        y: lerp(gl2.from.y, gl2.to.y, easeOutCubic(gl2.t)),
        pitch: lerp(gl2.from.pitch, gl2.to.pitch, easeOutCubic(gl2.t)),
      };
      if (gl2.t >= 1) {
        s.pose = { ...gl2.to };
        const { onDone } = gl2;
        s.glide = null;
        onDone?.();
      }
    } else if (s.mode === "walk") {
      const k = reducedMotion ? 1 : 1 - Math.exp(-clampedDt / 0.36);
      s.th += (s.target - s.th) * k;
      const wp = walkPose();
      s.pose = { th: s.th, r: wp.r, yaw: wp.yaw, y: wp.y, pitch: wp.pitch };
    }

    // State machine math still runs even when inactive (cheap, and keeps
    // pose continuity for whenever this route becomes active again) - only
    // the actual write to the shared global camera is gated, so this and
    // useExperienceCamera's home system never fight over it the same
    // frame.
    if (activeRef.current) poseToCamera(s.pose);
  });
}
