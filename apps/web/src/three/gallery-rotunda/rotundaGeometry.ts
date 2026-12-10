import * as THREE from "three";
import type { GalleryProduct } from "./types";

// Ported ~1:1 from the original gallerytest.html prototype's <script> block
// (room geometry, canvas-gradient textures, print-frame construction) - the
// visual identity the user explicitly wants preserved, just re-homed as R3F
// helpers instead of a standalone <script type="module">.

export const R = 18;
export const RIN = 12.2;
export const H = 6.2;
export const PW = 1.36;
// True 3:4 (width:height) to match the real poster images - was 763/567
// (≈0.743:1, a close-but-not-exact stand-in from the original prototype).
export const PH = (PW * 4) / 3;
export const PY = 1.95;
export const STEP = (2 * Math.PI) / 36;
export const INNER_RING_COUNT = 24;
export const OUTER_RING_COUNT = 36;

export function vGradientTexture(stops: Array<[number, string]>, w: number, h: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([t, color]) => g.addColorStop(t, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// CircleGeometry uses planar (orthographic) UVs -- a vertex's uv is just its
// (x, y) projected into the 0-1 square -- so horizontal bands painted here
// read as straight, parallel floorboards across the circular room.
export function floorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d")!;

  const plankTones = ["#7C4F2E", "#8A5A35", "#96643C", "#80532F", "#8F5F39", "#79502D"];
  const plankHeight = 28;

  for (let y = 0; y < 1024; y += plankHeight) {
    ctx.fillStyle = plankTones[Math.floor(Math.random() * plankTones.length)]!;
    ctx.fillRect(0, y, 1024, plankHeight);

    ctx.strokeStyle = "rgba(40, 22, 10, 0.18)";
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 3; i += 1) {
      const gy = y + Math.random() * plankHeight;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 32; x <= 1024; x += 32) {
        ctx.lineTo(x, gy + (Math.random() - 0.5) * 2);
      }
      ctx.stroke();
    }

    // Seam between this plank row and the next, plus a staggered end-seam.
    ctx.strokeStyle = "rgba(30, 16, 6, 0.4)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    const seamX = Math.random() * 1024;
    ctx.moveTo(seamX, y);
    ctx.lineTo(seamX, y + plankHeight);
    ctx.stroke();
  }

  // Soft vignette, matching the room's original falloff toward the inner ring.
  const r0 = (512 * RIN) / R;
  const r1 = 512;
  const vignette = ctx.createRadialGradient(512, 512, r0, 512, 512, r1);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(0.6, "rgba(0,0,0,0.05)");
  vignette.addColorStop(1, "rgba(20,10,4,0.3)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function measureAndTruncate(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ctx.measureText(`${text.slice(0, mid)}…`).width <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return `${text.slice(0, lo)}…`;
}

function drawLabel(ctx: CanvasRenderingContext2D, p: GalleryProduct) {
  ctx.clearRect(0, 0, 640, 260);
  ctx.fillStyle = "#3A3550";
  ctx.font = "500 58px Newsreader";
  ctx.fillText(measureAndTruncate(ctx, p.name, 590), 30, 82);
  ctx.font = "italic 400 54px Newsreader";
  ctx.fillText(measureAndTruncate(ctx, p.tagline, 590), 30, 150);
  ctx.globalAlpha = 0.7;
  ctx.font = '400 30px "DM Mono"';
  ctx.fillText((p.comingSoon ? `${p.category} · COMING SOON` : p.category).toUpperCase(), 30, 215);
  ctx.globalAlpha = 1;
}

export function makeLabelTexture(p: GalleryProduct): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 260;
  const ctx = c.getContext("2d")!;
  drawLabel(ctx, p);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function refreshLabelTexture(tex: THREE.CanvasTexture, p: GalleryProduct) {
  const ctx = (tex.image as HTMLCanvasElement).getContext("2d");
  if (!ctx) return;
  drawLabel(ctx, p);
  tex.needsUpdate = true;
}

function coverUVFit(imgAspect: number, planeAspect: number) {
  let rx = 1;
  let ry = 1;
  if (imgAspect > planeAspect) rx = planeAspect / imgAspect;
  else ry = imgAspect / planeAspect;
  return { repeat: [rx, ry] as [number, number], offset: [(1 - rx) / 2, (1 - ry) / 2] as [number, number] };
}

export function makeMediaMaterial(product: GalleryProduct, planeAspect: number): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({ color: product.color });
  if (product.image) {
    new THREE.TextureLoader().load(product.image, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      const imgAspect = tex.image.width / tex.image.height;
      const fit = coverUVFit(imgAspect, planeAspect);
      tex.repeat.set(fit.repeat[0], fit.repeat[1]);
      tex.offset.set(fit.offset[0], fit.offset[1]);
      material.map = tex;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    });
  }
  return material;
}

let haloTexCache: THREE.CanvasTexture | null = null;
export function haloTexture(): THREE.CanvasTexture {
  if (haloTexCache) return haloTexCache;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,.95)");
  g.addColorStop(0.35, "rgba(255,255,255,.95)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  haloTexCache = tex;
  return tex;
}

let shadowTexCache: THREE.CanvasTexture | null = null;
export function shadowTexture(): THREE.CanvasTexture {
  if (shadowTexCache) return shadowTexCache;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(120,90,50,.28)");
  g.addColorStop(0.25, "rgba(120,90,50,.28)");
  g.addColorStop(1, "rgba(120,90,50,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  shadowTexCache = tex;
  return tex;
}

export interface PrintGroupUserData {
  printIndex: number;
  wall: "outer" | "inner";
  printMesh: THREE.Mesh;
  angle: number;
}

export function buildPrintGroup(product: GalleryProduct, printIndex: number, wall: "outer" | "inner"): THREE.Group {
  const g = new THREE.Group();

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1 * PW, 1.75 * PH),
    new THREE.MeshBasicMaterial({ map: haloTexture(), transparent: true, depthWrite: false }),
  );
  halo.position.set(0, PY + 0.05, 0.005);
  g.add(halo);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  );
  shadow.position.set(0.05, PY - 0.06, 0.01);
  g.add(shadow);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06),
    new THREE.MeshBasicMaterial({ color: "#D3AA72" }),
  );
  frame.position.set(0, PY, 0.045);
  g.add(frame);

  const print = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), makeMediaMaterial(product, PW / PH));
  print.position.set(0, PY, 0.077);
  g.add(print);

  const labelTex = makeLabelTexture(product);
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640),
    new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, depthWrite: false }),
  );
  label.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02);
  g.add(label);

  const userData: PrintGroupUserData = { printIndex, wall, printMesh: print, angle: 0 };
  g.userData = userData;
  print.userData.group = g;
  print.userData.labelTexture = labelTex;
  return g;
}
