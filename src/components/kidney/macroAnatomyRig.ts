"use client";

import * as THREE from 'three';
import { MacroSubLayerVisibility } from '../../data/macroAnatomy';
import { PhysiologyMechanismId } from '../../data/kidneyPhysiology';

export interface MacroAnatomyRig {
  group: THREE.Group;
  arterialGroup: THREE.Group;
  venousGroup: THREE.Group;
  nervesGroup: THREE.Group;
  painArcGroup: THREE.Group;
  lymphGroup: THREE.Group;
  fasciaGroup: THREE.Group;
  physiologyGroup: THREE.Group;
  update: (
    elapsed: number,
    dt: number,
    opts: {
      visible: boolean;
      subLayers: MacroSubLayerVisibility;
      activePhysiologyId: PhysiologyMechanismId | null;
      activeHotspotId: string | null;
    },
  ) => void;
  dispose: () => void;
}

function makeTube(
  points: THREE.Vector3[],
  radius: number,
  tubularSegments: number,
  radialSegments: number,
  material: THREE.Material,
  name: string,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  return mesh;
}

/**
 * Procedural 3D Macro-Anatomy overlay mounted around the existing kidney rig:
 * - Abdominal Aorta + Left (short) & Right (long, posterior to IVC) renal arteries
 * - Inferior Vena Cava (IVC) + Left renal vein crossing anteriorly over the aorta
 * - T10–L1 sympathetic renal plexus (gold filaments) + vagal fibers + referred pain arc
 * - Lateral aortic (para-aortic) lymph nodes
 * - Protective perirenal fat, Gerota's fascia boundary, and outer pararenal fat halo
 * - Subtle physiology pulse cues (RAAS / EPO / Vitamin D / Fluid & Acid-Base)
 */
export function buildMacroAnatomyRig(): MacroAnatomyRig {
  const group = new THREE.Group();
  group.name = 'macro_anatomy_overlay';
  group.visible = false;

  const mats = {
    aorta: new THREE.MeshPhysicalMaterial({
      color: 0xc22334,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
      transparent: true,
      opacity: 0,
      emissive: 0x3b0810,
      emissiveIntensity: 0.14,
    }),
    ivc: new THREE.MeshPhysicalMaterial({
      color: 0x165ebc,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.38,
      clearcoatRoughness: 0.32,
      transparent: true,
      opacity: 0,
      emissive: 0x08234a,
      emissiveIntensity: 0.12,
    }),
    sympathetic: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.32,
      metalness: 0.18,
      transparent: true,
      opacity: 0,
      emissive: 0xb45309,
      emissiveIntensity: 0.42,
    }),
    vagal: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.35,
      transparent: true,
      opacity: 0,
      emissive: 0x0284c7,
      emissiveIntensity: 0.28,
    }),
    painArc: new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    lymph: new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      roughness: 0.38,
      clearcoat: 0.3,
      transparent: true,
      opacity: 0,
      emissive: 0x047857,
      emissiveIntensity: 0.22,
    }),
    perirenal: new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    gerota: new THREE.MeshBasicMaterial({
      color: 0x0f766e,
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    pararenal: new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    physioGlow: new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    physioRing: new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  };

  // 1. ARTERIAL TREE: Abdominal Aorta + short left branch into kidney hilum + longer right branch behind IVC
  const arterialGroup = new THREE.Group();
  arterialGroup.name = 'macro_arterial_tree';
  const aortaMesh = makeTube(
    [
      new THREE.Vector3(2.18, 2.05, -0.18),
      new THREE.Vector3(2.16, 0.72, -0.18),
      new THREE.Vector3(2.14, -0.35, -0.18),
      new THREE.Vector3(2.12, -1.95, -0.18),
    ],
    0.19,
    40,
    18,
    mats.aorta,
    'abdominal_aorta',
  );
  arterialGroup.add(aortaMesh);

  // Connects abdominal aorta smoothly behind the IVC (posterior face z=-0.125) into the hilum cuff
  const leftRenalArteryBridge = makeTube(
    [
      new THREE.Vector3(2.14, -0.06, -0.2),
      new THREE.Vector3(1.82, -0.09, -0.28),
      new THREE.Vector3(1.48, -0.1, -0.025),
    ],
    0.105,
    24,
    14,
    mats.aorta,
    'left_renal_artery_short',
  );
  arterialGroup.add(leftRenalArteryBridge);

  // Reference stub for the longer contralateral Right Renal Artery passing behind IVC
  const rightRenalArteryRef = makeTube(
    [
      new THREE.Vector3(2.15, -0.12, -0.22),
      new THREE.Vector3(2.48, -0.14, -0.34),
      new THREE.Vector3(2.85, -0.12, -0.3),
    ],
    0.092,
    20,
    12,
    mats.aorta,
    'right_renal_artery_posterior',
  );
  arterialGroup.add(rightRenalArteryRef);

  // Iliac bifurcation stubs at base of aorta for clear anatomical orientation
  arterialGroup.add(
    makeTube(
      [
        new THREE.Vector3(2.12, -1.92, -0.18),
        new THREE.Vector3(2.38, -2.35, -0.18),
      ],
      0.115,
      10,
      12,
      mats.aorta,
      'common_iliac_artery_r',
    ),
    makeTube(
      [
        new THREE.Vector3(2.12, -1.92, -0.18),
        new THREE.Vector3(1.9, -2.35, -0.16),
      ],
      0.115,
      10,
      12,
      mats.aorta,
      'common_iliac_artery_l',
    ),
  );
  group.add(arterialGroup);

  // 2. VENOUS DRAINAGE: Inferior Vena Cava (IVC) + longer Left Renal Vein crossing anteriorly over Aorta
  const venousGroup = new THREE.Group();
  venousGroup.name = 'macro_venous_tree';
  const ivcMesh = makeTube(
    [
      new THREE.Vector3(1.74, 2.08, 0.08),
      new THREE.Vector3(1.74, 0.65, 0.08),
      new THREE.Vector3(1.74, -0.45, 0.08),
      new THREE.Vector3(1.74, -1.95, 0.08),
    ],
    0.205,
    40,
    18,
    mats.ivc,
    'inferior_vena_cava',
  );
  venousGroup.add(ivcMesh);

  // Longer left renal vein visibly arching anteriorly over the abdominal aorta toward IVC
  const leftRenalVeinCrossing = makeTube(
    [
      new THREE.Vector3(1.48, 0.02, 0.14),
      new THREE.Vector3(1.82, 0.02, 0.24),
      new THREE.Vector3(2.12, 0.01, 0.18),
      new THREE.Vector3(1.82, 0.01, 0.1),
    ],
    0.095,
    26,
    14,
    mats.ivc,
    'left_renal_vein_crossing',
  );
  venousGroup.add(leftRenalVeinCrossing);

  // Short right renal vein stub entering IVC
  venousGroup.add(
    makeTube(
      [
        new THREE.Vector3(1.74, -0.02, 0.08),
        new THREE.Vector3(2.42, -0.02, 0.04),
      ],
      0.085,
      14,
      12,
      mats.ivc,
      'right_renal_vein_short',
    ),
  );
  group.add(venousGroup);

  // 3. NERVE SUPPLY: Sympathetic T10–L1 gold/amber filaments hugging renal artery + vagal fibers
  const nervesGroup = new THREE.Group();
  nervesGroup.name = 'macro_renal_plexus';
  for (let i = 0; i < 4; i++) {
    const phase = i * (Math.PI / 2);
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const x = THREE.MathUtils.lerp(2.16, 0.42, t);
      const yBase = THREE.MathUtils.lerp(-0.04, 0.08, t) + Math.sin(t * Math.PI * 3.5 + phase) * 0.09;
      const zBase = THREE.MathUtils.lerp(-0.1, 0.18, t) + Math.cos(t * Math.PI * 3.5 + phase) * 0.09;
      pts.push(new THREE.Vector3(x, yBase, zBase));
    }
    nervesGroup.add(makeTube(pts, 0.015, 32, 6, mats.sympathetic, `sympathetic_fiber_${i}`));
  }
  // Parasympathetic vagal fibers weaving delicately along the upper hilum margin
  nervesGroup.add(
    makeTube(
      [
        new THREE.Vector3(2.04, 0.45, 0.12),
        new THREE.Vector3(1.48, 0.22, 0.16),
        new THREE.Vector3(0.92, 0.14, 0.18),
        new THREE.Vector3(0.46, 0.12, 0.14),
      ],
      0.013,
      26,
      6,
      mats.vagal,
      'vagal_parasympathetic_fiber',
    ),
  );
  group.add(nervesGroup);

  // Referred Pain Map overlay (flank -> groin T10-L1 radiation ribbon)
  const painArcGroup = new THREE.Group();
  painArcGroup.name = 'referred_pain_map';
  const painRibbon = makeTube(
    [
      new THREE.Vector3(0.42, -0.32, 0.2),
      new THREE.Vector3(0.56, -0.92, 0.22),
      new THREE.Vector3(0.86, -1.42, 0.22),
      new THREE.Vector3(1.36, -1.86, 0.2),
    ],
    0.045,
    30,
    8,
    mats.painArc,
    'referred_pain_pathway',
  );
  painArcGroup.add(painRibbon);

  // Concentric radiating pain pulse dots along the referred pathway
  const pulseGeo = new THREE.SphereGeometry(0.058, 10, 10);
  const pulseSeeds = [
    new THREE.Vector3(0.48, -0.58, 0.22),
    new THREE.Vector3(0.68, -1.14, 0.22),
    new THREE.Vector3(1.06, -1.62, 0.22),
    new THREE.Vector3(1.38, -1.88, 0.2),
  ];
  const painDots: THREE.Mesh[] = pulseSeeds.map((p, idx) => {
    const m = new THREE.Mesh(pulseGeo, mats.painArc);
    m.position.copy(p);
    m.name = `pain_node_${idx}`;
    painArcGroup.add(m);
    return m;
  });
  group.add(painArcGroup);

  // 4. LYMPHATIC DRAINAGE: Lateral aortic (para-aortic) lymph nodes around hilum & great vessels
  const lymphGroup = new THREE.Group();
  lymphGroup.name = 'macro_lymph_nodes';
  const nodeGeo = new THREE.SphereGeometry(0.088, 14, 12);
  nodeGeo.scale(0.82, 1.25, 0.72);
  const nodeCoords: Array<[number, number, number]> = [
    [1.46, -0.45, -0.14],
    [1.56, -0.68, -0.1],
    [1.48, 0.34, -0.16],
    [1.92, -0.42, -0.22],
    [2.38, 0.24, -0.14],
    [2.34, -0.58, -0.18],
    [1.94, 0.76, -0.18],
  ];
  nodeCoords.forEach(([x, y, z], i) => {
    const node = new THREE.Mesh(nodeGeo, mats.lymph);
    node.position.set(x, y, z);
    node.rotation.z = (i % 3 - 1) * 0.35;
    node.name = `para_aortic_node_${i}`;
    lymphGroup.add(node);
  });
  group.add(lymphGroup);

  // 5. PROTECTIVE FASCIA: Perirenal fat, Gerota's fascia boundary & outer pararenal fat halo
  const fasciaGroup = new THREE.Group();
  fasciaGroup.name = 'macro_protective_fascia';
  const perirenalGeo = new THREE.SphereGeometry(1.52, 24, 20);
  perirenalGeo.scale(0.84, 1.22, 0.62);
  const perirenalMesh = new THREE.Mesh(perirenalGeo, mats.perirenal);
  perirenalMesh.position.set(-0.08, 0.08, -0.02);
  perirenalMesh.name = 'perirenal_fat';
  fasciaGroup.add(perirenalMesh);

  const gerotaGeo = new THREE.SphereGeometry(1.66, 20, 16);
  gerotaGeo.scale(0.88, 1.28, 0.66);
  const gerotaMesh = new THREE.Mesh(gerotaGeo, mats.gerota);
  gerotaMesh.position.set(-0.06, 0.14, -0.02);
  gerotaMesh.name = 'gerotas_fascia';
  fasciaGroup.add(gerotaMesh);

  const pararenalGeo = new THREE.SphereGeometry(1.86, 22, 18);
  pararenalGeo.scale(0.92, 1.32, 0.7);
  const pararenalMesh = new THREE.Mesh(pararenalGeo, mats.pararenal);
  pararenalMesh.position.set(-0.06, 0.12, -0.04);
  pararenalMesh.name = 'pararenal_fat';
  fasciaGroup.add(pararenalMesh);
  group.add(fasciaGroup);

  // 6. SUBTLE PHYSIOLOGY PULSE CUES (visible whenever a Physiology Mechanism is selected)
  const physiologyGroup = new THREE.Group();
  physiologyGroup.name = 'physiology_pulse_cues';
  const physioHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 24, 18),
    mats.physioGlow,
  );
  physioHalo.scale.set(0.76, 1.12, 0.56);
  physioHalo.position.set(-0.06, 0.06, 0.04);
  physiologyGroup.add(physioHalo);

  const physioRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.028, 12, 42),
    mats.physioRing,
  );
  physioRing.position.set(0.24, -0.04, 0.24);
  physiologyGroup.add(physioRing);
  group.add(physiologyGroup);

  const cur = {
    arterial: 0,
    venous: 0,
    nerves: 0,
    pain: 0,
    lymph: 0,
    fascia: 0,
    physio: 0,
  };
  const _col = new THREE.Color();

  return {
    group,
    arterialGroup,
    venousGroup,
    nervesGroup,
    painArcGroup,
    lymphGroup,
    fasciaGroup,
    physiologyGroup,
    update: (elapsed, dt, opts) => {
      const k = 7.5;
      const show = opts.visible;
      cur.arterial = THREE.MathUtils.damp(
        cur.arterial,
        show && opts.subLayers.arterial ? 0.94 : 0,
        k,
        dt,
      );
      cur.venous = THREE.MathUtils.damp(
        cur.venous,
        show && opts.subLayers.venous ? 0.92 : 0,
        k,
        dt,
      );
      cur.nerves = THREE.MathUtils.damp(
        cur.nerves,
        show && opts.subLayers.nerves ? 0.96 : 0,
        k,
        dt,
      );
      cur.pain = THREE.MathUtils.damp(
        cur.pain,
        show && opts.subLayers.nerves && opts.subLayers.referredPainMap ? 0.72 : 0,
        k,
        dt,
      );
      cur.lymph = THREE.MathUtils.damp(
        cur.lymph,
        show && opts.subLayers.lymphatics ? 0.92 : 0,
        k,
        dt,
      );
      cur.fascia = THREE.MathUtils.damp(
        cur.fascia,
        show && opts.subLayers.fascia ? 1.0 : 0,
        k,
        dt,
      );
      cur.physio = THREE.MathUtils.damp(cur.physio, opts.activePhysiologyId ? 1.0 : 0, k, dt);

      const anyActive =
        cur.arterial > 0.02 ||
        cur.venous > 0.02 ||
        cur.nerves > 0.02 ||
        cur.pain > 0.02 ||
        cur.lymph > 0.02 ||
        cur.fascia > 0.02 ||
        cur.physio > 0.02;
      group.visible = anyActive;
      if (!anyActive) return;

      arterialGroup.visible = cur.arterial > 0.02;
      mats.aorta.opacity = cur.arterial;
      mats.aorta.depthWrite = cur.arterial > 0.65;

      venousGroup.visible = cur.venous > 0.02;
      mats.ivc.opacity = cur.venous;
      mats.ivc.depthWrite = cur.venous > 0.65;

      nervesGroup.visible = cur.nerves > 0.02;
      mats.sympathetic.opacity = cur.nerves;
      mats.vagal.opacity = cur.nerves * 0.78;
      mats.sympathetic.emissiveIntensity =
        opts.activeHotspotId === 'macro_renal_plexus'
          ? 0.95 + 0.35 * Math.sin(elapsed * 5)
          : 0.42 + 0.16 * Math.sin(elapsed * 2.8);

      painArcGroup.visible = cur.pain > 0.02;
      mats.painArc.opacity = cur.pain * (0.58 + 0.35 * Math.sin(elapsed * 3.8));
      painDots.forEach((dot, i) => {
        const wave = 0.85 + 0.35 * Math.sin(elapsed * 4.5 - i * 0.95);
        dot.scale.setScalar(wave);
      });

      lymphGroup.visible = cur.lymph > 0.02;
      mats.lymph.opacity = cur.lymph;
      mats.lymph.emissiveIntensity =
        opts.activeHotspotId === 'macro_lymph_nodes' ? 0.85 : 0.22;

      fasciaGroup.visible = cur.fascia > 0.02;
      mats.perirenal.opacity = cur.fascia * 0.11;
      mats.gerota.opacity = cur.fascia * 0.24;
      mats.pararenal.opacity = cur.fascia * 0.055;

      // Sync subtle physiology pulse rings & cortex aura
      physiologyGroup.visible = cur.physio > 0.02;
      if (cur.physio > 0.02 && opts.activePhysiologyId) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.2);
        if (opts.activePhysiologyId === 'raas') {
          _col.setHex(0xf59e0b);
          physioRing.position.set(1.18, -0.02, 0.24);
          physioRing.scale.setScalar(0.55 + 0.32 * pulse);
          mats.physioGlow.opacity = cur.physio * 0.06;
        } else if (opts.activePhysiologyId === 'epo') {
          _col.setHex(0xef4444);
          physioRing.position.set(-0.34, 0.35, 0.28);
          physioRing.scale.setScalar(0.85 + 0.25 * pulse);
          mats.physioGlow.opacity = cur.physio * (0.12 + 0.07 * pulse);
        } else if (opts.activePhysiologyId === 'vitamin_d') {
          _col.setHex(0xeab308);
          physioRing.position.set(-0.18, 0.12, 0.3);
          physioRing.scale.setScalar(0.75 + 0.28 * pulse);
          mats.physioGlow.opacity = cur.physio * (0.11 + 0.06 * pulse);
        } else {
          _col.setHex(0x0284c7);
          physioRing.position.set(0.18, -0.14, 0.28);
          physioRing.scale.setScalar(0.62 + 0.3 * pulse);
          mats.physioGlow.opacity = cur.physio * (0.1 + 0.06 * pulse);
        }
        mats.physioGlow.color.copy(_col);
        mats.physioRing.color.copy(_col);
        mats.physioRing.opacity = cur.physio * (0.45 + 0.35 * (1 - pulse));
      }
    },
    dispose: () => {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
      Object.values(mats).forEach((m) => m.dispose());
    },
  };
}
