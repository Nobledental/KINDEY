"use client";

import * as THREE from 'three';
import { KidneyTextureSet } from './textures';

/**
 * Computes the organic anatomical kidney bean contour radius/center for a given angle in XY plane.
 * Medial concave hilum faces +X; lateral convex border faces -X.
 */
function sampleKidneyContour(angle: number, scale = 1): { x: number; y: number } {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let x = cos * 1.04;
  let y = sin * 1.5;

  // Natural upper/lower fullness
  const upperLower = 1 + 0.06 * Math.cos(2 * angle - 0.25);
  x *= upperLower;

  if (cos > 0) {
    // Concave medial hilum indentation facing +X (smooth Gaussian curve)
    const hilumIndent = Math.exp(-Math.pow(sin / 0.46, 2)) * Math.pow(cos, 1.18);
    x -= hilumIndent * 0.51;
    y += sin * 0.055 * Math.pow(cos, 1.8);
  } else {
    // Gentle outer lateral curve
    x -= Math.pow(-cos, 1.38) * 0.135;
  }

  return { x: x * scale, y: y * scale };
}

function createKidneyShape(scale = 1): THREE.Shape {
  const pts: THREE.Vector2[] = [];
  const steps = 112;
  for (let i = 0; i < steps; i++) {
    const p = sampleKidneyContour((i / steps) * Math.PI * 2, scale);
    pts.push(new THREE.Vector2(p.x, p.y));
  }
  const shape = new THREE.Shape(pts);
  shape.closePath();
  return shape;
}

/**
 * Builds a silky-smooth, ZERO-PINCH organic half-kidney shell.
 * Parameterized with latitude/longitude around the Y (top/bottom) poles rather than Z
 * so the outward-facing belly (z > 0 or z < 0) has pure continuous smooth curvature
 * with zero diagonal starburst crease!
 */
function createKidneyHalfShell(
  isFront: boolean,
  scale = 1,
  halfDepth = 0.68,
): THREE.BufferGeometry {
  const uSegs = 56; // longitude from left edge -> front/back belly -> right edge (0 -> PI)
  const vSegs = 56; // latitude from bottom pole -> top pole (-PI/2 -> PI/2)
  const dir = isFront ? 1 : -1;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const vNorm = iv / vSegs;
    const lat = (vNorm - 0.5) * Math.PI; // -PI/2 .. PI/2
    const cosLat = Math.cos(lat);

    // Sample left (-X) and right (+X) kidney contour boundaries at this Y latitude
    const leftAngle = Math.PI - lat; // PI/2 -> 3*PI/2
    const rightAngle = lat; // -PI/2 -> PI/2
    const pLeft = sampleKidneyContour(leftAngle, scale);
    const pRight = sampleKidneyContour(rightAngle, scale);

    const midX = (pLeft.x + pRight.x) * 0.5;
    const halfW = Math.max(0.001, (pRight.x - pLeft.x) * 0.5);
    const y = (pLeft.y + pRight.y) * 0.5;

    for (let iu = 0; iu <= uSegs; iu++) {
      const uNorm = iu / uSegs;
      const lon = uNorm * Math.PI; // 0 (right/+X) -> PI/2 (front/back center) -> PI (left/-X)
      const cosLon = Math.cos(lon);
      const sinLon = Math.sin(lon);

      const x = midX + halfW * cosLon;
      // Slightly plumper toward lateral outer border (-X), tapered gently into medial hilum (+X)
      const hilumTaper = cosLon > 0 ? 1 - 0.15 * cosLon * Math.pow(cosLat, 1.35) : 1;
      // Subtle natural fetal-lobule organic surface fullness so shell feels fleshy and alive
      const lobule =
        1 +
        0.015 * Math.sin(lat * 4.0 + 0.35) * Math.cos(lon * 2.2) +
        0.009 * Math.cos(lat * 6.0 - lon * 2.8);
      const zProfile = Math.pow(Math.max(0, sinLon), 0.82) * Math.pow(Math.max(0, cosLat), 0.78);
      const z = dir * halfDepth * scale * zProfile * hilumTaper * lobule;

      positions.push(x, y, z);
      uvs.push(x / (2.4 * scale) + 0.5, y / (3.1 * scale) + 0.5);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      if (isFront) {
        indices.push(a, d, b, a, c, d);
      } else {
        indices.push(a, b, d, a, d, c);
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds the flat organic cross-section face capping the cut plane at z = 0.
 */
function createCutFaceGeometry(scale = 1): THREE.BufferGeometry {
  const shape = createKidneyShape(scale);
  const geom = new THREE.ShapeGeometry(shape, 80);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = pos.getX(i) / (2.4 * scale) + 0.5;
    uvs[i * 2 + 1] = pos.getY(i) / (3.1 * scale) + 0.5;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Aligns an object whose local normal faces +Z to point cleanly along a target tangent vector.
 */
function orientToTangent(obj: THREE.Object3D, tangent: THREE.Vector3): void {
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    tangent.clone().normalize(),
  );
  obj.quaternion.copy(q);
}

/**
 * Builds a silky-smooth curved blood vessel or calyx funnel tube with optional custom radius curve.
 */
function createOrganicVesselGeometry(
  curve: THREE.CatmullRomCurve3,
  radiusStart: number,
  radiusEnd: number,
  tubularSegments = 28,
  radialSegments = 16,
  radiusFn?: (t: number) => number,
): THREE.BufferGeometry {
  const geom = new THREE.TubeGeometry(curve, tubularSegments, 1, radialSegments, false);
  const pos = geom.attributes.position;
  const ringCount = tubularSegments + 1;
  const vertsPerRing = radialSegments + 1;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i < ringCount; i++) {
    const t = i / tubularSegments;
    const smoothT = t * t * (3 - 2 * t);
    const radius = radiusFn
      ? radiusFn(t)
      : THREE.MathUtils.lerp(radiusStart, radiusEnd, smoothT * 0.65 + t * 0.35);
    curve.getPointAt(t, center);
    for (let j = 0; j < vertsPerRing; j++) {
      const idx = i * vertsPerRing + j;
      v.fromBufferAttribute(pos, idx);
      v.sub(center).multiplyScalar(radius).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a smooth concave inner ureter lumen trough facing +Z along a twist-free XY-plane curve.
 * Gives the cutaway ureter realistic carved wall depth instead of a flat tube overlay.
 */
function createUreterGrooveRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  halfWidthFn: (t: number) => number,
  depthFn: (t: number) => number,
  zOffsetFn: (t: number) => number,
  tubularSegs = 48,
  crossSegs = 12,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const zAxis = new THREE.Vector3(0, 0, 1);
  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tan);
    side.crossVectors(tan, zAxis).normalize();

    const hw = halfWidthFn(t);
    const depth = depthFn(t);
    const zBase = zOffsetFn(t);

    for (let j = 0; j <= crossSegs; j++) {
      const s = j / crossSegs; // 0..1 across lumen
      const u = (s - 0.5) * 2; // -1..+1
      // Smooth concave U-channel dipping inward at u = 0 and rising softly toward the edges
      const zCurve = zBase - depth * Math.cos(u * Math.PI * 0.5);
      positions.push(p.x + side.x * u * hw, p.y + side.y * u * hw, p.z + zCurve);
      uvs.push(s, t);
    }
  }

  const stride = crossSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < crossSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a plump, rounded fan-shaped renal medulla pyramid shell (matching clinical reference).
 * Origin (0,0,0) sits at the papilla tip; body fans out along local -X to -length.
 * UVs map V=0 at the papilla tip -> V=1 at the rounded outer dome so striations fan naturally!
 */
function createPyramidFanGeometry(length = 0.52, halfWidth = 0.25, thickness = 0.09): THREE.BufferGeometry {
  const rSegs = 22; // smooth radial rings from papilla tip (0) to outer dome (1)
  const aSegs = 28; // smooth angular fan sweep across width (-halfAngle..+halfAngle)
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let ir = 0; ir <= rSegs; ir++) {
    const t = ir / rSegs; // 0 = papilla tip, 1 = outer rounded dome
    const edgeRound = Math.pow(Math.sin(t * Math.PI), 0.42);
    for (let ia = 0; ia <= aSegs; ia++) {
      const s = ia / aSegs; // 0..1 across fan angle
      const uCentered = (s - 0.5) * 2; // -1..+1
      // Fan expands organically from narrow rounded papilla into a broad dome
      const localW = THREE.MathUtils.lerp(0.052, halfWidth, Math.pow(t, 0.7));
      const y = uCentered * localW;
      // Gently convex outer dome curve along X
      const domeBulge = (1 - uCentered * uCentered) * 0.118 * Math.pow(t, 1.38);
      const x = -(t * length + domeBulge);
      // Plump rounded 3D pillow relief facing +Z
      const domeZ = Math.sqrt(Math.max(0.01, 1 - uCentered * uCentered * 0.88));
      const z = thickness * domeZ * (0.26 + 0.74 * edgeRound);

      positions.push(x, y, z);
      uvs.push(s, t);
    }
  }

  const stride = aSegs + 1;
  for (let ir = 0; ir < rSegs; ir++) {
    for (let ia = 0; ia < aSegs; ia++) {
      const a = ir * stride + ia;
      const b = a + 1;
      const c = (ir + 1) * stride + ia;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Adds a smooth centripetal-interpolated vascular tube segment with subtle organic joint blending.
 */
function addVascularSegment(
  parent: THREE.Group,
  points: THREE.Vector3[],
  rStart: number,
  rEnd: number,
  mat: THREE.Material,
  addEndJoint = true,
  tubularSegs = 22,
  radialSegs = 12,
  radiusFn?: (t: number) => number,
): THREE.CatmullRomCurve3 {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
  parent.add(
    new THREE.Mesh(
      createOrganicVesselGeometry(curve, rStart, rEnd, tubularSegs, radialSegs, radiusFn),
      mat,
    ),
  );
  if (addEndJoint) {
    const endPt = points[points.length - 1];
    const jointR = radiusFn ? radiusFn(1) : rEnd;
    const joint = new THREE.Mesh(new THREE.SphereGeometry(jointR * 0.99, 14, 12), mat);
    joint.position.copy(endPt);
    parent.add(joint);
  }
  return curve;
}

/**
 * Builds an irregular faceted calcium-oxalate stone mesh.
 */
export function createStoneGeometry(radius = 0.18, detail = 2, seed = 11): THREE.BufferGeometry {
  const geom = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geom.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n =
      Math.sin(v.x * 16 + seed) *
      Math.cos(v.y * 14 + seed * 0.7) *
      Math.sin(v.z * 18 - seed * 0.3);
    const ridge = Math.abs(Math.sin((v.x + v.y - v.z) * 10 + seed)) * 0.14;
    const scale = 1 + n * 0.22 + ridge;
    v.multiplyScalar(scale);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geom.computeVertexNormals();
  return geom;
}

export interface FlowCurveSet {
  arteryCurves: THREE.CatmullRomCurve3[];
  veinCurves: THREE.CatmullRomCurve3[];
  urineCurves: THREE.CatmullRomCurve3[];
}

export interface KidneyRig {
  root: THREE.Group;
  outerShellGroup: THREE.Group;
  frontShellMesh: THREE.Mesh;
  backShellMesh: THREE.Mesh;
  adrenalMesh: THREE.Mesh;
  filteringGroup: THREE.Group;
  cortexFaceMesh: THREE.Mesh;
  pyramidsGroup: THREE.Group;
  funnelGroup: THREE.Group;
  pelvisMesh: THREE.Mesh;
  ureterMesh: THREE.Mesh;
  vesselsGroup: THREE.Group;
  arteryFlow: THREE.InstancedMesh;
  veinFlow: THREE.InstancedMesh;
  urineFlow: THREE.InstancedMesh;
  curves: FlowCurveSet;
  stoneRig?: StoneRig;
  ckdRig?: CkdRig;
  infectionRig?: InfectionRig;
  pkdRig?: PkdRig;
  glomeruloRig?: GlomeruloRig;
  rccRig?: RccRig;
  upjRig?: UpjRig;
  labRig?: LabRig;
  procedureRig?: ProcedureRig;
  materials: {
    capsuleFront: THREE.MeshPhysicalMaterial;
    capsuleBack: THREE.MeshPhysicalMaterial;
    cortexCut: THREE.MeshStandardMaterial;
    cortexRim: THREE.MeshStandardMaterial;
    pyramid: THREE.MeshStandardMaterial;
    pyramidBed: THREE.MeshStandardMaterial;
    pelvis: THREE.MeshPhysicalMaterial;
    ureterGroove: THREE.MeshStandardMaterial;
    aperture: THREE.MeshStandardMaterial;
    artery: THREE.MeshPhysicalMaterial;
    vein: THREE.MeshPhysicalMaterial;
    arteryLumen: THREE.MeshBasicMaterial;
    veinLumen: THREE.MeshBasicMaterial;
    arteryDrop: THREE.MeshBasicMaterial;
    veinDrop: THREE.MeshBasicMaterial;
    adrenal: THREE.MeshStandardMaterial;
    sinus: THREE.MeshStandardMaterial;
  };
  ensureModuleRig: (
    moduleId: 'stones' | 'ckd' | 'infection' | 'pkd' | 'glomerulo' | 'aki' | 'rcc' | 'upj',
    isSoftwareGl: boolean,
  ) => void;
  ensureLabRig: () => void;
  ensureProcedureRig: () => void;
  dispose: () => void;
}

export interface StoneRig {
  group: THREE.Group;
  crystalMesh: THREE.Mesh;
  mainStoneMesh: THREE.Mesh;
  blockedStoneMesh: THREE.Mesh;
  swollenRingMesh: THREE.Mesh;
  scopeGroup: THREE.Group;
  laserBeam: THREE.Mesh;
  dustParticles: THREE.InstancedMesh;
  dustOffsets: { angle: number; speed: number; radius: number; y: number }[];
  stoneMat: THREE.MeshStandardMaterial;
  laserMat: THREE.MeshBasicMaterial;
}

export interface CkdRig {
  group: THREE.Group;
  dialyzerCanister: THREE.Group;
  flowParticles: THREE.InstancedMesh;
  arteryLine: THREE.CatmullRomCurve3;
  veinLine: THREE.CatmullRomCurve3;
}

export interface InfectionRig {
  group: THREE.Group;
  patches: THREE.Mesh[];
  patchMat: THREE.MeshStandardMaterial;
  ureterGlowMat: THREE.MeshStandardMaterial;
  ureterGlowMesh: THREE.Mesh;
  pelvisGlowMesh: THREE.Mesh;
}

export interface PkdRig {
  group: THREE.Group;
  cysts: THREE.Mesh[];
  cystMat: THREE.MeshPhysicalMaterial;
  innerCystMat: THREE.MeshStandardMaterial;
  baseScales: number[];
}

export interface GlomeruloRig {
  group: THREE.Group;
  arches: THREE.Mesh[];
  glowMat: THREE.MeshStandardMaterial;
  haloMat: THREE.MeshBasicMaterial;
}

export interface RccRig {
  group: THREE.Group;
  tumorGroup: THREE.Group;
  vesselGroup: THREE.Group;
  tumorMat: THREE.MeshPhysicalMaterial;
  vesselMat: THREE.MeshPhysicalMaterial;
}

export interface UpjRig {
  group: THREE.Group;
  pinchCollar: THREE.Mesh;
  swollenPelvis: THREE.Mesh;
  swollenCalyces: THREE.Mesh[];
  fluidMat: THREE.MeshPhysicalMaterial;
  collarMat: THREE.MeshStandardMaterial;
}

export interface LabRig {
  group: THREE.Group;
  microStressGroup: THREE.Group;
  microStressMat: THREE.MeshBasicMaterial;
  microHaloMat: THREE.MeshBasicMaterial;
  pressureRings: THREE.Mesh[];
  pressureRingMat: THREE.MeshBasicMaterial;
  proteinParticles: THREE.InstancedMesh;
  proteinSeeds: { start: THREE.Vector3; speed: number; phase: number; driftX: number }[];
  usSweepGroup: THREE.Group;
  usSweepMat: THREE.MeshBasicMaterial;
  ctGroup: THREE.Group;
  ctRingMat: THREE.MeshBasicMaterial;
  mriGlowMesh: THREE.Mesh;
  mriMat: THREE.MeshBasicMaterial;
  cultureGlowMesh: THREE.Mesh;
  cultureMat: THREE.MeshBasicMaterial;
}

export interface ProcedureRig {
  group: THREE.Group;
  rirsGroup: THREE.Group;
  rirsScope: THREE.Mesh;
  rirsStone: THREE.Mesh;
  rirsLaser: THREE.Mesh;
  rirsLaserMat: THREE.MeshBasicMaterial;
  rirsDust: THREE.InstancedMesh;
  rirsDustSeeds: { angle: number; speed: number; radius: number; y: number }[];
  stentGroup: THREE.Group;
  stentTube: THREE.Group;
  stentMat: THREE.MeshPhysicalMaterial;
  stentStone: THREE.Mesh;
  stentLaser: THREE.Mesh;
  stentLaserMat: THREE.MeshBasicMaterial;
  eswlGroup: THREE.Group;
  eswlRings: THREE.Mesh[];
  eswlRingMat: THREE.MeshBasicMaterial;
  eswlStone: THREE.Mesh;
  eswlFragments: THREE.Mesh[];
  eswlFragDirs: THREE.Vector3[];
  pcnlGroup: THREE.Group;
  pcnlStone: THREE.Group;
  pcnlParticles: THREE.InstancedMesh;
  pcnlTrackStart: THREE.Vector3;
  pcnlTrackEnd: THREE.Vector3;
  openStoneGroup: THREE.Group;
  openStoneFrameMat: THREE.LineDashedMaterial;
  openStoneGlowMat: THREE.MeshBasicMaterial;
  openStoneMesh: THREE.Mesh;
  partialGroup: THREE.Group;
  partialMarginLines: THREE.LineLoop[];
  partialHealthyShell: THREE.Mesh;
  partialHealthyMat: THREE.MeshBasicMaterial;
  radicalGroup: THREE.Group;
  radicalShellMat: THREE.MeshBasicMaterial;
  radicalBoundaryMat: THREE.LineDashedMaterial;
  simpleGroup: THREE.Group;
  simpleShellMat: THREE.MeshBasicMaterial;
  nephroUreterGroup: THREE.Group;
  nuGlowMat: THREE.MeshBasicMaterial;
  nuCuffRing: THREE.Mesh;
  nuCuffMat: THREE.MeshBasicMaterial;
  donorGroup: THREE.Group;
  donorShellMat: THREE.MeshBasicMaterial;
  donorGraftMat: THREE.MeshBasicMaterial;
  ablationGroup: THREE.Group;
  ablationZoneMesh: THREE.Mesh;
  ablationHaloMesh: THREE.Mesh;
  ablationZoneMat: THREE.MeshPhysicalMaterial;
  ablationHaloMat: THREE.MeshBasicMaterial;
  cystProcedureGroup: THREE.Group;
  cystBody: THREE.Mesh;
  cystCap: THREE.Mesh;
  cystCapMat: THREE.MeshPhysicalMaterial;
  cystNeedle: THREE.Mesh;
  cystMat: THREE.MeshPhysicalMaterial;
  pyeloplastyGroup: THREE.Group;
  pyeloPinchRing: THREE.LineLoop;
  pyeloSleeve: THREE.Mesh;
  pyeloSleeveMat: THREE.MeshPhysicalMaterial;
  pyeloFlow: THREE.InstancedMesh;
}

export function buildKidneyRig(textures: KidneyTextureSet, isSoftwareGl: boolean): KidneyRig {
  const root = new THREE.Group();
  root.position.set(0, 0.12, 0);

  // Calibrated moist clinical PBR materials with varied organic roughness
  const capsuleFront = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.capsuleMap,
    bumpMap: textures.capsuleBump,
    bumpScale: 0.036,
    roughnessMap: textures.capsuleRoughness,
    roughness: 0.92, // modulated by roughnessMap (~0.24–0.62)
    metalness: 0.01,
    clearcoat: 0.32,
    clearcoatRoughness: 0.44,
    sheen: 0.22,
    sheenColor: new THREE.Color(0xb85e5b),
    transparent: true,
    opacity: 1,
  });

  const capsuleBack = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.capsuleMap,
    bumpMap: textures.capsuleBump,
    bumpScale: 0.036,
    roughnessMap: textures.capsuleRoughness,
    roughness: 0.92,
    metalness: 0.01,
    clearcoat: 0.28,
    clearcoatRoughness: 0.46,
    transparent: true,
    opacity: 1,
  });

  const cortexCut = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.cortexCutMap,
    bumpMap: textures.cortexCutBump,
    bumpScale: 0.032,
    roughness: 0.72,
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });

  const pyramidMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.pyramidMap,
    bumpMap: textures.pyramidBump,
    bumpScale: 0.034,
    roughness: 0.62,
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });

  const sinusMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.fatMap,
    roughness: 0.76,
    metalness: 0,
    transparent: true,
    opacity: 0.98,
  });

  const pelvisMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.pelvisMap,
    roughness: 0.46,
    metalness: 0.0,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
    transparent: true,
    opacity: 1,
  });

  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xc62232, // rich oxygenated arterial crimson
    roughness: 0.3,
    metalness: 0.02,
    clearcoat: 0.44,
    clearcoatRoughness: 0.32,
    sheen: 0.08,
    sheenColor: new THREE.Color(0xff9aa4),
    transparent: true,
    opacity: 1,
  });

  const veinMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e59bc, // deep natural deoxygenated cerulean-cobalt vein
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.48,
    clearcoatRoughness: 0.28,
    sheen: 0.07,
    sheenColor: new THREE.Color(0x74beff),
    transparent: true,
    opacity: 1,
  });

  const arteryLumenMat = new THREE.MeshBasicMaterial({
    color: 0x3b080e,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  const veinLumenMat = new THREE.MeshBasicMaterial({
    color: 0x091f3e,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  const adrenalMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.adrenalMap,
    bumpMap: textures.adrenalBump,
    bumpScale: 0.035,
    roughness: 0.74,
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });

  // 1. OUTER SHELL GROUP (Smooth Zero-Pinch Back Half + Front Peel Half + Adrenal Cap)
  const outerShellGroup = new THREE.Group();
  const backShellMesh = new THREE.Mesh(createKidneyHalfShell(false, 1.0, 0.68), capsuleBack);
  backShellMesh.castShadow = !isSoftwareGl;
  backShellMesh.receiveShadow = !isSoftwareGl;
  outerShellGroup.add(backShellMesh);

  const frontShellMesh = new THREE.Mesh(createKidneyHalfShell(true, 1.003, 0.69), capsuleFront);
  frontShellMesh.castShadow = !isSoftwareGl;
  frontShellMesh.receiveShadow = !isSoftwareGl;
  frontShellMesh.renderOrder = 3;
  outerShellGroup.add(frontShellMesh);

  // Sculpted smooth adrenal gland cap tucked snugly onto the superior pole
  const adrenalShape = new THREE.Shape();
  adrenalShape.moveTo(-0.4, 0.02);
  adrenalShape.quadraticCurveTo(-0.08, 0.34, 0.32, 0.14);
  adrenalShape.quadraticCurveTo(0.38, -0.02, 0.1, -0.05);
  adrenalShape.quadraticCurveTo(-0.18, 0.02, -0.4, 0.02);
  const adrenalGeom = new THREE.ExtrudeGeometry(adrenalShape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.07,
    bevelSegments: 5,
  });
  adrenalGeom.center();
  const adrenalMesh = new THREE.Mesh(adrenalGeom, adrenalMat);
  adrenalMesh.position.set(-0.06, 1.54, -0.04);
  adrenalMesh.rotation.z = -0.1;
  adrenalMesh.castShadow = !isSoftwareGl;
  outerShellGroup.add(adrenalMesh);

  root.add(outerShellGroup);

  // 2. FILTERING TISSUE GROUP (Cutaway Cortex + 7 Fan-Shaped Striated Pyramids + Olive Sinus Fat Pads)
  const filteringGroup = new THREE.Group();

  // Outer slight raised fibrous cutaway cortex bevel rim for crisp 3D sliced depth (behind cortexFaceMesh to prevent z-fighting)
  const cortexBevelShape = createKidneyShape(0.986);
  const cortexRimGeom = new THREE.ExtrudeGeometry(cortexBevelShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.013,
    bevelSegments: 5,
    curveSegments: 80,
  });
  cortexRimGeom.translate(0, 0, -0.024); // front face sits at z = +0.014
  const cortexRimMat = new THREE.MeshStandardMaterial({
    color: 0x762928, // crisp dark fibrous cutaway capsule edge
    roughness: 0.62,
    metalness: 0,
    transparent: true,
    opacity: 1,
  });
  filteringGroup.add(new THREE.Mesh(cortexRimGeom, cortexRimMat));

  // Main pale peach-rose coronal cut parenchyma face cleanly separated in front (0.014 gap)
  const cortexFaceMesh = new THREE.Mesh(createCutFaceGeometry(0.946), cortexCut);
  cortexFaceMesh.position.z = 0.028;
  cortexFaceMesh.receiveShadow = !isSoftwareGl;
  filteringGroup.add(cortexFaceMesh);

  // 7 Wide Fan-Shaped Striated Medulla Pyramids (papilla pointing inward to renal pelvis!)
  const pyramidsGroup = new THREE.Group();
  interface PyramidSpec {
    px: number;
    py: number;
    rot: number;
    len: number;
    halfW: number;
  }
  const pyramidSpecs: PyramidSpec[] = [
    { px: 0.04, py: 0.69, rot: -1.42, len: 0.44, halfW: 0.21 }, // Upper medial
    { px: -0.17, py: 0.56, rot: -0.94, len: 0.47, halfW: 0.23 }, // Upper lateral
    { px: -0.31, py: 0.24, rot: -0.42, len: 0.49, halfW: 0.235 }, // Upper-mid
    { px: -0.33, py: -0.08, rot: 0.04, len: 0.49, halfW: 0.235 }, // Mid lateral
    { px: -0.29, py: -0.41, rot: 0.5, len: 0.48, halfW: 0.23 }, // Lower-mid
    { px: -0.15, py: -0.7, rot: 0.96, len: 0.46, halfW: 0.22 }, // Lower lateral
    { px: 0.06, py: -0.76, rot: 1.44, len: 0.42, halfW: 0.2 }, // Lower medial
  ];

  // Recessed warm dusty-rose halo behind each pyramid so lobes feel organically embedded
  const pyramidBedMat = new THREE.MeshStandardMaterial({
    color: 0xa8555b,
    roughness: 0.72,
    metalness: 0,
    transparent: true,
    opacity: 0.92,
  });

  // Compute helper transforming pyramid-local coords to world (XY in root space)
  const pyrPoint = (spec: PyramidSpec, lx: number, ly: number, z: number): THREE.Vector3 => {
    const c = Math.cos(spec.rot);
    const s = Math.sin(spec.rot);
    return new THREE.Vector3(
      spec.px + lx * c - ly * s,
      spec.py + lx * s + ly * c,
      z,
    );
  };

  pyramidSpecs.forEach((spec) => {
    const bedGeom = createPyramidFanGeometry(spec.len + 0.048, spec.halfW + 0.036, 0.052);
    const bedMesh = new THREE.Mesh(bedGeom, pyramidBedMat);
    bedMesh.position.set(spec.px, spec.py, 0.03);
    bedMesh.rotation.z = spec.rot;
    pyramidsGroup.add(bedMesh);

    const pGeom = createPyramidFanGeometry(spec.len, spec.halfW, 0.092);
    const pMesh = new THREE.Mesh(pGeom, pyramidMat);
    pMesh.position.set(spec.px, spec.py, 0.045);
    pMesh.rotation.z = spec.rot;
    pyramidsGroup.add(pMesh);
  });
  filteringGroup.add(pyramidsGroup);

  // Smooth sculpted golden-olive adipose sinus fat lobule clusters tucked between calyx necks
  const fatClusterSpecs: Array<[number, number, number, number]> = [
    [-0.08, 0.56, 0.068, 1.18],
    [-0.14, 0.44, 0.054, 0.92],
    [-0.24, 0.14, 0.064, 1.12],
    [-0.24, -0.22, 0.07, 1.2],
    [-0.18, -0.5, 0.062, 1.06],
    [-0.06, -0.62, 0.056, 0.96],
    [0.14, 0.46, 0.058, 0.96],
    [0.16, -0.46, 0.06, 0.94],
  ];
  fatClusterSpecs.forEach(([fx, fy, fr, stretch], idx) => {
    const lobGeom = new THREE.SphereGeometry(fr, 18, 14);
    const pos = lobGeom.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const lump =
        1 +
        0.12 * Math.sin(v.x * 38 + idx * 1.7) * Math.cos(v.y * 34 - idx * 0.8) +
        0.06 * Math.cos(v.z * 32 + idx);
      v.multiplyScalar(lump);
      pos.setXYZ(i, v.x * stretch, v.y * 0.82, v.z * 0.62);
    }
    lobGeom.computeVertexNormals();
    const lob = new THREE.Mesh(lobGeom, sinusMat);
    lob.position.set(fx, fy, 0.062 + (idx % 2) * 0.008);
    lob.rotation.z = idx * 0.9;
    filteringGroup.add(lob);
  });
  root.add(filteringGroup);

  // 3. URINE FUNNEL GROUP (Smooth Renal Pelvis + S-Curved Flared Calyces + Hollow Cutaway Ureter Channel)
  const funnelGroup = new THREE.Group();

  // Silky closed spline renal pelvis basin shape flowing gracefully toward the UPJ (+X, -Y)
  const pelvisControlPts = [
    new THREE.Vector2(0.45, -0.02),
    new THREE.Vector2(0.39, 0.14),
    new THREE.Vector2(0.24, 0.31),
    new THREE.Vector2(0.08, 0.44),
    new THREE.Vector2(-0.06, 0.41),
    new THREE.Vector2(-0.14, 0.25),
    new THREE.Vector2(-0.19, 0.06),
    new THREE.Vector2(-0.18, -0.15),
    new THREE.Vector2(-0.12, -0.34),
    new THREE.Vector2(0.02, -0.45),
    new THREE.Vector2(0.18, -0.4),
    new THREE.Vector2(0.32, -0.31),
    new THREE.Vector2(0.42, -0.18),
  ];
  const pelvisClosedPts = [...pelvisControlPts, pelvisControlPts[0]];
  const pelvisSpline = new THREE.SplineCurve(pelvisClosedPts);
  const pelvisShape = new THREE.Shape(pelvisSpline.getPoints(96));
  pelvisShape.closePath();

  const pelvisExtrude = new THREE.ExtrudeGeometry(pelvisShape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 6,
    curveSegments: 48,
  });
  const pelvisMesh = new THREE.Mesh(pelvisExtrude, pelvisMat);
  pelvisMesh.position.set(0.08, -0.02, 0.036);
  funnelGroup.add(pelvisMesh);

  // Soft recessed dark-warm calyx apertures sculpted inside the pelvis basin
  const apertureMat = new THREE.MeshStandardMaterial({
    color: 0x5c3e30,
    roughness: 0.92,
    metalness: 0,
    transparent: true,
    opacity: 0.92,
  });
  const aperturePositions: Array<[number, number, number, number]> = [
    [0.06, 0.19, 0.033, 0.72],
    [0.02, -0.01, 0.039, 0.78],
    [0.08, -0.2, 0.032, 0.68],
  ];
  aperturePositions.forEach(([ax, ay, ar, sy]) => {
    // Subtle raised bevel rim encircling each aperture
    const rim = new THREE.Mesh(new THREE.TorusGeometry(ar * 1.06, 0.01, 10, 24), pelvisMat);
    rim.position.set(ax, ay, 0.098);
    rim.scale.set(1.12, sy, 0.7);
    funnelGroup.add(rim);

    const hole = new THREE.Mesh(new THREE.CircleGeometry(ar, 24), apertureMat);
    hole.position.set(ax, ay, 0.099);
    hole.scale.set(1.1, sy, 1);
    funnelGroup.add(hole);
  });

  // Smooth S-curved flared minor calyx funnels + rounded C-collars cradling all 7 papilla tips
  pyramidSpecs.forEach((spec, idx) => {
    const tip = pyrPoint(spec, 0.04, 0, 0.064);
    const pelvisJoin = new THREE.Vector3(
      THREE.MathUtils.lerp(tip.x, 0.15, 0.6),
      THREE.MathUtils.lerp(tip.y, -0.03, 0.6),
      0.062,
    );
    // Gentle organic S-bend midpoint perpendicular to the calyx axis
    const dir = new THREE.Vector3().subVectors(pelvisJoin, tip);
    const perp = new THREE.Vector3(-dir.y, dir.x, 0).normalize();
    const sway = (idx % 2 === 0 ? 1 : -1) * 0.024;
    const midPt = new THREE.Vector3()
      .addVectors(tip, pelvisJoin)
      .multiplyScalar(0.5)
      .addScaledVector(perp, sway);
    midPt.z = 0.064;

    const stemCurve = new THREE.CatmullRomCurve3([tip, midPt, pelvisJoin], false, 'centripetal', 0.5);
    funnelGroup.add(
      new THREE.Mesh(
        createOrganicVesselGeometry(
          stemCurve,
          0.096,
          0.088,
          18,
          16,
          (t) => {
            // Flare gently wide around papilla cup (t=0), narrow at neck (t=0.48), flare smoothly into pelvis (t=1)
            const cupFlare = Math.pow(1 - t, 2.2) * 0.036;
            const pelvisFlare = Math.pow(t, 2.0) * 0.028;
            return 0.058 + cupFlare + pelvisFlare;
          },
        ),
        pelvisMat,
      ),
    );

    // Smooth cupped calyx collar wrapping naturally around the pearly papilla tip
    const cup = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.023, 14, 28, Math.PI * 1.18), pelvisMat);
    cup.position.set(tip.x, tip.y, 0.066);
    cup.rotation.z = spec.rot + Math.PI * 0.41;
    funnelGroup.add(cup);
  });

  // Smooth S-curved cutaway ureter descending from a flared ureteropelvic junction (UPJ)
  const ureterCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.31, -0.22, 0.068),
      new THREE.Vector3(0.42, -0.46, 0.062),
      new THREE.Vector3(0.52, -0.78, 0.056),
      new THREE.Vector3(0.61, -1.16, 0.048),
      new THREE.Vector3(0.58, -1.62, 0.042),
      new THREE.Vector3(0.51, -2.08, 0.038),
    ],
    false,
    'centripetal',
    0.5,
  );

  // Tapered main ureter outer wall: plump rounded -Z back, flat +Z cutaway plane underneath the concave groove
  const ureterRadiusFn = (t: number) => {
    const upjFlare = Math.pow(Math.max(0, 1 - t * 3.8), 2.0) * 0.052;
    return THREE.MathUtils.lerp(0.098, 0.08, t) + upjFlare;
  };
  const ureterBackGeom = createOrganicVesselGeometry(
    ureterCurve,
    0.11,
    0.08,
    52,
    24,
    ureterRadiusFn,
  );
  const uPos = ureterBackGeom.attributes.position;
  const uSample = new THREE.Vector3();
  for (let i = 0; i <= 52; i++) {
    const t = i / 52;
    ureterCurve.getPointAt(t, uSample);
    const maxZ = uSample.z + ureterRadiusFn(t) * 0.14;
    for (let j = 0; j <= 24; j++) {
      const idx = i * 25 + j;
      if (uPos.getZ(idx) > maxZ) {
        uPos.setZ(idx, maxZ);
      }
    }
  }
  ureterBackGeom.computeVertexNormals();
  const ureterMesh = new THREE.Mesh(ureterBackGeom, pelvisMat);
  funnelGroup.add(ureterMesh);

  // Shaded concave inner ureter lumen groove sitting flush above the flat cutaway face (zero gap, zero z-fighting)
  const ureterGrooveMat = new THREE.MeshStandardMaterial({
    color: 0xa07b5c,
    roughness: 0.78,
    metalness: 0,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.94,
  });
  const grooveGeom = createUreterGrooveRibbonGeometry(
    ureterCurve,
    (t) => THREE.MathUtils.lerp(0.072, 0.052, t) + Math.pow(Math.max(0, 1 - t * 3.4), 2.0) * 0.026,
    (t) => THREE.MathUtils.lerp(0.02, 0.015, t),
    (t) => ureterRadiusFn(t) * 0.14 + THREE.MathUtils.lerp(0.026, 0.02, t),
    52,
    14,
  );
  funnelGroup.add(new THREE.Mesh(grooveGeom, ureterGrooveMat));

  // Twin smooth raised ivory cutaway rim rails framing the hollow inner groove seamlessly
  const zAxis = new THREE.Vector3(0, 0, 1);
  [-1, 1].forEach((sideSign) => {
    const lipPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const p = ureterCurve.getPointAt(t);
      const tan = ureterCurve.getTangentAt(t);
      const side = new THREE.Vector3().crossVectors(tan, zAxis).normalize();
      const hw = THREE.MathUtils.lerp(0.076, 0.056, t) + Math.pow(Math.max(0, 1 - t * 3.4), 2.0) * 0.028;
      const zLip = ureterRadiusFn(t) * 0.14 + THREE.MathUtils.lerp(0.018, 0.014, t);
      lipPts.push(new THREE.Vector3(p.x + side.x * sideSign * hw, p.y + side.y * sideSign * hw, p.z + zLip));
    }
    const lipCurve = new THREE.CatmullRomCurve3(lipPts, false, 'centripetal', 0.5);
    funnelGroup.add(
      new THREE.Mesh(
        createOrganicVesselGeometry(lipCurve, 0.028, 0.021, 48, 14),
        pelvisMat,
      ),
    );
  });

  // Tangent-aligned smooth rounded distal cuff closing the cut end of the ureter cleanly
  const uEndPos = ureterCurve.getPointAt(1);
  const uEndTan = ureterCurve.getTangentAt(1);
  const uEndCap = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.022, 14, 24), pelvisMat);
  uEndCap.position.set(uEndPos.x, uEndPos.y, uEndPos.z);
  orientToTangent(uEndCap, uEndTan);
  funnelGroup.add(uEndCap);
  root.add(funnelGroup);

  // 4. BRANCHING BLOOD VESSELS GROUP (Silky Multi-Level Renal Artery & Vein Vascular Tree)
  const vesselsGroup = new THREE.Group();
  const arteryBranches: THREE.CatmullRomCurve3[] = [];
  const veinBranches: THREE.CatmullRomCurve3[] = [];

  // ----- A. RENAL ARTERY (Rich oxygenated crimson, smooth S-curve entering hilum slightly behind vein) -----
  const mainArtery = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(1.52, -0.1, -0.025),
      new THREE.Vector3(1.12, -0.1, 0.022),
      new THREE.Vector3(0.74, -0.01, 0.082),
      new THREE.Vector3(0.42, 0.06, 0.114),
    ],
    0.116,
    0.078,
    arteryMat,
    true,
    32,
    18,
  );

  // Exact tangent-aligned artery rounded cuff + hollow dark interior lumen
  const aStartPos = mainArtery.getPointAt(0);
  const aStartTan = mainArtery.getTangentAt(0);
  const arteryCap = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.019, 14, 28), arteryMat);
  arteryCap.position.copy(aStartPos);
  orientToTangent(arteryCap, aStartTan);
  vesselsGroup.add(arteryCap);

  const arteryLumen = new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), arteryLumenMat);
  arteryLumen.position.copy(aStartPos).addScaledVector(aStartTan, -0.008);
  orientToTangent(arteryLumen, aStartTan);
  vesselsGroup.add(arteryLumen);

  // Staggered organic artery bifurcations (no pinwheel dot!)
  const aUpperStem = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.42, 0.06, 0.114),
      new THREE.Vector3(0.28, 0.2, 0.116),
      new THREE.Vector3(0.16, 0.34, 0.115),
    ],
    0.062,
    0.048,
    arteryMat,
    true,
    18,
    14,
  );
  const aSup = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.16, 0.34, 0.115),
      new THREE.Vector3(0.08, 0.48, 0.113),
      new THREE.Vector3(0.02, 0.58, 0.11),
    ],
    0.044,
    0.032,
    arteryMat,
    true,
    16,
    12,
  );
  const aMid = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.28, 0.2, 0.116),
      new THREE.Vector3(0.06, 0.11, 0.118),
      new THREE.Vector3(-0.22, 0.06, 0.112),
    ],
    0.048,
    0.031,
    arteryMat,
    true,
    20,
    12,
  );
  const aInf = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.42, 0.06, 0.114),
      new THREE.Vector3(0.26, -0.18, 0.115),
      new THREE.Vector3(0.14, -0.4, 0.113),
      new THREE.Vector3(0.04, -0.56, 0.11),
    ],
    0.058,
    0.034,
    arteryMat,
    true,
    24,
    14,
  );
  arteryBranches.push(aUpperStem, aSup, aMid, aInf);

  // ----- B. RENAL VEIN (Deep cerulean-cobalt, wider smooth anterior trunk slightly above artery) -----
  const mainVein = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(1.52, 0.22, 0.15),
      new THREE.Vector3(1.12, 0.21, 0.147),
      new THREE.Vector3(0.7, 0.175, 0.142),
      new THREE.Vector3(0.36, 0.13, 0.136),
    ],
    0.13,
    0.086,
    veinMat,
    true,
    32,
    18,
  );

  // Exact tangent-aligned vein rounded cuff + hollow dark interior lumen
  const vStartPos = mainVein.getPointAt(0);
  const vStartTan = mainVein.getTangentAt(0);
  const veinCap = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.02, 14, 28), veinMat);
  veinCap.position.copy(vStartPos);
  orientToTangent(veinCap, vStartTan);
  vesselsGroup.add(veinCap);

  const veinLumen = new THREE.Mesh(new THREE.CircleGeometry(0.108, 24), veinLumenMat);
  veinLumen.position.copy(vStartPos).addScaledVector(vStartTan, -0.008);
  orientToTangent(veinLumen, vStartTan);
  vesselsGroup.add(veinLumen);

  // Staggered organic vein bifurcations
  const vUpperStem = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.36, 0.13, 0.136),
      new THREE.Vector3(0.22, 0.27, 0.134),
      new THREE.Vector3(0.1, 0.41, 0.129),
    ],
    0.068,
    0.05,
    veinMat,
    true,
    18,
    14,
  );
  const vSup = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.1, 0.41, 0.129),
      new THREE.Vector3(0.02, 0.52, 0.125),
      new THREE.Vector3(-0.04, 0.6, 0.122),
    ],
    0.046,
    0.034,
    veinMat,
    true,
    16,
    12,
  );
  const vMid = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.36, 0.13, 0.136),
      new THREE.Vector3(0.06, 0.12, 0.134),
      new THREE.Vector3(-0.26, 0.1, 0.124),
    ],
    0.056,
    0.034,
    veinMat,
    true,
    22,
    14,
  );
  const vInf = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.36, 0.13, 0.136),
      new THREE.Vector3(0.2, -0.14, 0.132),
      new THREE.Vector3(0.08, -0.39, 0.126),
      new THREE.Vector3(-0.02, -0.58, 0.12),
    ],
    0.062,
    0.036,
    veinMat,
    true,
    24,
    14,
  );
  veinBranches.push(vUpperStem, vSup, vMid, vInf);

  // Staggered organic artery bifurcations (no pinwheel hubs!)
  const aMidUpper = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.06, 0.11, 0.116),
      new THREE.Vector3(-0.08, 0.19, 0.114),
      new THREE.Vector3(-0.2, 0.24, 0.112),
    ],
    0.036,
    0.026,
    arteryMat,
    true,
    14,
    12,
  );
  const aMidLower = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.06, 0.11, 0.116),
      new THREE.Vector3(-0.08, -0.05, 0.114),
      new THREE.Vector3(-0.19, -0.2, 0.112),
    ],
    0.036,
    0.026,
    arteryMat,
    true,
    14,
    12,
  );
  arteryBranches.push(aMidUpper, aMidLower);

  // Staggered organic vein bifurcations
  const vMidUpper = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.06, 0.12, 0.132),
      new THREE.Vector3(-0.1, 0.21, 0.128),
      new THREE.Vector3(-0.24, 0.26, 0.124),
    ],
    0.038,
    0.028,
    veinMat,
    true,
    14,
    12,
  );
  const vMidLower = addVascularSegment(
    vesselsGroup,
    [
      new THREE.Vector3(0.06, 0.12, 0.132),
      new THREE.Vector3(-0.11, -0.04, 0.128),
      new THREE.Vector3(-0.22, -0.19, 0.124),
    ],
    0.038,
    0.028,
    veinMat,
    true,
    14,
    12,
  );
  veinBranches.push(vMidUpper, vMidLower);

  // ----- C. INTERLOBAR + SILKY ARCUATE LOOPS WRAPPING ALL 7 PYRAMIDS + CORTICAL RADIATE TWIGS -----
  const arteryHubs = [
    new THREE.Vector3(0.02, 0.58, 0.11),
    new THREE.Vector3(0.08, 0.48, 0.113),
    new THREE.Vector3(-0.2, 0.24, 0.112),
    new THREE.Vector3(-0.22, 0.06, 0.112),
    new THREE.Vector3(-0.19, -0.2, 0.112),
    new THREE.Vector3(0.14, -0.4, 0.113),
    new THREE.Vector3(0.04, -0.56, 0.11),
  ];
  const veinHubs = [
    new THREE.Vector3(-0.04, 0.6, 0.122),
    new THREE.Vector3(0.02, 0.52, 0.125),
    new THREE.Vector3(-0.24, 0.26, 0.124),
    new THREE.Vector3(-0.26, 0.1, 0.124),
    new THREE.Vector3(-0.22, -0.19, 0.124),
    new THREE.Vector3(0.08, -0.39, 0.126),
    new THREE.Vector3(-0.02, -0.58, 0.12),
  ];

  pyramidSpecs.forEach((spec, i) => {
    const aHub = arteryHubs[i];
    const vHub = veinHubs[i];

    // Points tightly tracing smoothly around the pyramid's outer side wall & rounded base dome
    const aSideMid = pyrPoint(spec, -spec.len * 0.44, spec.halfW * 0.72 + 0.032, 0.108);
    const aSideBase = pyrPoint(spec, -spec.len * 0.88, spec.halfW + 0.022, 0.105);
    const aDomePeak = pyrPoint(spec, -spec.len - 0.115, 0.02, 0.098);
    const aDomeEnd = pyrPoint(spec, -spec.len * 0.84, -(spec.halfW + 0.022), 0.096);

    const aArc = addVascularSegment(
      vesselsGroup,
      [aHub, aSideMid, aSideBase, aDomePeak, aDomeEnd],
      0.023,
      0.011,
      arteryMat,
      false,
      30,
      12,
    );
    arteryBranches.push(aArc);

    // Companion venous arcuate arch curving smoothly around the opposite side of the pyramid dome
    const vSideMid = pyrPoint(spec, -spec.len * 0.42, -(spec.halfW * 0.72 + 0.038), 0.118);
    const vSideBase = pyrPoint(spec, -spec.len * 0.86, -(spec.halfW + 0.03), 0.114);
    const vDomePeak = pyrPoint(spec, -spec.len - 0.132, -0.022, 0.106);
    const vDomeEnd = pyrPoint(spec, -spec.len * 0.82, spec.halfW + 0.03, 0.104);

    const vArc = addVascularSegment(
      vesselsGroup,
      [vHub, vSideMid, vSideBase, vDomePeak, vDomeEnd],
      0.025,
      0.012,
      veinMat,
      false,
      30,
      12,
    );
    veinBranches.push(vArc);

    // Delicate gently curved cortical radiate arterioles & venules fanning outward into the pale cortex
    const twigA1 = pyrPoint(spec, -spec.len - 0.11, 0.05, 0.088);
    const twigA1Mid = pyrPoint(spec, -spec.len - 0.17, 0.085, 0.078);
    const twigA1Out = pyrPoint(spec, -spec.len - 0.235, 0.108, 0.068);
    addVascularSegment(vesselsGroup, [twigA1, twigA1Mid, twigA1Out], 0.011, 0.004, arteryMat, false, 10, 8);

    const twigA2 = pyrPoint(spec, -spec.len - 0.108, -0.01, 0.088);
    const twigA2Out = pyrPoint(spec, -spec.len - 0.215, 0.012, 0.07);
    addVascularSegment(vesselsGroup, [twigA2, twigA2Out], 0.009, 0.004, arteryMat, false, 8, 8);

    const twigV1 = pyrPoint(spec, -spec.len - 0.122, -0.062, 0.092);
    const twigV1Mid = pyrPoint(spec, -spec.len - 0.185, -0.096, 0.082);
    const twigV1Out = pyrPoint(spec, -spec.len - 0.245, -0.126, 0.072);
    addVascularSegment(vesselsGroup, [twigV1, twigV1Mid, twigV1Out], 0.012, 0.004, veinMat, false, 10, 8);
  });

  // Animated Flow Droplets (InstancedMesh)
  const dropletGeom = new THREE.SphereGeometry(0.032, 10, 10);
  const arteryDropMat = new THREE.MeshBasicMaterial({ color: 0xffa39e });
  const veinDropMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
  const urineDropMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });

  const arteryFlow = new THREE.InstancedMesh(dropletGeom, arteryDropMat, 26);
  const veinFlow = new THREE.InstancedMesh(dropletGeom, veinDropMat, 22);
  const urineFlow = new THREE.InstancedMesh(dropletGeom, urineDropMat, 12);
  arteryFlow.frustumCulled = false;
  veinFlow.frustumCulled = false;
  urineFlow.frustumCulled = false;
  vesselsGroup.add(arteryFlow);
  vesselsGroup.add(veinFlow);
  funnelGroup.add(urineFlow);

  root.add(vesselsGroup);

  const arteryCurves = [mainArtery, ...arteryBranches];
  const veinCurves = [mainVein, ...veinBranches];
  const urineCurves = [ureterCurve];

  const rig: KidneyRig = {
    root,
    outerShellGroup,
    frontShellMesh,
    backShellMesh,
    adrenalMesh,
    filteringGroup,
    cortexFaceMesh,
    pyramidsGroup,
    funnelGroup,
    pelvisMesh,
    ureterMesh,
    vesselsGroup,
    arteryFlow,
    veinFlow,
    urineFlow,
    curves: { arteryCurves, veinCurves, urineCurves },
    materials: {
      capsuleFront,
      capsuleBack,
      cortexCut,
      cortexRim: cortexRimMat,
      pyramid: pyramidMat,
      pyramidBed: pyramidBedMat,
      pelvis: pelvisMat,
      ureterGroove: ureterGrooveMat,
      aperture: apertureMat,
      artery: arteryMat,
      vein: veinMat,
      arteryLumen: arteryLumenMat,
      veinLumen: veinLumenMat,
      arteryDrop: arteryDropMat,
      veinDrop: veinDropMat,
      adrenal: adrenalMat,
      sinus: sinusMat,
    },
    ensureModuleRig: (moduleId, softGl) => {
      if (moduleId === 'stones' && !rig.stoneRig) {
        const group = new THREE.Group();
        const stoneMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: textures.stoneMap,
          bumpMap: textures.stoneBump,
          bumpScale: 0.04,
          roughness: 0.88,
          metalness: 0.05,
        });

        // Jagged crystal cluster nestled inside the renal pelvis
        const crystalGroup = new THREE.Mesh(createStoneGeometry(0.068, 1, 7), stoneMat);
        crystalGroup.position.set(0.08, -0.14, 0.16);
        const c2 = new THREE.Mesh(createStoneGeometry(0.045, 1, 13), stoneMat);
        c2.position.set(0.09, -0.04, 0.01);
        const c3 = new THREE.Mesh(createStoneGeometry(0.052, 1, 29), stoneMat);
        c3.position.set(-0.08, -0.07, -0.01);
        const c4 = new THREE.Mesh(createStoneGeometry(0.036, 1, 41), stoneMat);
        c4.position.set(0.05, 0.07, 0.02);
        crystalGroup.add(c2, c3, c4);
        group.add(crystalGroup);
        const crystalMesh = crystalGroup;

        const mainStoneMesh = new THREE.Mesh(createStoneGeometry(0.165, 2, 19), stoneMat);
        mainStoneMesh.position.set(0.18, -0.2, 0.16);
        group.add(mainStoneMesh);

        const blockedStoneMesh = new THREE.Mesh(createStoneGeometry(0.135, 2, 31), stoneMat);
        blockedStoneMesh.position.set(0.51, -0.74, 0.14);
        group.add(blockedStoneMesh);

        const swollenRingMesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.16, 0.024, 10, 28),
          new THREE.MeshBasicMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.58,
          }),
        );
        swollenRingMesh.position.set(0.51, -0.74, 0.14);
        swollenRingMesh.rotation.x = Math.PI / 2 - 0.35;
        group.add(swollenRingMesh);

        const scopeGroup = new THREE.Group();
        const scopeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.51, -2.14, 0.08),
          new THREE.Vector3(0.57, -1.62, 0.09),
          new THREE.Vector3(0.61, -1.16, 0.1),
          new THREE.Vector3(0.46, -0.68, 0.14),
        ]);
        const scopeMat = new THREE.MeshPhysicalMaterial({
          color: 0x334155,
          metalness: 0.82,
          roughness: 0.24,
          clearcoat: 0.55,
        });
        scopeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(scopeCurve, 28, 0.036, 10, false), scopeMat));
        group.add(scopeGroup);

        const laserMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.85,
        });
        const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.032, 0.34, 12), laserMat);
        laserBeam.position.set(0.36, -0.46, 0.15);
        laserBeam.rotation.z = 0.62;
        group.add(laserBeam);

        const dustParticles = new THREE.InstancedMesh(
          new THREE.DodecahedronGeometry(0.019, 0),
          new THREE.MeshBasicMaterial({ color: 0xfcd34d, transparent: true, opacity: 0.88 }),
          36,
        );
        dustParticles.frustumCulled = false;
        const dustOffsets = Array.from({ length: 36 }, (_, i) => ({
          angle: (i / 36) * Math.PI * 2 + (i % 5) * 0.2,
          speed: 0.6 + (i % 7) * 0.12,
          radius: 0.06 + (i % 9) * 0.025,
          y: (i % 6) * 0.04,
        }));
        group.add(dustParticles);

        root.add(group);
        rig.stoneRig = {
          group,
          crystalMesh,
          mainStoneMesh,
          blockedStoneMesh,
          swollenRingMesh,
          scopeGroup,
          laserBeam,
          dustParticles,
          dustOffsets,
          stoneMat,
          laserMat,
        };
      }

      if (moduleId === 'ckd' && !rig.ckdRig) {
        const group = new THREE.Group();
        const dialyzerCanister = new THREE.Group();
        dialyzerCanister.position.set(1.98, 0.12, 0.05);

        const housingMat = new THREE.MeshPhysicalMaterial({
          color: 0xdbeafe,
          roughness: 0.18,
          metalness: 0.05,
          transmission: softGl ? 0 : 0.72,
          transparent: true,
          opacity: softGl ? 0.35 : 0.9,
          depthWrite: false,
        });
        const capMat = new THREE.MeshStandardMaterial({
          color: 0x1e3a5f,
          metalness: 0.65,
          roughness: 0.3,
        });
        const fiberMat = new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          roughness: 0.7,
          metalness: 0.0,
        });

        const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.32, 24), housingMat);
        cylinder.renderOrder = 4;
        dialyzerCanister.add(cylinder);

        dialyzerCanister.add(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 1.2, 16), fiberMat));

        const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.15, 24), capMat);
        topCap.position.y = 0.71;
        dialyzerCanister.add(topCap);

        const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.15, 24), capMat);
        botCap.position.y = -0.71;
        dialyzerCanister.add(botCap);

        const arteryLine = new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.45, 0.42, -0.08),
          new THREE.Vector3(1.8, 0.88, 0.0),
          new THREE.Vector3(1.98, 0.88, 0.05),
          new THREE.Vector3(1.98, 0.78, 0.05),
        ]);
        const veinLine = new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.98, -0.56, 0.05),
          new THREE.Vector3(1.98, -0.72, 0.05),
          new THREE.Vector3(1.78, -0.44, 0.16),
          new THREE.Vector3(1.45, 0.04, 0.18),
        ]);

        group.add(dialyzerCanister);
        group.add(
          new THREE.Mesh(
            new THREE.TubeGeometry(arteryLine, 24, 0.052, 12, false),
            new THREE.MeshPhysicalMaterial({ color: 0xc94242, roughness: 0.35, clearcoat: 0.4 }),
          ),
        );
        group.add(
          new THREE.Mesh(
            new THREE.TubeGeometry(veinLine, 24, 0.052, 12, false),
            new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, roughness: 0.35, clearcoat: 0.4 }),
          ),
        );

        const flowParticles = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.036, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0x7dd3fc }),
          14,
        );
        flowParticles.frustumCulled = false;
        group.add(flowParticles);

        root.add(group);
        rig.ckdRig = { group, dialyzerCanister, flowParticles, arteryLine, veinLine };
      }

      if (moduleId === 'infection' && !rig.infectionRig) {
        const group = new THREE.Group();
        const patchMat = new THREE.MeshStandardMaterial({
          color: 0xc41f2d,
          emissive: new THREE.Color(0x8d0f1d),
          emissiveIntensity: 0.48,
          roughness: 0.62,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        });

        // Wedge-shaped reddish inflamed cortex patches along outer upper/mid parenchyma
        const patchSpecs: Array<[number, number, number, number, number, number]> = [
          [-0.58, 0.82, 0.085, 0.32, 0.24, 0.45],
          [-0.82, 0.38, 0.082, 0.28, 0.22, 0.15],
          [-0.78, -0.14, 0.08, 0.26, 0.2, -0.25],
          [-0.32, 1.06, 0.082, 0.26, 0.18, 0.85],
        ];
        const patches = patchSpecs.map(([px, py, pz, rx, ry, rot]) => {
          const g = new THREE.SphereGeometry(1, 20, 14);
          g.scale(rx, ry, 0.075);
          const m = new THREE.Mesh(g, patchMat);
          m.position.set(px, py, pz);
          m.rotation.z = rot;
          group.add(m);
          return m;
        });

        // Highlighted ascending ureter pathway + irritated pelvis blush
        const ureterGlowMat = new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: new THREE.Color(0xe11d48),
          emissiveIntensity: 0.42,
          roughness: 0.45,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        });
        const ureterGlowMesh = new THREE.Mesh(
          createOrganicVesselGeometry(ureterCurve, 0.115, 0.092, 40, 16),
          ureterGlowMat,
        );
        ureterGlowMesh.position.z = 0.015;
        group.add(ureterGlowMesh);

        const pelvisGlowGeom = new THREE.SphereGeometry(1, 24, 18);
        pelvisGlowGeom.scale(0.32, 0.42, 0.095);
        const pelvisGlowMesh = new THREE.Mesh(pelvisGlowGeom, ureterGlowMat);
        pelvisGlowMesh.position.set(0.1, -0.04, 0.09);
        group.add(pelvisGlowMesh);

        root.add(group);
        rig.infectionRig = { group, patches, patchMat, ureterGlowMat, ureterGlowMesh, pelvisGlowMesh };
      }

      if (moduleId === 'pkd' && !rig.pkdRig) {
        const group = new THREE.Group();
        const cystMat = new THREE.MeshPhysicalMaterial({
          color: 0x67b8e8,
          emissive: new THREE.Color(0x155e8a),
          emissiveIntensity: 0.22,
          roughness: 0.08,
          metalness: 0.02,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
          transparent: true,
          opacity: 0.56,
          depthWrite: false,
        });
        const innerCystMat = new THREE.MeshStandardMaterial({
          color: 0xe5b869,
          emissive: new THREE.Color(0x7c4f18),
          emissiveIntensity: 0.14,
          roughness: 0.36,
          transparent: true,
          opacity: 0.52,
          depthWrite: false,
        });

        // Varied organic fluid-filled cysts emerging across outer capsule & cortex
        const cystSpecs: Array<[number, number, number, number]> = [
          [-0.98, 0.72, 0.32, 0.27],
          [-0.6, 1.12, 0.3, 0.3],
          [-1.12, 0.12, 0.24, 0.32],
          [-0.95, -0.45, 0.32, 0.26],
          [-0.5, -1.08, 0.3, 0.29],
          [-0.08, 1.02, 0.48, 0.2],
          [-0.56, 0.44, 0.56, 0.22],
          [-0.64, -0.18, 0.58, 0.2],
          [-0.36, -0.68, 0.5, 0.23],
          [0.08, -1.16, 0.22, 0.24],
          [-0.18, 1.32, -0.06, 0.23],
          [-0.98, 0.36, -0.22, 0.27],
          [-0.86, -0.62, -0.24, 0.25],
          [-0.24, -0.96, -0.28, 0.22],
          [-0.28, 0.28, 0.2, 0.16],
          [-0.38, -0.36, 0.19, 0.15],
        ];
        const cysts: THREE.Mesh[] = [];
        const baseScales: number[] = [];

        cystSpecs.forEach(([cx, cy, cz, cr], idx) => {
          const g = new THREE.SphereGeometry(cr, 28, 22);
          const m = new THREE.Mesh(g, cystMat);
          m.position.set(cx, cy, cz);
          // Warm amber inner fluid core for realistic translucent blister depth
          const core = new THREE.Mesh(new THREE.SphereGeometry(cr * 0.62, 18, 14), innerCystMat);
          m.add(core);
          // Subtle asymmetric organic oval
          m.scale.set(1 + (idx % 3) * 0.07, 1 - (idx % 2) * 0.05, 0.9);
          m.renderOrder = 4;
          group.add(m);
          cysts.push(m);
          baseScales.push(1.0);
        });

        root.add(group);
        rig.pkdRig = { group, cysts, cystMat, innerCystMat, baseScales };
      }

      if (moduleId === 'glomerulo' && !rig.glomeruloRig) {
        const group = new THREE.Group();
        const glowMat = new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: new THREE.Color(0xd97706),
          emissiveIntensity: 0.72,
          roughness: 0.35,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        });
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xfcd34d,
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
        });

        // Glowing amber inflammation rings tracing the exact cortex-medulla filtration boundary
        const arches: THREE.Mesh[] = [];
        pyramidSpecs.forEach((spec) => {
          const p0 = pyrPoint(spec, -spec.len * 0.84, spec.halfW + 0.028, 0.12);
          const p1 = pyrPoint(spec, -spec.len - 0.08, spec.halfW * 0.45, 0.125);
          const p2 = pyrPoint(spec, -spec.len - 0.13, 0, 0.128);
          const p3 = pyrPoint(spec, -spec.len - 0.08, -spec.halfW * 0.45, 0.125);
          const p4 = pyrPoint(spec, -spec.len * 0.84, -(spec.halfW + 0.028), 0.12);
          const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3, p4], false, 'centripetal', 0.5);

          const ridge = new THREE.Mesh(
            createOrganicVesselGeometry(curve, 0.032, 0.032, 22, 12),
            glowMat,
          );
          group.add(ridge);
          arches.push(ridge);

          const halo = new THREE.Mesh(
            createOrganicVesselGeometry(curve, 0.068, 0.068, 20, 10),
            haloMat,
          );
          group.add(halo);
        });

        root.add(group);
        rig.glomeruloRig = { group, arches, glowMat, haloMat };
      }

      if (moduleId === 'rcc' && !rig.rccRig) {
        const group = new THREE.Group();
        const tumorGroup = new THREE.Group();
        tumorGroup.name = 'tumor_mass';
        tumorGroup.position.set(-0.42, 1.18, 0.18);

        const makeSmoothTumorLobe = (radius: number, seed: number): THREE.BufferGeometry => {
          const g = new THREE.SphereGeometry(radius, 32, 24);
          const pos = g.attributes.position;
          const v = new THREE.Vector3();
          for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i);
            const n =
              0.09 * Math.sin(v.x * 7.5 + seed) * Math.cos(v.y * 6.8 - seed * 0.5) +
              0.06 * Math.sin(v.z * 9.0 + v.y * 5.2 + seed * 0.8);
            v.multiplyScalar(1 + n);
            pos.setXYZ(i, v.x, v.y, v.z);
          }
          g.computeVertexNormals();
          return g;
        };

        const tumorMat = new THREE.MeshPhysicalMaterial({
          color: 0xa63a35, // rich moist fleshy vascular tan-crimson tumor tone
          emissive: new THREE.Color(0x3a0c0a),
          emissiveIntensity: 0.12,
          roughness: 0.36,
          metalness: 0.02,
          clearcoat: 0.52,
          clearcoatRoughness: 0.28,
          sheen: 0.28,
          sheenColor: new THREE.Color(0xffc8a2),
          transparent: true,
          opacity: 1,
        });

        const coreGeom = makeSmoothTumorLobe(0.35, 1.4);
        const coreMesh = new THREE.Mesh(coreGeom, tumorMat);
        coreMesh.name = 'tumor_mass';
        coreMesh.scale.set(1.12, 0.94, 0.94);
        tumorGroup.add(coreMesh);

        // Smooth lobulated fused daughter nodules for authentic organic RCC silhouette
        const lobeSpecs: Array<[number, number, number, number]> = [
          [-0.22, 0.14, 0.12, 0.22],
          [0.18, 0.18, 0.08, 0.19],
          [0.08, -0.14, 0.2, 0.18],
          [-0.16, -0.16, 0.14, 0.17],
          [-0.04, 0.24, -0.06, 0.16],
        ];
        lobeSpecs.forEach(([lx, ly, lz, lr], idx) => {
          const lobe = new THREE.Mesh(makeSmoothTumorLobe(lr, 2.3 + idx * 1.7), tumorMat);
          lobe.position.set(lx, ly, lz);
          tumorGroup.add(lobe);
        });

        // Abnormal tortuous neovascular crimson surface vessels feeding the upper-pole mass
        const vesselGroup = new THREE.Group();
        const vesselMat = new THREE.MeshPhysicalMaterial({
          color: 0x7f111d,
          roughness: 0.28,
          clearcoat: 0.5,
          transparent: true,
          opacity: 0.96,
        });
        const vPaths = [
          [
            new THREE.Vector3(0.36, -0.34, 0.06),
            new THREE.Vector3(0.18, -0.14, 0.3),
            new THREE.Vector3(-0.04, 0.08, 0.36),
            new THREE.Vector3(-0.24, 0.22, 0.25),
          ],
          [
            new THREE.Vector3(0.28, -0.38, -0.02),
            new THREE.Vector3(-0.04, -0.22, 0.34),
            new THREE.Vector3(-0.22, -0.04, 0.35),
            new THREE.Vector3(-0.32, 0.16, 0.22),
          ],
          [
            new THREE.Vector3(0.14, -0.28, 0.14),
            new THREE.Vector3(0.24, -0.02, 0.29),
            new THREE.Vector3(0.16, 0.26, 0.21),
          ],
        ];
        vPaths.forEach((pts) => {
          addVascularSegment(vesselGroup, pts, 0.026, 0.011, vesselMat, false, 20, 10);
        });
        tumorGroup.add(vesselGroup);
        group.add(tumorGroup);
        root.add(group);
        rig.rccRig = { group, tumorGroup, vesselGroup, tumorMat, vesselMat };
      }

      if (moduleId === 'upj' && !rig.upjRig) {
        const group = new THREE.Group();
        const fluidMat = new THREE.MeshPhysicalMaterial({
          color: 0xf5d07a,
          emissive: new THREE.Color(0xd97706),
          emissiveIntensity: 0.16,
          roughness: 0.24,
          metalness: 0.0,
          clearcoat: 0.65,
          clearcoatRoughness: 0.22,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        });
        const collarMat = new THREE.MeshStandardMaterial({
          color: 0x92400e,
          emissive: new THREE.Color(0x78350f),
          emissiveIntensity: 0.35,
          roughness: 0.52,
        });

        // Visibly tight constricting ring pinching the pelvis-to-ureter junction
        const pinchCollar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.032, 14, 28), collarMat);
        pinchCollar.position.set(0.36, -0.34, 0.1);
        pinchCollar.rotation.set(Math.PI / 2 - 0.16, -0.38, 0);
        group.add(pinchCollar);

        // Visibly swollen dilated renal pelvis sac (hydronephrosis)
        const pelvisBalloonGeom = new THREE.SphereGeometry(0.34, 24, 18);
        pelvisBalloonGeom.scale(0.88, 1.18, 0.42);
        const swollenPelvis = new THREE.Mesh(pelvisBalloonGeom, fluidMat);
        swollenPelvis.position.set(0.12, -0.02, 0.12);
        swollenPelvis.renderOrder = 4;
        group.add(swollenPelvis);

        // 5 dilated ballooned minor calyx pouches pressing toward the pyramids
        const swollenCalyces: THREE.Mesh[] = [];
        [0, 1, 2, 3, 4].forEach((idx) => {
          const spec = pyramidSpecs[idx + 1];
          const tip = pyrPoint(spec, 0.08, 0, 0.11);
          const cg = new THREE.SphereGeometry(0.115, 16, 12);
          cg.scale(1.15, 0.92, 0.65);
          const cm = new THREE.Mesh(cg, fluidMat);
          cm.position.copy(tip);
          cm.rotation.z = spec.rot;
          cm.renderOrder = 4;
          group.add(cm);
          swollenCalyces.push(cm);
        });

        root.add(group);
        rig.upjRig = { group, pinchCollar, swollenPelvis, swollenCalyces, fluidMat, collarMat };
      }
    },
    ensureLabRig: () => {
      if (rig.labRig) return;
      const group = new THREE.Group();

      // 1. HbA1c Microvascular Stress specks & subtle outer cortex blush ring
      const microStressGroup = new THREE.Group();
      const microStressMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const microHaloMat = new THREE.MeshBasicMaterial({
        color: 0xfb7185,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const dotGeom = new THREE.SphereGeometry(0.036, 12, 10);
      const haloGeom = new THREE.SphereGeometry(0.088, 12, 10);
      pyramidSpecs.forEach((spec, idx) => {
        for (const tFrac of [-0.62, -0.92, -1.16]) {
          const offsetSide = (idx % 2 === 0 ? 1 : -1) * (tFrac === -0.92 ? spec.halfW * 0.68 : 0.04);
          const p = pyrPoint(spec, spec.len * tFrac, offsetSide, 0.14);
          const node = new THREE.Mesh(dotGeom, microStressMat);
          node.position.copy(p);
          node.renderOrder = 5;
          microStressGroup.add(node);

          const halo = new THREE.Mesh(haloGeom, microHaloMat);
          halo.position.copy(p);
          halo.renderOrder = 4;
          microStressGroup.add(halo);
        }
      });
      // Outer shell visible capillary tension dots for Full View too
      [
        [-0.78, 0.72, 0.42],
        [-0.94, 0.18, 0.34],
        [-0.82, -0.45, 0.38],
        [-0.42, 0.98, 0.44],
        [-0.42, -0.94, 0.42],
      ].forEach(([sx, sy, sz]) => {
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), microStressMat);
        node.position.set(sx, sy, sz);
        node.renderOrder = 5;
        microStressGroup.add(node);
        const halo = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), microHaloMat);
        halo.position.set(sx, sy, sz);
        halo.renderOrder = 4;
        microStressGroup.add(halo);
      });
      group.add(microStressGroup);

      // 2. Blood Pressure arterial pulse rings gliding along main renal artery trunk
      const pressureRingMat = new THREE.MeshBasicMaterial({
        color: 0xff6b7a,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const pressureRings = [0, 1, 2].map(() => {
        const m = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.016, 10, 24), pressureRingMat);
        m.renderOrder = 5;
        group.add(m);
        return m;
      });

      // 3. Urine Protein / ACR foamy micro-leak particles drifting from medulla papillae into renal pelvis
      const proteinMat = new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });
      const proteinSeeds: LabRig['proteinSeeds'] = [];
      for (let i = 0; i < 28; i++) {
        const spec = pyramidSpecs[i % pyramidSpecs.length];
        proteinSeeds.push({
          start: pyrPoint(spec, -spec.len * 0.12, (Math.random() - 0.5) * 0.08, 0.14),
          speed: 0.24 + (i % 5) * 0.045,
          phase: i / 28,
          driftX: (Math.random() - 0.5) * 0.06,
        });
      }
      const proteinParticles = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.032, 10, 8),
        proteinMat,
        proteinSeeds.length,
      );
      proteinParticles.frustumCulled = false;
      proteinParticles.renderOrder = 5;
      proteinParticles.visible = false;
      group.add(proteinParticles);

      // 4. Imaging Highlights
      // 4a. Ultrasound translucent cyan acoustic sweep beam
      const usSweepGroup = new THREE.Group();
      const usSweepMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const sweepBeam = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.16), usSweepMat);
      sweepBeam.position.z = 0.72;
      sweepBeam.renderOrder = 6;
      usSweepGroup.add(sweepBeam);
      const sweepLine = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 0.022),
        new THREE.MeshBasicMaterial({
          color: 0x67e8f9,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      sweepLine.position.z = 0.73;
      sweepLine.renderOrder = 7;
      usSweepGroup.add(sweepLine);
      usSweepGroup.visible = false;
      group.add(usSweepGroup);

      // 4b. CT KUB crisp diagnostic contrast rings along pelvis & ureter
      const ctGroup = new THREE.Group();
      const ctRingMat = new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });
      [0.08, 0.26, 0.48].forEach((t) => {
        const pt = ureterCurve.getPointAt(t);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.02, 10, 28), ctRingMat);
        ring.position.set(pt.x, pt.y, pt.z + 0.08);
        ring.rotation.x = Math.PI * 0.48;
        ring.renderOrder = 6;
        ctGroup.add(ring);
      });
      const ctPelvisRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.022, 12, 36), ctRingMat);
      ctPelvisRing.position.set(0.12, -0.02, 0.18);
      ctPelvisRing.renderOrder = 6;
      ctGroup.add(ctPelvisRing);
      ctGroup.visible = false;
      group.add(ctGroup);

      // 4c. MRI cool indigo-violet soft-tissue rim halo
      const mriMat = new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.16,
        wireframe: true,
        depthWrite: false,
      });
      const mriGlowMesh = new THREE.Mesh(createKidneyHalfShell(true, 1.03, 0.71), mriMat);
      mriGlowMesh.renderOrder = 5;
      mriGlowMesh.visible = false;
      group.add(mriGlowMesh);

      // 4d. Urine Culture rose-amber pathway highlight
      const cultureMat = new THREE.MeshBasicMaterial({
        color: 0xfb7185,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      });
      const cultureGlowMesh = new THREE.Mesh(
        createOrganicVesselGeometry(ureterCurve, 0.125, 0.105, 36, 14),
        cultureMat,
      );
      cultureGlowMesh.position.z = 0.02;
      cultureGlowMesh.renderOrder = 5;
      cultureGlowMesh.visible = false;
      group.add(cultureGlowMesh);

      root.add(group);
      rig.labRig = {
        group,
        microStressGroup,
        microStressMat,
        microHaloMat,
        pressureRings,
        pressureRingMat,
        proteinParticles,
        proteinSeeds,
        usSweepGroup,
        usSweepMat,
        ctGroup,
        ctRingMat,
        mriGlowMesh,
        mriMat,
        cultureGlowMesh,
        cultureMat,
      };
    },
    ensureProcedureRig: () => {
      if (rig.procedureRig) return;
      const group = new THREE.Group();
      group.visible = false;

      const makeCircleLoop = (
        radius: number,
        segments: number,
        mat: THREE.LineDashedMaterial,
      ): THREE.LineLoop => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i < segments; i++) {
          const a = (i / segments) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
        }
        const geom = new THREE.BufferGeometry().setFromPoints(pts);
        const loop = new THREE.LineLoop(geom, mat);
        loop.computeLineDistances();
        loop.renderOrder = 8;
        return loop;
      };

      const makeRoundedRectLoop = (
        w: number,
        h: number,
        r: number,
        mat: THREE.LineDashedMaterial,
      ): THREE.LineLoop => {
        const shape = new THREE.Shape();
        const hw = w * 0.5;
        const hh = h * 0.5;
        shape.moveTo(-hw + r, -hh);
        shape.lineTo(hw - r, -hh);
        shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
        shape.lineTo(hw, hh - r);
        shape.quadraticCurveTo(hw, hh, hw - r, hh);
        shape.lineTo(-hw + r, hh);
        shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
        shape.lineTo(-hw, -hh + r);
        shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
        const pts = shape.getPoints(48).map((p) => new THREE.Vector3(p.x, p.y, 0));
        const geom = new THREE.BufferGeometry().setFromPoints(pts);
        const loop = new THREE.LineLoop(geom, mat);
        loop.computeLineDistances();
        loop.renderOrder = 8;
        return loop;
      };

      const makeRodBetween = (
        a: THREE.Vector3,
        b: THREE.Vector3,
        radiusTop: number,
        radiusBottom: number,
        mat: THREE.Material,
      ): THREE.Mesh => {
        const dir = new THREE.Vector3().subVectors(b, a);
        const len = dir.length();
        const mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(radiusTop, radiusBottom, len, 14),
          mat,
        );
        mesh.position.copy(a).addScaledVector(dir, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        return mesh;
      };

      const stoneProcMat = new THREE.MeshStandardMaterial({
        color: 0xd4a459,
        emissive: new THREE.Color(0x52340b),
        emissiveIntensity: 0.14,
        roughness: 0.68,
        metalness: 0.08,
      });
      const scopeMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.34,
        metalness: 0.72,
      });
      const probeMetalMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.24,
        metalness: 0.85,
      });

      // 1. RIRS — Flexible scope up ureter + target stone + cyan laser + dust
      const rirsGroup = new THREE.Group();
      const rirsCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.51, -2.06, 0.12),
        new THREE.Vector3(0.58, -1.52, 0.13),
        new THREE.Vector3(0.56, -0.96, 0.14),
        new THREE.Vector3(0.41, -0.45, 0.15),
        new THREE.Vector3(0.24, -0.14, 0.16),
      ]);
      const rirsScope = new THREE.Mesh(new THREE.TubeGeometry(rirsCurve, 36, 0.036, 12, false), scopeMat);
      rirsScope.renderOrder = 6;
      rirsGroup.add(rirsScope);

      const rirsStone = new THREE.Mesh(createStoneGeometry(0.145, 2, 19), stoneProcMat);
      rirsStone.position.set(0.12, -0.02, 0.16);
      rirsStone.renderOrder = 6;
      rirsGroup.add(rirsStone);

      const rirsLaserMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });
      const rirsLaser = makeRodBetween(
        new THREE.Vector3(0.24, -0.14, 0.16),
        new THREE.Vector3(0.12, -0.02, 0.16),
        0.012,
        0.016,
        rirsLaserMat,
      );
      rirsLaser.renderOrder = 7;
      rirsGroup.add(rirsLaser);

      const rirsDustSeeds: ProcedureRig['rirsDustSeeds'] = [];
      for (let i = 0; i < 24; i++) {
        rirsDustSeeds.push({
          angle: (i / 24) * Math.PI * 2,
          speed: 0.35 + (i % 5) * 0.08,
          radius: 0.04 + (i % 4) * 0.035,
          y: ((i % 6) - 3) * 0.025,
        });
      }
      const rirsDust = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.022, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.9 }),
        rirsDustSeeds.length,
      );
      rirsDust.frustumCulled = false;
      rirsDust.renderOrder = 7;
      rirsGroup.add(rirsDust);
      rirsGroup.visible = false;
      group.add(rirsGroup);

      // 2. Ureteroscopy & JJ Stent Placement
      const stentGroup = new THREE.Group();
      const stentMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: new THREE.Color(0x0284c7),
        emissiveIntensity: 0.35,
        roughness: 0.16,
        clearcoat: 0.9,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const stentTube = new THREE.Group();
      const stentPathPts = [
        new THREE.Vector3(0.14, -0.02, 0.15),
        ...ureterCurve.getPoints(18).map((p) => new THREE.Vector3(p.x, p.y, p.z + 0.09)),
        new THREE.Vector3(0.49, -2.26, 0.12),
      ];
      const stentBody = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stentPathPts), 42, 0.028, 12, false),
        stentMat,
      );
      stentBody.renderOrder = 7;
      stentTube.add(stentBody);

      const topCurl = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 10, 24, Math.PI * 1.45), stentMat);
      topCurl.position.set(0.05, 0.03, 0.15);
      topCurl.rotation.z = 0.7;
      topCurl.renderOrder = 7;
      stentTube.add(topCurl);

      const bottomCurl = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.024, 10, 24, Math.PI * 1.45),
        stentMat,
      );
      bottomCurl.position.set(0.39, -2.28, 0.12);
      bottomCurl.rotation.z = -2.2;
      bottomCurl.renderOrder = 7;
      stentTube.add(bottomCurl);
      stentGroup.add(stentTube);

      const stentStone = new THREE.Mesh(createStoneGeometry(0.11, 2, 31), stoneProcMat);
      stentStone.position.set(0.51, -0.78, 0.15);
      stentStone.renderOrder = 6;
      stentGroup.add(stentStone);

      const stentLaserMat = new THREE.MeshBasicMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      const stentLaser = makeRodBetween(
        new THREE.Vector3(0.57, -1.25, 0.15),
        new THREE.Vector3(0.51, -0.78, 0.15),
        0.011,
        0.014,
        stentLaserMat,
      );
      stentLaser.renderOrder = 7;
      stentGroup.add(stentLaser);
      stentGroup.visible = false;
      group.add(stentGroup);

      // 3. ESWL / SWL — Converging sound-wave rings + breaking stone fragments
      const eswlGroup = new THREE.Group();
      const eswlRingMat = new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const eswlRings = [0, 1, 2, 3].map(() => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.022, 10, 36), eswlRingMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(-1.6, -0.02, 0.2);
        ring.renderOrder = 7;
        eswlGroup.add(ring);
        return ring;
      });
      const eswlStone = new THREE.Mesh(createStoneGeometry(0.155, 2, 17), stoneProcMat);
      eswlStone.position.set(0.12, -0.02, 0.18);
      eswlStone.renderOrder = 6;
      eswlGroup.add(eswlStone);

      const eswlFragDirs = [
        new THREE.Vector3(0.14, 0.16, 0.06),
        new THREE.Vector3(-0.18, 0.11, 0.08),
        new THREE.Vector3(0.12, -0.18, 0.05),
        new THREE.Vector3(-0.14, -0.15, 0.09),
        new THREE.Vector3(0.02, 0.22, -0.04),
        new THREE.Vector3(0.2, -0.04, 0.04),
      ];
      const eswlFragments = eswlFragDirs.map((_, i) => {
        const frag = new THREE.Mesh(createStoneGeometry(0.052 + (i % 2) * 0.014, 1, 50 + i), stoneProcMat);
        frag.position.set(0.12, -0.02, 0.18);
        frag.renderOrder = 6;
        eswlGroup.add(frag);
        return frag;
      });
      eswlGroup.visible = false;
      group.add(eswlGroup);

      // 4. PCNL — Small flank access sheath directly into lower calyx
      const pcnlGroup = new THREE.Group();
      const pcnlTrackStart = new THREE.Vector3(-2.15, -0.82, 0.2);
      const pcnlTrackEnd = new THREE.Vector3(-0.34, -0.5, 0.15);
      const pcnlSheath = makeRodBetween(pcnlTrackStart, pcnlTrackEnd, 0.078, 0.078, probeMetalMat);
      pcnlSheath.renderOrder = 6;
      pcnlGroup.add(pcnlSheath);

      const pcnlTipRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.086, 0.016, 10, 24),
        new THREE.MeshBasicMaterial({ color: 0x0284c7 }),
      );
      pcnlTipRing.position.copy(pcnlTrackEnd);
      orientToTangent(pcnlTipRing, new THREE.Vector3().subVectors(pcnlTrackEnd, pcnlTrackStart));
      pcnlTipRing.renderOrder = 7;
      pcnlGroup.add(pcnlTipRing);

      const pcnlStone = new THREE.Group();
      pcnlStone.position.set(-0.22, -0.48, 0.16);
      const ps1 = new THREE.Mesh(createStoneGeometry(0.15, 2, 23), stoneProcMat);
      const ps2 = new THREE.Mesh(createStoneGeometry(0.11, 2, 37), stoneProcMat);
      ps2.position.set(0.14, 0.09, 0.02);
      const ps3 = new THREE.Mesh(createStoneGeometry(0.095, 2, 43), stoneProcMat);
      ps3.position.set(0.09, -0.11, -0.02);
      pcnlStone.add(ps1, ps2, ps3);
      pcnlStone.renderOrder = 6;
      pcnlGroup.add(pcnlStone);

      const pcnlParticles = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.026, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 }),
        14,
      );
      pcnlParticles.frustumCulled = false;
      pcnlParticles.renderOrder = 7;
      pcnlGroup.add(pcnlParticles);
      pcnlGroup.visible = false;
      group.add(pcnlGroup);

      // 5. Open Stone Surgery — Minimal dashed surgical access frame (non-gory blueprint)
      const openStoneGroup = new THREE.Group();
      const openStoneFrameMat = new THREE.LineDashedMaterial({
        color: 0x0284c7,
        dashSize: 0.11,
        gapSize: 0.07,
        transparent: true,
        opacity: 0.92,
      });
      const openFrame = makeRoundedRectLoop(1.42, 1.32, 0.22, openStoneFrameMat);
      openFrame.position.set(0.12, -0.06, 0.42);
      openStoneGroup.add(openFrame);

      const openStoneGlowMat = new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const openPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.28), openStoneGlowMat);
      openPlane.position.set(0.12, -0.06, 0.4);
      openPlane.renderOrder = 5;
      openStoneGroup.add(openPlane);

      const openStoneMesh = new THREE.Mesh(createStoneGeometry(0.19, 2, 61), stoneProcMat);
      openStoneMesh.position.set(0.12, -0.04, 0.2);
      openStoneMesh.renderOrder = 6;
      openStoneGroup.add(openStoneMesh);
      openStoneGroup.visible = false;
      group.add(openStoneGroup);

      // 6. Partial Nephrectomy — Dotted resection margin around tumor_mass + teal healthy glow
      const partialGroup = new THREE.Group();
      const partialDashMat = new THREE.LineDashedMaterial({
        color: 0x0f766e,
        dashSize: 0.1,
        gapSize: 0.06,
        transparent: true,
        opacity: 0.98,
      });
      const marginLoopA = makeCircleLoop(0.56, 44, partialDashMat);
      marginLoopA.position.set(-0.42, 1.18, 0.24);
      const marginLoopB = makeCircleLoop(0.58, 44, partialDashMat);
      marginLoopB.position.set(-0.42, 1.18, 0.16);
      marginLoopB.rotation.y = Math.PI * 0.34;
      partialGroup.add(marginLoopA, marginLoopB);
      const partialMarginLines = [marginLoopA, marginLoopB];

      const partialHealthyMat = new THREE.MeshBasicMaterial({
        color: 0x14b8a6,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      });
      const partialHealthyShell = new THREE.Mesh(
        createKidneyHalfShell(true, 1.03, 0.72),
        partialHealthyMat,
      );
      partialHealthyShell.renderOrder = 5;
      partialGroup.add(partialHealthyShell);
      partialGroup.visible = false;
      group.add(partialGroup);

      // 7. Radical Nephrectomy — Complete unit envelope (kidney + adrenal + upper ureter)
      const radicalGroup = new THREE.Group();
      const radicalShellMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      });
      const radEnvelope = new THREE.Mesh(
        new THREE.CapsuleGeometry(1.36, 1.72, 14, 28),
        radicalShellMat,
      );
      radEnvelope.scale.set(0.95, 1.02, 0.62);
      radEnvelope.position.set(0.02, 0.16, 0.04);
      radEnvelope.renderOrder = 5;
      radicalGroup.add(radEnvelope);

      const radicalBoundaryMat = new THREE.LineDashedMaterial({
        color: 0xea580c,
        dashSize: 0.14,
        gapSize: 0.09,
        transparent: true,
        opacity: 0.9,
      });
      const radLoop = makeRoundedRectLoop(2.68, 3.85, 1.15, radicalBoundaryMat);
      radLoop.position.set(0.02, 0.18, 0.45);
      radicalGroup.add(radLoop);
      radicalGroup.visible = false;
      group.add(radicalGroup);

      // 8. Simple Nephrectomy — Kidney-only translucent boundary shell
      const simpleGroup = new THREE.Group();
      const simpleShellMat = new THREE.MeshBasicMaterial({
        color: 0x64748b,
        transparent: true,
        opacity: 0.22,
        wireframe: true,
        depthWrite: false,
      });
      const simpFront = new THREE.Mesh(createKidneyHalfShell(true, 1.04, 0.72), simpleShellMat);
      const simpBack = new THREE.Mesh(createKidneyHalfShell(false, 1.04, 0.72), simpleShellMat);
      simpFront.renderOrder = 5;
      simpBack.renderOrder = 5;
      simpleGroup.add(simpFront, simpBack);
      simpleGroup.visible = false;
      group.add(simpleGroup);

      // 9. Nephroureterectomy — Kidney + full ureter + circular bladder cuff ring
      const nephroUreterGroup = new THREE.Group();
      const nuGlowMat = new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      });
      const nuKidneyShell = new THREE.Mesh(createKidneyHalfShell(true, 1.03, 0.71), nuGlowMat);
      nuKidneyShell.renderOrder = 5;
      nephroUreterGroup.add(nuKidneyShell);

      const nuUreterTube = new THREE.Mesh(
        createOrganicVesselGeometry(ureterCurve, 0.145, 0.125, 42, 16),
        nuGlowMat,
      );
      nuUreterTube.position.z = 0.04;
      nuUreterTube.renderOrder = 5;
      nephroUreterGroup.add(nuUreterTube);

      const nuCuffMat = new THREE.MeshBasicMaterial({
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.92,
      });
      const nuCuffRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 12, 32), nuCuffMat);
      nuCuffRing.position.set(0.51, -2.14, 0.06);
      nuCuffRing.rotation.x = Math.PI * 0.44;
      nuCuffRing.renderOrder = 7;
      nephroUreterGroup.add(nuCuffRing);
      nephroUreterGroup.visible = false;
      group.add(nephroUreterGroup);

      // 10. Donor Nephrectomy — Healthy glowing kidney + extended artery/vein/ureter grafts
      const donorGroup = new THREE.Group();
      const donorShellMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      });
      const donorShell = new THREE.Mesh(createKidneyHalfShell(true, 1.03, 0.71), donorShellMat);
      donorShell.renderOrder = 5;
      donorGroup.add(donorShell);

      const donorGraftMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const extArt = new THREE.Mesh(
        createOrganicVesselGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.52, -0.1, -0.025),
            new THREE.Vector3(2.15, -0.14, -0.03),
            new THREE.Vector3(2.55, -0.18, -0.03),
          ]),
          0.11,
          0.105,
          16,
          14,
        ),
        donorGraftMat,
      );
      const extVein = new THREE.Mesh(
        createOrganicVesselGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.52, 0.14, 0.12),
            new THREE.Vector3(2.18, 0.16, 0.12),
            new THREE.Vector3(2.58, 0.16, 0.12),
          ]),
          0.12,
          0.115,
          16,
          14,
        ),
        donorGraftMat,
      );
      const extUreter = new THREE.Mesh(
        createOrganicVesselGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.51, -2.08, 0.04),
            new THREE.Vector3(0.49, -2.42, 0.04),
            new THREE.Vector3(0.46, -2.68, 0.04),
          ]),
          0.09,
          0.082,
          14,
          12,
        ),
        donorGraftMat,
      );
      donorGroup.add(extArt, extVein, extUreter);
      donorGroup.visible = false;
      group.add(donorGroup);

      // 11. Cryoablation / Radiofrequency Ablation — Needle probe + pulsing freeze/heat zone
      const ablationGroup = new THREE.Group();
      const probeTip = new THREE.Vector3(-0.42, 1.18, 0.24);
      const probeEntry = new THREE.Vector3(-1.32, 1.66, 0.36);
      const abProbe = makeRodBetween(probeEntry, probeTip, 0.024, 0.018, probeMetalMat);
      abProbe.renderOrder = 7;
      ablationGroup.add(abProbe);

      const abHandle = makeRodBetween(
        probeEntry,
        new THREE.Vector3(-1.54, 1.78, 0.39),
        0.056,
        0.046,
        scopeMat,
      );
      abHandle.renderOrder = 7;
      ablationGroup.add(abHandle);

      const ablationZoneMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: new THREE.Color(0x0284c7),
        emissiveIntensity: 0.45,
        roughness: 0.16,
        clearcoat: 0.9,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      });
      const ablationZoneMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.44, 28, 22),
        ablationZoneMat,
      );
      ablationZoneMesh.position.copy(probeTip);
      ablationZoneMesh.renderOrder = 6;
      ablationGroup.add(ablationZoneMesh);

      const ablationHaloMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      });
      const ablationHaloMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 24, 18),
        ablationHaloMat,
      );
      ablationHaloMesh.position.copy(probeTip);
      ablationHaloMesh.renderOrder = 5;
      ablationGroup.add(ablationHaloMesh);
      ablationGroup.visible = false;
      group.add(ablationGroup);

      // 12. Cyst Ablation / Unroofing — Translucent cyst shrinking + removable cap lifting
      const cystProcedureGroup = new THREE.Group();
      const cystMat = new THREE.MeshPhysicalMaterial({
        color: 0x67b8e8,
        emissive: new THREE.Color(0x0284c7),
        emissiveIntensity: 0.2,
        roughness: 0.08,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      });
      const cystBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 28, 22, 0, Math.PI * 2, Math.PI * 0.22, Math.PI * 0.78),
        cystMat,
      );
      cystBody.position.set(-0.96, 0.56, 0.3);
      cystBody.renderOrder = 6;
      cystProcedureGroup.add(cystBody);

      const cystCapMat = new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        emissive: new THREE.Color(0x0369a1),
        emissiveIntensity: 0.25,
        roughness: 0.1,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.74,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const cystCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.386, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.26),
        cystCapMat,
      );
      cystCap.position.set(-0.96, 0.56, 0.3);
      cystCap.renderOrder = 7;
      cystProcedureGroup.add(cystCap);

      const cystNeedle = makeRodBetween(
        new THREE.Vector3(-1.95, 1.02, 0.54),
        new THREE.Vector3(-1.08, 0.62, 0.34),
        0.022,
        0.015,
        probeMetalMat,
      );
      cystNeedle.renderOrder = 7;
      cystProcedureGroup.add(cystNeedle);
      cystProcedureGroup.visible = false;
      group.add(cystProcedureGroup);

      // 13. Pyeloplasty — UPJ narrowing excision ring + widened sky-teal funnel sleeve
      const pyeloplastyGroup = new THREE.Group();
      const pyeloDashMat = new THREE.LineDashedMaterial({
        color: 0xea580c,
        dashSize: 0.06,
        gapSize: 0.04,
      });
      const pyeloPinchRing = makeCircleLoop(0.22, 32, pyeloDashMat);
      pyeloPinchRing.position.set(0.36, -0.34, 0.24);
      pyeloplastyGroup.add(pyeloPinchRing);

      const pyeloSleeveMat = new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9,
        emissive: new THREE.Color(0x0284c7),
        emissiveIntensity: 0.34,
        roughness: 0.22,
        clearcoat: 0.7,
        transparent: true,
        opacity: 0.66,
        depthWrite: false,
      });
      const pyeloSleeve = new THREE.Mesh(
        createOrganicVesselGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.18, -0.06, 0.14),
            new THREE.Vector3(0.34, -0.32, 0.13),
            new THREE.Vector3(0.46, -0.62, 0.12),
          ]),
          0.22,
          0.135,
          24,
          18,
        ),
        pyeloSleeveMat,
      );
      pyeloSleeve.renderOrder = 6;
      pyeloplastyGroup.add(pyeloSleeve);

      const pyeloFlow = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.036, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.92 }),
        10,
      );
      pyeloFlow.frustumCulled = false;
      pyeloFlow.renderOrder = 7;
      pyeloplastyGroup.add(pyeloFlow);
      pyeloplastyGroup.visible = false;
      group.add(pyeloplastyGroup);

      root.add(group);
      rig.procedureRig = {
        group,
        rirsGroup,
        rirsScope,
        rirsStone,
        rirsLaser,
        rirsLaserMat,
        rirsDust,
        rirsDustSeeds,
        stentGroup,
        stentTube,
        stentMat,
        stentStone,
        stentLaser,
        stentLaserMat,
        eswlGroup,
        eswlRings,
        eswlRingMat,
        eswlStone,
        eswlFragments,
        eswlFragDirs,
        pcnlGroup,
        pcnlStone,
        pcnlParticles,
        pcnlTrackStart,
        pcnlTrackEnd,
        openStoneGroup,
        openStoneFrameMat,
        openStoneGlowMat,
        openStoneMesh,
        partialGroup,
        partialMarginLines,
        partialHealthyShell,
        partialHealthyMat,
        radicalGroup,
        radicalShellMat,
        radicalBoundaryMat,
        simpleGroup,
        simpleShellMat,
        nephroUreterGroup,
        nuGlowMat,
        nuCuffRing,
        nuCuffMat,
        donorGroup,
        donorShellMat,
        donorGraftMat,
        ablationGroup,
        ablationZoneMesh,
        ablationHaloMesh,
        ablationZoneMat,
        ablationHaloMat,
        cystProcedureGroup,
        cystBody,
        cystCap,
        cystCapMat,
        cystNeedle,
        cystMat,
        pyeloplastyGroup,
        pyeloPinchRing,
        pyeloSleeve,
        pyeloSleeveMat,
        pyeloFlow,
      };
    },
    dispose: () => {
      root.traverse((obj) => {
        if (
          (obj as THREE.Mesh).isMesh ||
          (obj as THREE.InstancedMesh).isInstancedMesh ||
          (obj as THREE.Line).isLine
        ) {
          const item = obj as THREE.Mesh | THREE.Line;
          item.geometry.dispose();
          if (Array.isArray(item.material)) {
            item.material.forEach((m) => m.dispose());
          } else {
            item.material.dispose();
          }
        }
      });
    },
  };

  return rig;
}
