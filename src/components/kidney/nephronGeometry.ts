"use client";

import * as THREE from 'three';

export interface NephronRig {
  root: THREE.Group;
  afferentMesh: THREE.Mesh;
  efferentMesh: THREE.Mesh;
  glomerulusMesh: THREE.Mesh;
  gbmRingMesh: THREE.Mesh;
  bowmansGroup: THREE.Group;
  podocyteGroup: THREE.Group;
  jgaGroup: THREE.Group;
  pctMesh: THREE.Mesh;
  loopThinMesh: THREE.Mesh;
  loopThickMesh: THREE.Mesh;
  dctMesh: THREE.Mesh;
  collectingDuctMesh: THREE.Mesh;
  capillaryNetGroup: THREE.Group;
  bloodFlowParticles: THREE.InstancedMesh;
  proteinLeakParticles: THREE.InstancedMesh;
  afferentCurve: THREE.CatmullRomCurve3;
  efferentCurve: THREE.CatmullRomCurve3;
  glomerulusCurve: THREE.CatmullRomCurve3;
  materials: {
    afferent: THREE.MeshPhysicalMaterial;
    efferent: THREE.MeshPhysicalMaterial;
    glomerulus: THREE.MeshPhysicalMaterial;
    gbmRing: THREE.MeshPhysicalMaterial;
    bowman: THREE.MeshPhysicalMaterial;
    podocyte: THREE.MeshPhysicalMaterial;
    jga: THREE.MeshPhysicalMaterial;
    maculaDensa: THREE.MeshPhysicalMaterial;
    pct: THREE.MeshPhysicalMaterial;
    loop: THREE.MeshPhysicalMaterial;
    dct: THREE.MeshPhysicalMaterial;
    collectingDuct: THREE.MeshPhysicalMaterial;
    capillaryRed: THREE.MeshPhysicalMaterial;
    capillaryBlue: THREE.MeshPhysicalMaterial;
    proteinLeak: THREE.MeshBasicMaterial;
  };
  proteinSeeds: Array<{ angle: number; speed: number; phase: number; radius: number }>;
  dispose: () => void;
}

function makeTube(
  points: THREE.Vector3[],
  radius: number,
  tubularSegments: number,
  radialSegments: number,
  material: THREE.Material,
  name: string,
): { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3 } {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  return { mesh, curve };
}

/**
 * Builds a clean, realistic procedural 3D Nephron & Glomerulus functional unit
 * matching the daylight clinical palette (teal, navy, arterial red, venous blue, pearl ivory).
 */
export function buildNephronRig(): NephronRig {
  const root = new THREE.Group();
  root.name = 'nephron_root';

  const materials = {
    afferent: new THREE.MeshPhysicalMaterial({
      color: 0xd12c3e,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.3,
      emissive: 0x3f0a12,
      emissiveIntensity: 0.14,
    }),
    efferent: new THREE.MeshPhysicalMaterial({
      color: 0xb92638,
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.35,
      emissive: 0x2f0810,
      emissiveIntensity: 0.1,
    }),
    glomerulus: new THREE.MeshPhysicalMaterial({
      color: 0xcf3848,
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.45,
      emissive: 0x450b12,
      emissiveIntensity: 0.15,
    }),
    gbmRing: new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.25,
      transparent: true,
      opacity: 0.58,
      emissive: 0x0284c7,
      emissiveIntensity: 0.32,
    }),
    bowman: new THREE.MeshPhysicalMaterial({
      color: 0xe6f2fb,
      roughness: 0.2,
      metalness: 0.0,
      transmission: 0.0,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    podocyte: new THREE.MeshPhysicalMaterial({
      color: 0x0d9488,
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.28,
      transparent: true,
      opacity: 0.9,
      emissive: 0x0f766e,
      emissiveIntensity: 0.12,
    }),
    jga: new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      roughness: 0.32,
      clearcoat: 0.36,
      emissive: 0xb45309,
      emissiveIntensity: 0.38,
    }),
    maculaDensa: new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      roughness: 0.3,
      clearcoat: 0.3,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
    }),
    pct: new THREE.MeshPhysicalMaterial({
      color: 0xe8e0cf,
      roughness: 0.42,
      clearcoat: 0.28,
      emissive: 0x0f766e,
      emissiveIntensity: 0.05,
    }),
    loop: new THREE.MeshPhysicalMaterial({
      color: 0xdce7ec,
      roughness: 0.44,
      clearcoat: 0.24,
    }),
    dct: new THREE.MeshPhysicalMaterial({
      color: 0x67a8b5,
      roughness: 0.38,
      clearcoat: 0.3,
    }),
    collectingDuct: new THREE.MeshPhysicalMaterial({
      color: 0xcbd9e6,
      roughness: 0.38,
      clearcoat: 0.28,
    }),
    capillaryRed: new THREE.MeshPhysicalMaterial({
      color: 0xc62c3e,
      roughness: 0.42,
      transparent: true,
      opacity: 0.72,
    }),
    capillaryBlue: new THREE.MeshPhysicalMaterial({
      color: 0x1e64c8,
      roughness: 0.42,
      transparent: true,
      opacity: 0.72,
    }),
    proteinLeak: new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.92,
    }),
  };

  // 1. Afferent & Efferent arterioles
  const { mesh: afferentMesh, curve: afferentCurve } = makeTube(
    [
      new THREE.Vector3(-3.0, 1.25, 0.14),
      new THREE.Vector3(-2.35, 1.2, 0.16),
      new THREE.Vector3(-1.76, 1.12, 0.15),
      new THREE.Vector3(-1.42, 1.06, 0.1),
    ],
    0.135,
    36,
    14,
    materials.afferent,
    'afferent_arteriole',
  );
  root.add(afferentMesh);

  const { mesh: efferentMesh, curve: efferentCurve } = makeTube(
    [
      new THREE.Vector3(-1.38, 0.78, 0.12),
      new THREE.Vector3(-1.76, 0.56, 0.18),
      new THREE.Vector3(-1.62, 0.12, 0.22),
      new THREE.Vector3(-0.75, -0.18, 0.28),
    ],
    0.095,
    32,
    12,
    materials.efferent,
    'efferent_arteriole',
  );
  root.add(efferentMesh);

  // 2. Glomerulus coiled capillary tuft inside Bowman's capsule
  const glomPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const ang = t * Math.PI * 6.5;
    const r = 0.22 + 0.18 * Math.sin(t * Math.PI * 2.5);
    glomPts.push(
      new THREE.Vector3(
        -1.02 + Math.cos(ang) * r,
        1.0 + Math.sin(ang * 0.85) * 0.28 + Math.cos(t * Math.PI * 4) * 0.08,
        0.04 + Math.sin(ang) * r * 0.72,
      ),
    );
  }
  const { mesh: glomerulusMesh, curve: glomerulusCurve } = makeTube(
    glomPts,
    0.068,
    120,
    10,
    materials.glomerulus,
    'glomerulus_capillaries',
  );
  root.add(glomerulusMesh);

  // Thin GBM filtration ring around glomerulus
  const gbmRingMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.022, 12, 48),
    materials.gbmRing,
  );
  gbmRingMesh.position.set(-1.02, 1.0, 0.04);
  gbmRingMesh.rotation.set(0.28, 0.2, 0);
  gbmRingMesh.name = 'gbm_ring';
  root.add(gbmRingMesh);

  // 3. Bowman's Capsule (translucent double-walled cutaway cup)
  const bowmansGroup = new THREE.Group();
  bowmansGroup.name = 'bowmans_capsule';
  const outerCup = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 28, 24, 0, Math.PI * 2, 0.12, Math.PI * 0.84),
    materials.bowman,
  );
  outerCup.rotation.z = Math.PI * 0.48;
  outerCup.position.set(-1.02, 1.0, 0.02);
  bowmansGroup.add(outerCup);

  const cupRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.64, 0.032, 10, 42),
    materials.bowman,
  );
  cupRim.position.set(-1.35, 0.96, 0.08);
  cupRim.rotation.y = Math.PI / 2 - 0.18;
  bowmansGroup.add(cupRim);
  root.add(bowmansGroup);

  // 4. Podocyte Slit Barrier (stylized finger-like wraps over the glomerulus)
  const podocyteGroup = new THREE.Group();
  podocyteGroup.name = 'podocyte_slit_barrier';
  const podoGeo = new THREE.CapsuleGeometry(0.036, 0.24, 4, 8);
  for (let i = 0; i < 12; i++) {
    const phi = (i / 12) * Math.PI * 2;
    const finger = new THREE.Mesh(podoGeo, materials.podocyte);
    finger.position.set(
      -1.02 + Math.cos(phi) * 0.34,
      1.0 + Math.sin(phi) * 0.3,
      0.24 + Math.cos(phi * 2) * 0.06,
    );
    finger.rotation.z = phi + Math.PI * 0.32;
    finger.rotation.x = 0.25;
    podocyteGroup.add(finger);
  }
  root.add(podocyteGroup);

  // 5. Juxtaglomerular Apparatus (distinct amber cluster: macula_densa + jg_cells)
  const jgaGroup = new THREE.Group();
  jgaGroup.name = 'juxtaglomerular_apparatus';

  const jgCellsGeo = new THREE.SphereGeometry(0.078, 14, 12);
  const jgOffsets = [
    [-1.72, 1.24, 0.24],
    [-1.6, 1.29, 0.26],
    [-1.82, 1.2, 0.22],
  ];
  jgOffsets.forEach(([x, y, z], i) => {
    const cell = new THREE.Mesh(jgCellsGeo, materials.jga);
    cell.position.set(x, y, z);
    cell.name = `jg_cells_${i}`;
    jgaGroup.add(cell);
  });

  const mdGeo = new THREE.SphereGeometry(0.064, 12, 10);
  for (let i = 0; i < 4; i++) {
    const cell = new THREE.Mesh(mdGeo, materials.maculaDensa);
    cell.position.set(-1.66 + i * 0.07, 1.44 + (i % 2) * 0.04, 0.2);
    cell.name = `macula_densa_${i}`;
    jgaGroup.add(cell);
  }
  root.add(jgaGroup);

  // 6. PCT (Proximal Convoluted Tubule — coiled ivory/teal tube leaving Bowman's capsule)
  const { mesh: pctMesh } = makeTube(
    [
      new THREE.Vector3(-0.36, 1.0, 0.02),
      new THREE.Vector3(-0.08, 1.38, 0.16),
      new THREE.Vector3(0.28, 1.06, -0.06),
      new THREE.Vector3(0.62, 1.46, 0.14),
      new THREE.Vector3(0.84, 0.92, -0.02),
      new THREE.Vector3(0.32, 0.56, 0.12),
      new THREE.Vector3(-0.18, 0.2, 0.04),
      new THREE.Vector3(-0.2, -0.45, 0.02),
    ],
    0.115,
    88,
    14,
    materials.pct,
    'pct',
  );
  root.add(pctMesh);

  // 7. Loop of Henle (descending thin limb + ascending thick limb)
  const { mesh: loopThinMesh } = makeTube(
    [
      new THREE.Vector3(-0.2, -0.45, 0.02),
      new THREE.Vector3(-0.18, -1.25, 0.0),
      new THREE.Vector3(-0.04, -1.9, 0.03),
      new THREE.Vector3(0.26, -2.02, 0.05),
      new THREE.Vector3(0.52, -1.86, 0.02),
    ],
    0.058,
    48,
    10,
    materials.loop,
    'loop_of_henle',
  );
  root.add(loopThinMesh);

  const { mesh: loopThickMesh } = makeTube(
    [
      new THREE.Vector3(0.52, -1.86, 0.02),
      new THREE.Vector3(0.62, -0.95, -0.1),
      new THREE.Vector3(0.52, 0.42, -0.18),
      new THREE.Vector3(-0.22, 1.72, -0.08),
      new THREE.Vector3(-1.14, 1.76, 0.12),
      new THREE.Vector3(-1.56, 1.46, 0.2),
    ],
    0.09,
    64,
    12,
    materials.loop,
    'loop_of_henle_thick',
  );
  root.add(loopThickMesh);

  // 8. DCT (Distal Convoluted Tubule — starts right at macula densa / JGA touching afferent arteriole)
  const { mesh: dctMesh } = makeTube(
    [
      new THREE.Vector3(-1.56, 1.46, 0.2),
      new THREE.Vector3(-1.02, 1.9, 0.18),
      new THREE.Vector3(-0.26, 1.84, 0.14),
      new THREE.Vector3(0.42, 1.86, 0.14),
      new THREE.Vector3(0.98, 1.4, 0.16),
      new THREE.Vector3(1.36, 0.96, 0.02),
      new THREE.Vector3(1.68, 1.12, 0.1),
      new THREE.Vector3(2.14, 0.78, 0.03),
    ],
    0.096,
    72,
    12,
    materials.dct,
    'dct',
  );
  root.add(dctMesh);

  // 9. Collecting Duct (vertical drainage tube toward renal papilla)
  const { mesh: collectingDuctMesh } = makeTube(
    [
      new THREE.Vector3(2.18, 1.65, 0.0),
      new THREE.Vector3(2.18, 0.45, 0.02),
      new THREE.Vector3(2.18, -0.82, 0.03),
      new THREE.Vector3(2.18, -2.18, 0.02),
    ],
    0.155,
    40,
    16,
    materials.collectingDuct,
    'collecting_duct',
  );
  root.add(collectingDuctMesh);

  // 10. Peritubular capillaries & vasa recta (toggleable continuous red-to-blue wrap)
  const capillaryNetGroup = new THREE.Group();
  capillaryNetGroup.name = 'peritubular_capillaries';

  const redLoop1 = makeTube(
    [
      new THREE.Vector3(-0.75, -0.18, 0.28),
      new THREE.Vector3(-0.34, 0.44, 0.26),
      new THREE.Vector3(0.28, 0.28, 0.28),
      new THREE.Vector3(0.92, 0.14, 0.24),
      new THREE.Vector3(1.18, -0.45, 0.2),
    ],
    0.036,
    42,
    8,
    materials.capillaryRed,
    'peritubular_red',
  ).mesh;
  capillaryNetGroup.add(redLoop1);

  const vasaRectaRed = makeTube(
    [
      new THREE.Vector3(-0.75, -0.18, 0.28),
      new THREE.Vector3(-0.34, -0.52, 0.22),
      new THREE.Vector3(-0.28, -1.52, 0.18),
      new THREE.Vector3(0.18, -2.14, 0.18),
    ],
    0.034,
    44,
    8,
    materials.capillaryRed,
    'vasa_recta_red',
  ).mesh;
  capillaryNetGroup.add(vasaRectaRed);

  const vasaRectaBlue = makeTube(
    [
      new THREE.Vector3(0.18, -2.14, 0.18),
      new THREE.Vector3(0.74, -1.52, 0.2),
      new THREE.Vector3(0.86, -0.42, 0.24),
      new THREE.Vector3(1.18, -0.45, 0.2),
    ],
    0.036,
    40,
    8,
    materials.capillaryBlue,
    'vasa_recta_blue',
  ).mesh;
  capillaryNetGroup.add(vasaRectaBlue);

  const blueReturn = makeTube(
    [
      new THREE.Vector3(1.18, -0.45, 0.2),
      new THREE.Vector3(1.48, 0.36, 0.26),
      new THREE.Vector3(1.9, -0.18, 0.24),
      new THREE.Vector3(2.48, -0.95, 0.2),
    ],
    0.04,
    36,
    8,
    materials.capillaryBlue,
    'peritubular_blue',
  ).mesh;
  capillaryNetGroup.add(blueReturn);
  root.add(capillaryNetGroup);

  // Subtle flowing blood cells along afferent -> glomerulus -> efferent
  const bloodFlowParticles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.044, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffcdd2 }),
    18,
  );
  root.add(bloodFlowParticles);

  // Glowing amber protein leak particles (visible when Urine ACR A2/A3 elevated)
  const proteinLeakParticles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.036, 8, 8),
    materials.proteinLeak,
    22,
  );
  proteinLeakParticles.visible = false;
  root.add(proteinLeakParticles);

  const proteinSeeds = Array.from({ length: 22 }, (_, i) => ({
    angle: (i / 22) * Math.PI * 2,
    speed: 0.45 + (i % 5) * 0.08,
    phase: (i * 0.17) % 1,
    radius: 0.24 + (i % 4) * 0.08,
  }));

  return {
    root,
    afferentMesh,
    efferentMesh,
    glomerulusMesh,
    gbmRingMesh,
    bowmansGroup,
    podocyteGroup,
    jgaGroup,
    pctMesh,
    loopThinMesh,
    loopThickMesh,
    dctMesh,
    collectingDuctMesh,
    capillaryNetGroup,
    bloodFlowParticles,
    proteinLeakParticles,
    afferentCurve,
    efferentCurve,
    glomerulusCurve,
    materials,
    proteinSeeds,
    dispose: () => {
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
    },
  };
}
