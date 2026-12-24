"use client";

import * as THREE from 'three';

export interface KidneyTextureSet {
  capsuleMap: THREE.CanvasTexture;
  capsuleBump: THREE.CanvasTexture;
  capsuleRoughness: THREE.CanvasTexture;
  cortexCutMap: THREE.CanvasTexture;
  cortexCutBump: THREE.CanvasTexture;
  pyramidMap: THREE.CanvasTexture;
  pyramidBump: THREE.CanvasTexture;
  pelvisMap: THREE.CanvasTexture;
  fatMap: THREE.CanvasTexture;
  adrenalMap: THREE.CanvasTexture;
  adrenalBump: THREE.CanvasTexture;
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  studioBgMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic pseudo-random generator for reproducible organic tissue
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeat = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeat !== 1) tex.repeat.set(repeat, repeat);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function drawBranchingCapillary(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  depth: number,
  color: string,
  rand: () => number,
) {
  if (depth <= 0 || length < 4) return;
  const steps = Math.max(3, Math.floor(length / 9));
  let cx = x;
  let cy = y;
  let curAngle = angle;

  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);

  for (let i = 0; i < steps; i++) {
    curAngle += (rand() - 0.5) * 0.45;
    cx += Math.cos(curAngle) * (length / steps);
    cy += Math.sin(curAngle) * (length / steps);
    ctx.lineTo(cx, cy);
    if (i === Math.floor(steps * 0.55) && depth > 1) {
      const side = rand() > 0.5 ? 1 : -1;
      drawBranchingCapillary(
        ctx,
        cx,
        cy,
        curAngle + side * (0.45 + rand() * 0.35),
        length * 0.62,
        width * 0.62,
        depth - 1,
        color,
        rand,
      );
    }
  }
  ctx.stroke();

  if (depth > 1 && rand() > 0.25) {
    drawBranchingCapillary(
      ctx,
      cx,
      cy,
      curAngle + (rand() - 0.5) * 0.65,
      length * 0.68,
      width * 0.6,
      depth - 1,
      color,
      rand,
    );
  }
}

export function createKidneyTextures(maxAnisotropy: number): KidneyTextureSet {
  const rand = mulberry32(202604);

  // 1. OUTER CAPSULE ALBEDO (1024x1024) — silky warm reddish-brown mahogany organ exterior
  const [capCanvas, capCtx] = makeCanvas(1024);
  const baseGrad = capCtx.createRadialGradient(390, 410, 60, 512, 512, 690);
  baseGrad.addColorStop(0, '#9e4741');
  baseGrad.addColorStop(0.46, '#84302e');
  baseGrad.addColorStop(0.84, '#682022');
  baseGrad.addColorStop(1, '#52171a');
  capCtx.fillStyle = baseGrad;
  capCtx.fillRect(0, 0, 1024, 1024);

  // Subtle soft organic tissue shading (smooth, never blotchy)
  for (let i = 0; i < 420; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const r = 28 + rand() * 98;
    const g = capCtx.createRadialGradient(x, y, 0, x, y, r);
    const kind = rand();
    if (kind < 0.48) {
      g.addColorStop(0, 'rgba(182, 86, 74, 0.09)');
    } else if (kind < 0.85) {
      g.addColorStop(0, 'rgba(56, 14, 18, 0.11)');
    } else {
      g.addColorStop(0, 'rgba(138, 62, 76, 0.07)');
    }
    g.addColorStop(1, 'rgba(0,0,0,0)');
    capCtx.fillStyle = g;
    capCtx.beginPath();
    capCtx.arc(x, y, r, 0, Math.PI * 2);
    capCtx.fill();
  }

  // Ultra-fine parenchymal micro-grain
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const r = 0.7 + rand() * 1.8;
    capCtx.fillStyle =
      rand() > 0.5 ? 'rgba(218, 134, 118, 0.06)' : 'rgba(42, 8, 12, 0.08)';
    capCtx.beginPath();
    capCtx.arc(x, y, r, 0, Math.PI * 2);
    capCtx.fill();
  }

  // Delicate hierarchical surface venules & arterioles
  for (let i = 0; i < 22; i++) {
    drawBranchingCapillary(
      capCtx,
      rand() * 1024,
      rand() * 1024,
      rand() * Math.PI * 2,
      68 + rand() * 110,
      1.3 + rand() * 1.1,
      3,
      `rgba(46, 12, 22, ${0.14 + rand() * 0.1})`,
      rand,
    );
  }
  for (let i = 0; i < 16; i++) {
    drawBranchingCapillary(
      capCtx,
      rand() * 1024,
      rand() * 1024,
      rand() * Math.PI * 2,
      46 + rand() * 76,
      0.85 + rand() * 0.7,
      2,
      `rgba(182, 46, 52, ${0.11 + rand() * 0.09})`,
      rand,
    );
  }

  // 2. Capsule Bump Map (512x512) — very gentle smooth dimples + fine vein relief
  const [capBumpCanvas, capBumpCtx] = makeCanvas(512);
  capBumpCtx.fillStyle = '#808080';
  capBumpCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 720; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 6 + rand() * 24;
    const bright = rand() > 0.5 ? 148 : 110;
    const g = capBumpCtx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${bright},${bright},${bright},0.16)`);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    capBumpCtx.fillStyle = g;
    capBumpCtx.beginPath();
    capBumpCtx.arc(x, y, r, 0, Math.PI * 2);
    capBumpCtx.fill();
  }
  for (let i = 0; i < 16; i++) {
    drawBranchingCapillary(
      capBumpCtx,
      rand() * 512,
      rand() * 512,
      rand() * Math.PI * 2,
      38 + rand() * 68,
      1.3,
      2,
      'rgba(168, 168, 168, 0.2)',
      rand,
    );
  }

  // 3. Capsule Roughness Map (512x512) — velvety moist tissue sheen
  const [capRoughCanvas, capRoughCtx] = makeCanvas(512);
  capRoughCtx.fillStyle = '#707070';
  capRoughCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 520; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 10 + rand() * 44;
    const v = 76 + Math.floor(rand() * 72);
    const g = capRoughCtx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
    g.addColorStop(1, 'rgba(112,112,112,0)');
    capRoughCtx.fillStyle = g;
    capRoughCtx.beginPath();
    capRoughCtx.arc(x, y, r, 0, Math.PI * 2);
    capRoughCtx.fill();
  }

  // 4. Cutaway Cortex Albedo (1024x1024) — smooth creamy-peach/soft-rose parenchyma with crisp deep subcapsular rim
  const [cutCanvas, cutCtx] = makeCanvas(1024);
  const cutGrad = cutCtx.createRadialGradient(580, 512, 85, 470, 512, 610);
  cutGrad.addColorStop(0, '#eed4cb'); // creamy-peach inner column
  cutGrad.addColorStop(0.42, '#e2b0a6');
  cutGrad.addColorStop(0.74, '#cc8078');
  cutGrad.addColorStop(0.9, '#a24e4a');
  cutGrad.addColorStop(1, '#722627');
  cutCtx.fillStyle = cutGrad;
  cutCtx.fillRect(0, 0, 1024, 1024);

  // Subtle soft radiating cortical lobule shading
  for (let i = 0; i < 420; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const r = 14 + rand() * 52;
    const g = cutCtx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(
      0,
      rand() > 0.45 ? 'rgba(248, 224, 214, 0.22)' : 'rgba(130, 44, 42, 0.18)',
    );
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cutCtx.fillStyle = g;
    cutCtx.beginPath();
    cutCtx.arc(x, y, r, 0, Math.PI * 2);
    cutCtx.fill();
  }

  // Delicate fine branching red arterioles & blue venules radiating through outer cortex
  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2;
    const sx = 490 + Math.cos(angle) * 285;
    const sy = 512 + Math.sin(angle) * 325;
    drawBranchingCapillary(
      cutCtx,
      sx,
      sy,
      angle + (rand() - 0.5) * 0.24,
      64 + rand() * 72,
      1.6,
      2,
      i % 2 === 0 ? 'rgba(190, 34, 48, 0.46)' : 'rgba(18, 84, 176, 0.4)',
      rand,
    );
  }

  // Glomerular delicate granulation
  for (let i = 0; i < 6000; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const r = 0.7 + rand() * 1.9;
    cutCtx.fillStyle =
      rand() > 0.46 ? 'rgba(246, 216, 206, 0.26)' : 'rgba(118, 38, 38, 0.18)';
    cutCtx.beginPath();
    cutCtx.arc(x, y, r, 0, Math.PI * 2);
    cutCtx.fill();
  }

  const [cutBumpCanvas, cutBumpCtx] = makeCanvas(512);
  cutBumpCtx.fillStyle = '#808080';
  cutBumpCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    const v = 86 + Math.floor(rand() * 88);
    cutBumpCtx.fillStyle = `rgba(${v},${v},${v},0.3)`;
    cutBumpCtx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  // 5. Medulla Pyramid Striated Texture (512x512) — crisp pale papilla into velvety crimson-rose striations
  const [pyrCanvas, pyrCtx] = makeCanvas(512);
  const pyrGrad = pyrCtx.createLinearGradient(0, 0, 0, 512);
  pyrGrad.addColorStop(0.0, '#f0dcd8'); // pearly ivory-pink papilla tip
  pyrGrad.addColorStop(0.16, '#dfb3b0');
  pyrGrad.addColorStop(0.38, '#c2525d');
  pyrGrad.addColorStop(0.7, '#9f2c3c');
  pyrGrad.addColorStop(1.0, '#781826'); // deep velvety crimson dome edge
  pyrCtx.fillStyle = pyrGrad;
  pyrCtx.fillRect(0, 0, 512, 512);

  // Crisp parallel medullary ray striations fanning along V from papilla to base
  for (let i = 0; i < 420; i++) {
    const x = (i / 420) * 512;
    pyrCtx.strokeStyle =
      i % 3 === 0
        ? 'rgba(255, 228, 224, 0.4)'
        : i % 3 === 1
          ? 'rgba(68, 10, 20, 0.42)'
          : 'rgba(178, 56, 68, 0.26)';
    pyrCtx.lineWidth = 1.05 + rand() * 0.78;
    pyrCtx.beginPath();
    pyrCtx.moveTo(x, 0);
    pyrCtx.lineTo(x + (rand() - 0.5) * 2.0, 512);
    pyrCtx.stroke();
  }

  const [pyrBumpCanvas, pyrBumpCtx] = makeCanvas(256);
  pyrBumpCtx.fillStyle = '#808080';
  pyrBumpCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    const x = (i / 180) * 256;
    pyrBumpCtx.strokeStyle = i % 2 === 0 ? '#dcdcdc' : '#363636';
    pyrBumpCtx.lineWidth = 1.2;
    pyrBumpCtx.beginPath();
    pyrBumpCtx.moveTo(x, 0);
    pyrBumpCtx.lineTo(x, 256);
    pyrBumpCtx.stroke();
  }

  // 6. Rich Warm Ivory-Champagne Renal Pelvis / Calyx / Ureter Mucosa Texture
  const [pelvCanvas, pelvCtx] = makeCanvas(512);
  const pelvGrad = pelvCtx.createLinearGradient(0, 0, 512, 512);
  pelvGrad.addColorStop(0, '#e8d5bc');
  pelvGrad.addColorStop(0.48, '#d4b390');
  pelvGrad.addColorStop(1, '#b8906b');
  pelvCtx.fillStyle = pelvGrad;
  pelvCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 340; i++) {
    const x = rand() * 512;
    pelvCtx.strokeStyle =
      rand() > 0.5 ? 'rgba(255, 246, 232, 0.24)' : 'rgba(116, 76, 48, 0.18)';
    pelvCtx.lineWidth = 0.9 + rand() * 1.4;
    pelvCtx.beginPath();
    pelvCtx.moveTo(x, 0);
    pelvCtx.lineTo(x + (rand() - 0.5) * 10, 512);
    pelvCtx.stroke();
  }

  // 7. Muted Golden-Olive Renal Sinus Adipose Fat Texture
  const [fatCanvas, fatCtx] = makeCanvas(512);
  fatCtx.fillStyle = '#bab55f';
  fatCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 10 + rand() * 30;
    const g = fatCtx.createRadialGradient(x - r * 0.2, y - r * 0.2, 2, x, y, r);
    g.addColorStop(0, 'rgba(232, 230, 148, 0.56)');
    g.addColorStop(0.65, 'rgba(176, 170, 82, 0.42)');
    g.addColorStop(1, 'rgba(116, 110, 44, 0.34)');
    fatCtx.fillStyle = g;
    fatCtx.beginPath();
    fatCtx.arc(x, y, r, 0, Math.PI * 2);
    fatCtx.fill();
  }

  // 8. Adrenal Gland Lobular Texture
  const [adrCanvas, adrCtx] = makeCanvas(256);
  adrCtx.fillStyle = '#d39c50';
  adrCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 6 + rand() * 20;
    const g = adrCtx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(246, 214, 146, 0.3)' : 'rgba(156, 102, 42, 0.26)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    adrCtx.fillStyle = g;
    adrCtx.beginPath();
    adrCtx.arc(x, y, r, 0, Math.PI * 2);
    adrCtx.fill();
  }
  const [adrBumpCanvas, adrBumpCtx] = makeCanvas(256);
  adrBumpCtx.fillStyle = '#808080';
  adrBumpCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {
    const v = 86 + Math.floor(rand() * 90);
    adrBumpCtx.fillStyle = `rgba(${v},${v},${v},0.3)`;
    adrBumpCtx.beginPath();
    adrBumpCtx.arc(rand() * 256, rand() * 256, 3 + rand() * 9, 0, Math.PI * 2);
    adrBumpCtx.fill();
  }

  // 9. Kidney Stone Crystal Texture (rough layered calcium oxalate)
  const [stoneCanvas, stoneCtx] = makeCanvas(256);
  stoneCtx.fillStyle = '#b9822c';
  stoneCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 520; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 2 + rand() * 10;
    stoneCtx.fillStyle = rand() > 0.45 ? '#e6be6c' : '#6e4714';
    stoneCtx.globalAlpha = 0.28 + rand() * 0.25;
    stoneCtx.beginPath();
    stoneCtx.arc(x, y, r, 0, Math.PI * 2);
    stoneCtx.fill();
  }
  stoneCtx.globalAlpha = 1;

  const [stoneBumpCanvas, stoneBumpCtx] = makeCanvas(256);
  stoneBumpCtx.fillStyle = '#808080';
  stoneBumpCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 580; i++) {
    const v = 35 + Math.floor(rand() * 195);
    stoneBumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    stoneBumpCtx.beginPath();
    stoneBumpCtx.arc(rand() * 256, rand() * 256, 1 + rand() * 6, 0, Math.PI * 2);
    stoneBumpCtx.fill();
  }

  // 10. GLOWING WHITISH-BLUE / PEARL-GREY STUDIO CYCLORAMA BACKGROUND
  const [bgCanvas, bgCtx] = makeCanvas(1024);
  const bgBase = bgCtx.createLinearGradient(0, 0, 0, 1024);
  bgBase.addColorStop(0, '#eef4fb');
  bgBase.addColorStop(0.48, '#e3edf8');
  bgBase.addColorStop(1, '#d1dde9');
  bgCtx.fillStyle = bgBase;
  bgCtx.fillRect(0, 0, 1024, 1024);

  // Soft luminous radial glow centered behind the kidney
  const bgGlow = bgCtx.createRadialGradient(512, 470, 40, 512, 470, 520);
  bgGlow.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  bgGlow.addColorStop(0.38, 'rgba(236, 246, 255, 0.72)');
  bgGlow.addColorStop(0.72, 'rgba(208, 224, 241, 0.25)');
  bgGlow.addColorStop(1, 'rgba(188, 206, 226, 0)');
  bgCtx.fillStyle = bgGlow;
  bgCtx.fillRect(0, 0, 1024, 1024);

  // Subtle soft vignette at far corners for studio depth
  const vig = bgCtx.createRadialGradient(512, 512, 340, 512, 512, 740);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(148, 169, 194, 0.22)');
  bgCtx.fillStyle = vig;
  bgCtx.fillRect(0, 0, 1024, 1024);

  // 11. Soft Studio Contact Shadow on bright pearl-white floor
  const [shCanvas, shCtx] = makeCanvas(512);
  const shGrad = shCtx.createRadialGradient(256, 256, 12, 256, 256, 235);
  shGrad.addColorStop(0, 'rgba(38, 56, 82, 0.26)');
  shGrad.addColorStop(0.45, 'rgba(64, 86, 114, 0.13)');
  shGrad.addColorStop(0.78, 'rgba(100, 122, 148, 0.04)');
  shGrad.addColorStop(1, 'rgba(140, 160, 184, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 512, 512);

  const capsuleMap = finalizeTexture(capCanvas, true, maxAnisotropy);
  const capsuleBump = finalizeTexture(capBumpCanvas, false, maxAnisotropy);
  const capsuleRoughness = finalizeTexture(capRoughCanvas, false, maxAnisotropy);
  const cortexCutMap = finalizeTexture(cutCanvas, true, maxAnisotropy);
  const cortexCutBump = finalizeTexture(cutBumpCanvas, false, maxAnisotropy);
  const pyramidMap = finalizeTexture(pyrCanvas, true, maxAnisotropy);
  const pyramidBump = finalizeTexture(pyrBumpCanvas, false, maxAnisotropy);
  const pelvisMap = finalizeTexture(pelvCanvas, true, maxAnisotropy);
  const fatMap = finalizeTexture(fatCanvas, true, maxAnisotropy);
  const adrenalMap = finalizeTexture(adrCanvas, true, maxAnisotropy);
  const adrenalBump = finalizeTexture(adrBumpCanvas, false, maxAnisotropy);
  const stoneMap = finalizeTexture(stoneCanvas, true, maxAnisotropy);
  const stoneBump = finalizeTexture(stoneBumpCanvas, false, maxAnisotropy);

  const studioBgMap = new THREE.CanvasTexture(bgCanvas);
  studioBgMap.colorSpace = THREE.SRGBColorSpace;
  studioBgMap.needsUpdate = true;

  const contactShadowMap = new THREE.CanvasTexture(shCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;
  contactShadowMap.needsUpdate = true;

  return {
    capsuleMap,
    capsuleBump,
    capsuleRoughness,
    cortexCutMap,
    cortexCutBump,
    pyramidMap,
    pyramidBump,
    pelvisMap,
    fatMap,
    adrenalMap,
    adrenalBump,
    stoneMap,
    stoneBump,
    studioBgMap,
    contactShadowMap,
    dispose: () => {
      capsuleMap.dispose();
      capsuleBump.dispose();
      capsuleRoughness.dispose();
      cortexCutMap.dispose();
      cortexCutBump.dispose();
      pyramidMap.dispose();
      pyramidBump.dispose();
      pelvisMap.dispose();
      fatMap.dispose();
      adrenalMap.dispose();
      adrenalBump.dispose();
      stoneMap.dispose();
      stoneBump.dispose();
      studioBgMap.dispose();
      contactShadowMap.dispose();
    },
  };
}
