"use client";

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AnatomyLabel,
  LayerState,
  ModuleId,
} from './kidneyData';
import {
  computeLeaderLabelLayout,
  formatLayerOpacity,
  getModuleById,
  getVisibleLabelsForState,
} from './explorerLogic';
import { buildKidneyRig, KidneyRig } from './kidneyGeometry';
import { createKidneyTextures } from './textures';
import {
  computeLabVisualModifiers,
  DEFAULT_LAB_STATE,
  isLabStateModified,
  LabSimulatorState,
} from './labSimulatorLogic';
import {
  AblationMode,
  getProcedureById,
  ProcedureId,
} from './proceduresData';
import { buildMacroAnatomyRig, MacroAnatomyRig } from './macroAnatomyRig';
import {
  DEFAULT_MACRO_SUBLAYERS,
  MACRO_HOTSPOTS,
  MacroHotspot,
  MacroSubLayerVisibility,
} from '../../data/macroAnatomy';
import { PhysiologyMechanismId } from '../../data/kidneyPhysiology';

interface KidneySceneProps {
  moduleId: ModuleId;
  step: 1 | 2 | 3 | 4;
  layers: LayerState;
  labelsVisible: boolean;
  layersDrawerOpen?: boolean;
  proceduresDrawerOpen?: boolean;
  activeProcedureId?: ProcedureId | null;
  ablationMode?: AblationMode;
  labState?: LabSimulatorState;
  labDrawerOpen?: boolean;
  specialistCardVisible?: boolean;
  specialistShiftDown?: boolean;
  cameraHint?: { offset: [number, number, number]; target: [number, number, number] };
  macroVisible?: boolean;
  macroSubLayers?: MacroSubLayerVisibility;
  activeMacroHotspotId?: string | null;
  onSelectMacroHotspot?: (hotspot: MacroHotspot | null) => void;
  activePhysiologyId?: PhysiologyMechanismId | null;
  selectedLabelId: string | null;
  onSelectLabel: (label: AnatomyLabel | null) => void;
  onMeshClick?: (meshId: string) => void;
  cameraTargetGetterRef?: React.MutableRefObject<(() => [number, number, number]) | null>;
  resetSignal: number;
}

// Pre-allocated math helpers outside the animation loop (zero per-frame GC)
const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _healthyCortexColor = new THREE.Color(0xffffff);
const _stressCortexColor = new THREE.Color(0xe6b8a2);
const _scarredCortexColor = new THREE.Color(0xcfa596);
const _akiCortexColor = new THREE.Color(0xdcb4aa);
const _healthyPyrColor = new THREE.Color(0xffffff);
const _scarredPyrColor = new THREE.Color(0xa67c7a);
const _healthyArteryColor = new THREE.Color(0xc62232);
const _akiArteryColor = new THREE.Color(0x5c1824);
const _healthyVeinColor = new THREE.Color(0x0e59bc);
const _akiVeinColor = new THREE.Color(0x1e3252);
const _healthyArtDropColor = new THREE.Color(0xffb5bc);
const _akiArtDropColor = new THREE.Color(0x9e4c56);
const _healthyVeinDropColor = new THREE.Color(0x88c8ff);
const _akiVeinDropColor = new THREE.Color(0x4d6b8e);
const _bpHighArteryColor = new THREE.Color(0xe61c34);
const _labCortexTint = new THREE.Color(0xd2a898);
const _labDimArtDrop = new THREE.Color(0x7c4852);
const _labDimVeinDrop = new THREE.Color(0x425b78);
const _tempColor = new THREE.Color();
const _tempArteryColor = new THREE.Color();
const _tempArtDrop = new THREE.Color();
const _tempVeinDrop = new THREE.Color();
const _pelvisTarget = new THREE.Vector3(0.16, -0.06, 0.16);
const _ureterExit = new THREE.Vector3(0.34, -0.58, 0.14);
const _ringTangent = new THREE.Vector3();
const _zAxis = new THREE.Vector3(0, 0, 1);
const _ringQuat = new THREE.Quaternion();
const _cryoColor = new THREE.Color(0x38bdf8);
const _cryoEmissive = new THREE.Color(0x0284c7);
const _cryoHalo = new THREE.Color(0x7dd3fc);
const _rfaColor = new THREE.Color(0xf59e0b);
const _rfaEmissive = new THREE.Color(0xb45309);
const _rfaHalo = new THREE.Color(0xfde68a);

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const KidneyScene: React.FC<KidneySceneProps> = ({
  moduleId,
  step,
  layers,
  labelsVisible,
  layersDrawerOpen = false,
  proceduresDrawerOpen = false,
  activeProcedureId = null,
  ablationMode = 'cryo',
  labState = DEFAULT_LAB_STATE,
  labDrawerOpen = false,
  specialistCardVisible = false,
  specialistShiftDown = false,
  cameraHint,
  macroVisible = false,
  macroSubLayers = DEFAULT_MACRO_SUBLAYERS,
  activeMacroHotspotId = null,
  onSelectMacroHotspot,
  activePhysiologyId = null,
  selectedLabelId,
  onSelectLabel,
  onMeshClick,
  cameraTargetGetterRef,
  resetSignal,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const svgOverlayRef = useRef<SVGSVGElement>(null);
  const labelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const macroHotspotRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const lineRefs = useRef<Map<string, SVGPolylineElement>>(new Map());
  const dotRefs = useRef<Map<string, SVGCircleElement>>(new Map());
  const [webglError, setWebglError] = useState(false);

  // Store latest React props in refs so WebGL scene mounts once and never resets
  const stateRef = useRef({
    moduleId,
    step,
    layers,
    labelsVisible,
    layersDrawerOpen,
    proceduresDrawerOpen,
    activeProcedureId,
    ablationMode,
    labState,
    labDrawerOpen,
    specialistCardVisible,
    specialistShiftDown,
    macroVisible,
    macroSubLayers,
    activeMacroHotspotId,
    activePhysiologyId,
    selectedLabelId,
    onMeshClick,
  });
  stateRef.current = {
    moduleId,
    step,
    layers,
    labelsVisible,
    layersDrawerOpen,
    proceduresDrawerOpen,
    activeProcedureId,
    ablationMode,
    labState,
    labDrawerOpen,
    specialistCardVisible,
    specialistShiftDown,
    macroVisible,
    macroSubLayers,
    activeMacroHotspotId,
    activePhysiologyId,
    selectedLabelId,
    onMeshClick,
  };

  const transitionRef = useRef<{
    active: boolean;
    camPos: THREE.Vector3;
    camTarget: THREE.Vector3;
  }>({
    active: false,
    camPos: new THREE.Vector3(0.35, 0.25, 6.2),
    camTarget: new THREE.Vector3(0.05, -0.05, 0),
  });

  const rigRef = useRef<KidneyRig | null>(null);
  const isSoftRef = useRef(false);

  const visibleLabels =
    labelsVisible && !activeProcedureId && !macroVisible
      ? getVisibleLabelsForState(moduleId, step)
      : [];

  // Trigger gentle camera glide whenever module, procedure, step, Reset View, or any drawer changes
  useEffect(() => {
    const activeProc = activeProcedureId ? getProcedureById(activeProcedureId) : null;
    const mod = getModuleById(activeProc ? activeProc.baseModuleId : moduleId);
    const stepData = activeProc ? activeProc.steps[step - 1] : mod.steps[step - 1];
    const [cx, cy, cz] = cameraHint?.offset ?? stepData.cameraOffset ?? [0.32, 0.08, 7.6];
    const [tx, ty, tz] = cameraHint?.target ?? stepData.cameraTarget ?? [0.15, -0.22, 0];
    const w = containerRef.current?.clientWidth || 1200;
    const isPortrait = w < 640;
    const portraitBoost = isPortrait ? 1.72 : 1.0;
    // Shift kidney away from whichever side drawer is open on desktop
    let drawerShiftX = 0;
    if ((layersDrawerOpen || proceduresDrawerOpen) && !isPortrait) drawerShiftX = -0.78;
    else if (labDrawerOpen && !isPortrait) drawerShiftX = 0.88;
    const macroZBoost = macroVisible ? 2.65 : 0;
    const macroShiftX = macroVisible ? 0.48 : 0;
    const macroShiftY = macroVisible && !isPortrait ? -0.22 : 0;
    transitionRef.current.camPos.set(
      cx + drawerShiftX * 0.65 + macroShiftX * 0.72,
      cy + macroShiftY,
      (cz + macroZBoost) * portraitBoost,
    );
    transitionRef.current.camTarget.set(
      tx + drawerShiftX + macroShiftX * 0.72,
      (isPortrait ? ty - 0.55 : ty) + macroShiftY,
      tz,
    );
    transitionRef.current.active = true;

    if (rigRef.current) {
      if (activeProc) {
        rigRef.current.ensureProcedureRig();
        if (activeProc.baseModuleId !== 'healthy') {
          rigRef.current.ensureModuleRig(activeProc.baseModuleId, isSoftRef.current);
        }
      } else if (moduleId !== 'healthy') {
        rigRef.current.ensureModuleRig(moduleId, isSoftRef.current);
      }
      if (isLabStateModified(labState)) {
        rigRef.current.ensureLabRig();
      }
    }
  }, [
    moduleId,
    activeProcedureId,
    ablationMode,
    step,
    resetSignal,
    layersDrawerOpen,
    proceduresDrawerOpen,
    labDrawerOpen,
    labState,
    cameraHint,
    macroVisible,
  ]);

  // Mount Three.js WebGL scene once
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    const containerEl = containerRef.current;
    if (!mountEl || !containerEl) return;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareWebGL();
    isSoftRef.current = isSoftwareGl;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(containerEl.clientWidth || 800, containerEl.clientHeight || 560);
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const textures = createKidneyTextures(renderer.capabilities.getMaxAnisotropy());
    const scene = new THREE.Scene();
    scene.background = textures.studioBgMap;
    scene.fog = new THREE.FogExp2(0xe3edf8, 0.024);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const width = containerEl.clientWidth || 800;
    const height = containerEl.clientHeight || 560;
    const initBoost = width < 640 ? 1.72 : 1.0;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 45);
    camera.position.set(0.32, 0.08, 7.6 * initBoost);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 3.6;
    controls.maxDistance = 15.0;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.target.set(0.15, width < 640 ? -0.77 : -0.22, 0);
    controls.addEventListener('start', () => {
      transitionRef.current.active = false;
    });
    if (cameraTargetGetterRef) {
      cameraTargetGetterRef.current = () => [
        controls.target.x,
        controls.target.y,
        controls.target.z,
      ];
    }

    // Sculpted gallery studio 3-point lighting calibrated for rich tissue depth on white-blue cyclorama
    const hemiLight = new THREE.HemisphereLight(0xf3f7ff, 0x623934, 0.58);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.78);
    keyLight.position.set(4.4, 5.2, 6.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc8e0ff, 0.64);
    fillLight.position.set(-5.2, 2.2, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.98);
    rimLight.position.set(-2.2, 3.8, -5.2);
    scene.add(rimLight);

    // Build anatomical kidney rig
    const rig = buildKidneyRig(textures, isSoftwareGl);
    rigRef.current = rig;
    scene.add(rig.root);

    // Macro vessels, nerves, lymphatics, Gerota's fascia & physiology pulse rig
    const macroRig: MacroAnatomyRig = buildMacroAnatomyRig();
    rig.root.add(macroRig.group);

    if (stateRef.current.moduleId !== 'healthy') {
      rig.ensureModuleRig(stateRef.current.moduleId, isSoftwareGl);
    }

    // Passive click raycaster for Student Mode (does not alter geometry or camera)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;
    const isAncestor = (target: THREE.Object3D, candidateParent?: THREE.Object3D | null) => {
      if (!candidateParent) return false;
      let cur: THREE.Object3D | null = target;
      while (cur) {
        if (cur === candidateParent) return true;
        cur = cur.parent;
      }
      return false;
    };
    const resolveHitMeshId = (obj: THREE.Object3D): string | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur && cur !== rig.root) {
        if (cur.name && cur.name !== 'macro_anatomy_overlay' && !cur.name.endsWith('_group')) {
          if (cur.name.startsWith('pain_node_')) return 'referred_pain_pathway';
          if (cur.name.startsWith('para_aortic_node_')) return 'macro_lymph_nodes';
          return cur.name;
        }
        cur = cur.parent;
      }
      if (isAncestor(obj, rig.rccRig?.group)) return 'tumor_mass';
      if (isAncestor(obj, rig.stoneRig?.group)) return 'stone';
      if (isAncestor(obj, rig.pkdRig?.group)) return 'pkd_cysts';
      if (isAncestor(obj, rig.infectionRig?.group)) return 'infection_patch';
      if (isAncestor(obj, rig.upjRig?.group)) return 'upj_pinch';
      if (obj === rig.adrenalMesh) return 'adrenal';
      if (obj === rig.frontShellMesh) return 'capsule_front';
      if (obj === rig.backShellMesh) return 'capsule_back';
      if (obj === rig.cortexFaceMesh) return 'cortex';
      if (isAncestor(obj, rig.pyramidsGroup)) return 'pyramid';
      if (obj === rig.pelvisMesh) return 'pelvis';
      if (obj === rig.ureterMesh) return 'ureter';
      if (obj === rig.arteryFlow) return 'artery';
      if (obj === rig.veinFlow) return 'vein';
      if (obj === rig.urineFlow) return 'ureter';
      if (isAncestor(obj, rig.vesselsGroup)) return 'artery';
      if (isAncestor(obj, rig.funnelGroup)) return 'pelvis';
      if (isAncestor(obj, rig.filteringGroup)) return 'cortex';
      if (isAncestor(obj, rig.outerShellGroup)) return 'capsule_front';
      return 'kidney_root';
    };
    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const handlePointerUp = (e: PointerEvent) => {
      const cb = stateRef.current.onMeshClick;
      if (!cb || !pointerDownPos) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(rig.root, true);
      const visibleHit = hits.find((h) => {
        let cur: THREE.Object3D | null = h.object;
        while (cur) {
          if (!cur.visible) return false;
          cur = cur.parent;
        }
        return true;
      });
      if (visibleHit) {
        const meshId = resolveHitMeshId(visibleHit.object);
        if (meshId) cb(meshId);
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // Soft grounding radial shadow on the bright studio floor
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 3.0),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadowMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.92,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0.15, -2.18, 0);
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const animState = {
      frontOpacity: 1,
      backOpacity: 1,
      filteringOpacity: 1,
      funnelOpacity: 1,
      vesselsOpacity: 1,
      frontZ: 0,
      kidneyScale: 1,
      rootX: 0,
      elapsed: 0,
    };

    const resizeObserver = new ResizeObserver(() => {
      const w = containerEl.clientWidth || 800;
      const h = containerEl.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(containerEl);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();

    function updateFlowParticles(elapsed: number, speedScale: number, showVessels: boolean) {
      const aCurves = rig.curves.arteryCurves;
      const aCount = rig.arteryFlow.count;
      for (let i = 0; i < aCount; i++) {
        if (!showVessels) {
          _dummy.scale.setScalar(0);
        } else {
          const curve = aCurves[i % aCurves.length];
          const t = (elapsed * 0.34 * speedScale + i / aCount) % 1;
          curve.getPointAt(t, _dummy.position);
          _dummy.scale.setScalar(i % aCurves.length === 0 ? 1.1 : 0.68);
        }
        _dummy.updateMatrix();
        rig.arteryFlow.setMatrixAt(i, _dummy.matrix);
      }
      rig.arteryFlow.instanceMatrix.needsUpdate = true;

      const vCurves = rig.curves.veinCurves;
      const vCount = rig.veinFlow.count;
      for (let i = 0; i < vCount; i++) {
        if (!showVessels) {
          _dummy.scale.setScalar(0);
        } else {
          const curve = vCurves[i % vCurves.length];
          const t = 1 - ((elapsed * 0.28 * speedScale + i / vCount) % 1);
          curve.getPointAt(t, _dummy.position);
          _dummy.scale.setScalar(i % vCurves.length === 0 ? 1.05 : 0.68);
        }
        _dummy.updateMatrix();
        rig.veinFlow.setMatrixAt(i, _dummy.matrix);
      }
      rig.veinFlow.instanceMatrix.needsUpdate = true;

      const uCurve = rig.curves.urineCurves[0];
      const uCount = rig.urineFlow.count;
      const { moduleId: mId, step: st, layers: curLayers } = stateRef.current;
      const blocked = mId === 'stones' && st === 3;
      const hideUrine = curLayers.urineFunnel !== 'ghost' && !blocked;
      for (let i = 0; i < uCount; i++) {
        if (hideUrine) {
          _dummy.scale.setScalar(0);
        } else {
          const maxT = blocked ? 0.24 : 1.0;
          const speed = blocked ? 0.08 : 0.26 * speedScale;
          const t = ((elapsed * speed + i / uCount) % 1) * maxT;
          uCurve.getPointAt(t, _dummy.position);
          // Keep drops seated inside the ureter lumen (not floating in front as polka dots)
          _dummy.scale.setScalar(0.55);
        }
        _dummy.updateMatrix();
        rig.urineFlow.setMatrixAt(i, _dummy.matrix);
      }
      rig.urineFlow.instanceMatrix.needsUpdate = true;
    }

    function updateModuleVisuals(elapsed: number, dt: number) {
      const {
        moduleId: mId,
        step: st,
        layers: curLayers,
        activeProcedureId: procId,
        ablationMode: abMode,
      } = stateRef.current;

      const fadeKidneyForSimple = procId === 'simple_nephrectomy' && st === 4 ? 0.24 : 1.0;

      const frontTargetOp =
        (curLayers.outerShell === 'show' ? 1 : curLayers.outerShell === 'ghost' ? 0.25 : 0) *
        fadeKidneyForSimple;
      const backTargetOp = (curLayers.outerShell === 'hide' ? 0.14 : 1) * fadeKidneyForSimple;
      const filterTargetOp = formatLayerOpacity(curLayers.filteringTissue) * fadeKidneyForSimple;
      const funnelTargetOp = formatLayerOpacity(curLayers.urineFunnel) * fadeKidneyForSimple;
      const vesselTargetOp = formatLayerOpacity(curLayers.bloodVessels) * fadeKidneyForSimple;

      const dampK = isSoftwareGl ? 18 : 7.5;
      animState.frontOpacity = THREE.MathUtils.damp(animState.frontOpacity, frontTargetOp, dampK, dt);
      animState.backOpacity = THREE.MathUtils.damp(animState.backOpacity, backTargetOp, dampK, dt);
      animState.filteringOpacity = THREE.MathUtils.damp(animState.filteringOpacity, filterTargetOp, dampK, dt);
      animState.funnelOpacity = THREE.MathUtils.damp(animState.funnelOpacity, funnelTargetOp, dampK, dt);
      animState.vesselsOpacity = THREE.MathUtils.damp(animState.vesselsOpacity, vesselTargetOp, dampK, dt);

      const frontTargetZ = curLayers.outerShell === 'show' ? 0 : 0.42;
      animState.frontZ = THREE.MathUtils.damp(animState.frontZ, frontTargetZ, dampK, dt);

      rig.frontShellMesh.position.z = animState.frontZ;
      rig.frontShellMesh.visible = animState.frontOpacity > 0.02;
      rig.materials.capsuleFront.opacity = animState.frontOpacity;
      rig.materials.capsuleFront.depthWrite = animState.frontOpacity > 0.8;

      rig.backShellMesh.visible = animState.backOpacity > 0.02;
      rig.materials.capsuleBack.opacity = animState.backOpacity;
      rig.materials.capsuleBack.depthWrite = animState.backOpacity > 0.65;
      rig.adrenalMesh.visible = curLayers.outerShell !== 'hide';
      rig.materials.adrenal.opacity =
        procId === 'simple_nephrectomy' ? 1.0 : Math.max(0.25, animState.backOpacity);

      rig.filteringGroup.visible = animState.filteringOpacity > 0.02;
      rig.materials.cortexCut.opacity = animState.filteringOpacity;
      rig.materials.cortexCut.depthWrite = animState.filteringOpacity > 0.55;
      rig.materials.cortexRim.opacity = animState.filteringOpacity;
      rig.materials.cortexRim.depthWrite = animState.filteringOpacity > 0.55;
      rig.materials.pyramid.opacity = animState.filteringOpacity;
      rig.materials.pyramid.depthWrite = animState.filteringOpacity > 0.55;
      rig.materials.pyramidBed.opacity = animState.filteringOpacity * 0.92;
      rig.materials.pyramidBed.depthWrite = animState.filteringOpacity > 0.55;
      rig.materials.sinus.opacity = animState.filteringOpacity * 0.95;

      rig.funnelGroup.visible = animState.funnelOpacity > 0.02;
      rig.materials.pelvis.opacity = animState.funnelOpacity;
      rig.materials.pelvis.depthWrite = animState.funnelOpacity > 0.55;
      rig.materials.ureterGroove.opacity = animState.funnelOpacity * 0.88;
      rig.materials.ureterGroove.depthWrite = animState.funnelOpacity > 0.55;
      rig.materials.aperture.opacity = animState.funnelOpacity * 0.92;
      rig.materials.aperture.depthWrite = animState.funnelOpacity > 0.55;

      rig.vesselsGroup.visible = animState.vesselsOpacity > 0.02;
      rig.materials.artery.opacity = animState.vesselsOpacity;
      rig.materials.vein.opacity = animState.vesselsOpacity;
      rig.materials.arteryLumen.opacity = animState.vesselsOpacity;
      rig.materials.veinLumen.opacity = animState.vesselsOpacity;

      let speedScale = 1.0;
      let targetKidneyScale = 1.0;
      const colorLerp = Math.min(1, dt * 6);
      let targetArtery = _healthyArteryColor;
      let targetVein = _healthyVeinColor;
      let targetArtDrop = _healthyArtDropColor;
      let targetVeinDrop = _healthyVeinDropColor;

      if (mId === 'ckd') {
        if (st === 1) {
          _tempColor.copy(_healthyCortexColor);
          rig.materials.pyramid.color.lerp(_healthyPyrColor, colorLerp);
          speedScale = 1.0;
        } else if (st === 2) {
          _tempColor.copy(_stressCortexColor);
          rig.materials.pyramid.color.lerp(_healthyPyrColor, colorLerp);
          speedScale = 0.72;
          targetKidneyScale = 0.96;
        } else if (st === 3) {
          _tempColor.copy(_scarredCortexColor);
          rig.materials.pyramid.color.lerp(_scarredPyrColor, colorLerp);
          speedScale = 0.42;
          targetKidneyScale = 0.89;
        } else {
          _tempColor.copy(_scarredCortexColor);
          rig.materials.pyramid.color.lerp(_scarredPyrColor, colorLerp);
          speedScale = 0.65;
          targetKidneyScale = 0.88;
        }
      } else if (mId === 'pkd') {
        _tempColor.copy(st >= 3 ? _stressCortexColor : _healthyCortexColor);
        rig.materials.pyramid.color.lerp(_healthyPyrColor, colorLerp);
        targetKidneyScale = st === 1 ? 1.03 : st === 2 ? 1.07 : st === 3 ? 1.11 : 1.09;
        speedScale = st >= 3 ? 0.78 : 0.95;
      } else if (mId === 'aki') {
        targetArtery = st === 1 ? _healthyArteryColor : _akiArteryColor;
        targetVein = st === 1 ? _healthyVeinColor : _akiVeinColor;
        targetArtDrop = st === 1 ? _healthyArtDropColor : _akiArtDropColor;
        targetVeinDrop = st === 1 ? _healthyVeinDropColor : _akiVeinDropColor;
        if (st === 1) {
          _tempColor.copy(_healthyCortexColor);
          speedScale = 1.0;
        } else if (st === 2) {
          _tempColor.copy(_akiCortexColor);
          speedScale = 0.42;
        } else if (st === 3) {
          _tempColor.copy(_scarredCortexColor);
          speedScale = 0.22;
        } else {
          _tempColor.copy(_stressCortexColor);
          speedScale = 0.68;
          targetArtery = _healthyArteryColor;
          targetVein = _healthyVeinColor;
          targetArtDrop = _healthyArtDropColor;
          targetVeinDrop = _healthyVeinDropColor;
        }
        rig.materials.pyramid.color.lerp(st === 3 ? _scarredPyrColor : _healthyPyrColor, colorLerp);
      } else {
        _tempColor.copy(_healthyCortexColor);
        rig.materials.pyramid.color.lerp(_healthyPyrColor, colorLerp);
      }

      // Apply real-time Lab & Diagnostics Simulator modifiers gently on top of active disease state
      const labMods = computeLabVisualModifiers(stateRef.current.labState);
      if (labMods.filterShiftFactor > 0.01) {
        _tempColor.lerp(_labCortexTint, labMods.filterShiftFactor * 0.72);
        rig.materials.pyramid.color.lerp(_scarredPyrColor, Math.min(1, dt * 6) * labMods.filterShiftFactor * 0.5);
      }
      _tempArteryColor.copy(targetArtery);
      if (labMods.arteryPressureTint > 0.01) {
        const bpPulse = 0.5 + 0.5 * Math.sin(elapsed * 5.2 * labMods.arteryPulseSpeed);
        _tempArteryColor.lerp(_bpHighArteryColor, labMods.arteryPressureTint * (0.42 + 0.35 * bpPulse));
      }
      _tempArtDrop.copy(targetArtDrop).lerp(_labDimArtDrop, (1 - labMods.flowDimFactor) * 0.9);
      _tempVeinDrop.copy(targetVeinDrop).lerp(_labDimVeinDrop, (1 - labMods.flowDimFactor) * 0.9);
      speedScale *= labMods.flowSpeedMultiplier;

      rig.materials.cortexCut.color.lerp(_tempColor, colorLerp);
      rig.materials.artery.color.lerp(_tempArteryColor, colorLerp);
      rig.materials.vein.color.lerp(targetVein, colorLerp);
      rig.materials.arteryDrop.color.lerp(_tempArtDrop, colorLerp);
      rig.materials.veinDrop.color.lerp(_tempVeinDrop, colorLerp);
      animState.kidneyScale = THREE.MathUtils.damp(animState.kidneyScale, targetKidneyScale, 5, dt);
      rig.root.scale.setScalar(animState.kidneyScale);

      const targetRootX = procId === 'donor_nephrectomy' && st >= 3 ? (st === 3 ? 0.24 : 0.48) : 0;
      animState.rootX = THREE.MathUtils.damp(animState.rootX, targetRootX, 4.5, dt);
      rig.root.position.x = animState.rootX;
      rig.root.position.y = 0.12 + Math.sin(elapsed * 1.15) * 0.035;

      if (rig.stoneRig) {
        const sr = rig.stoneRig;
        const active = !procId && mId === 'stones';
        sr.group.visible = active;
        if (active) {
          sr.crystalMesh.visible = st === 1;
          sr.mainStoneMesh.visible = st === 2;
          sr.blockedStoneMesh.visible = st === 3;
          sr.swollenRingMesh.visible = st === 3;
          sr.scopeGroup.visible = st === 4;
          sr.laserBeam.visible = st === 4;
          sr.dustParticles.visible = st === 4;

          if (st === 1) {
            sr.crystalMesh.rotation.y = elapsed * 0.6;
          } else if (st === 2) {
            sr.mainStoneMesh.rotation.y = elapsed * 0.35;
          } else if (st === 3) {
            const pulse = 1 + Math.sin(elapsed * 3.5) * 0.09;
            sr.swollenRingMesh.scale.setScalar(pulse);
          } else if (st === 4) {
            sr.laserMat.opacity = 0.4 + 0.5 * Math.abs(Math.sin(elapsed * 11));
            for (let i = 0; i < sr.dustOffsets.length; i++) {
              const d = sr.dustOffsets[i];
              const drift = (elapsed * d.speed) % 1;
              _dummy.position.set(
                0.28 + Math.cos(d.angle + elapsed) * (d.radius + drift * 0.2),
                -0.34 - drift * 0.55 + d.y * 0.5,
                0.15 + Math.sin(d.angle) * 0.08,
              );
              _dummy.scale.setScalar(1 - drift * 0.55);
              _dummy.rotation.set(elapsed, d.angle, 0);
              _dummy.updateMatrix();
              sr.dustParticles.setMatrixAt(i, _dummy.matrix);
            }
            sr.dustParticles.instanceMatrix.needsUpdate = true;
          }
        }
      }

      if (rig.ckdRig) {
        const cr = rig.ckdRig;
        const active = !procId && mId === 'ckd' && st === 4;
        cr.group.visible = active;
        if (active) {
          const count = cr.flowParticles.count;
          for (let i = 0; i < count; i++) {
            const t = (elapsed * 0.35 + i / count) % 1;
            const curve = i < count / 2 ? cr.arteryLine : cr.veinLine;
            curve.getPointAt(t, _dummy.position);
            _dummy.scale.setScalar(0.92);
            _dummy.updateMatrix();
            cr.flowParticles.setMatrixAt(i, _dummy.matrix);
          }
          cr.flowParticles.instanceMatrix.needsUpdate = true;
        }
      }

      if (rig.infectionRig) {
        const ir = rig.infectionRig;
        const active = !procId && mId === 'infection';
        ir.group.visible = active;
        if (active) {
          const pulse = 0.78 + 0.22 * Math.sin(elapsed * 3.4);
          ir.ureterGlowMesh.visible = true;
          ir.pelvisGlowMesh.visible = st >= 2;
          ir.ureterGlowMat.emissiveIntensity =
            st === 1 ? 0.55 * pulse : st === 2 ? 0.82 * pulse : st === 3 ? 0.68 * pulse : 0.25;
          ir.ureterGlowMat.opacity = st === 4 ? 0.28 : 0.58 + 0.16 * pulse;
          const showPatches = st >= 2;
          ir.patches.forEach((mesh) => {
            mesh.visible = showPatches;
          });
          ir.patchMat.opacity = st === 2 ? 0.44 : st === 3 ? 0.74 * pulse : 0.28;
          ir.patchMat.emissiveIntensity = st === 3 ? 0.65 * pulse : 0.25;
        }
      }

      if (rig.pkdRig) {
        const pr = rig.pkdRig;
        const active = !procId && mId === 'pkd';
        pr.group.visible = active;
        if (active) {
          const stageFactor = st === 1 ? 0.56 : st === 2 ? 0.88 : st === 3 ? 1.08 : 1.02;
          pr.cysts.forEach((mesh, idx) => {
            const breathe = 1 + 0.03 * Math.sin(elapsed * 1.6 + idx * 0.7);
            mesh.scale.setScalar(pr.baseScales[idx] * stageFactor * breathe);
          });
          pr.cystMat.opacity = st === 4 ? 0.5 : 0.58;
        }
      }

      if (rig.glomeruloRig) {
        const gr = rig.glomeruloRig;
        const active = !procId && mId === 'glomerulo';
        gr.group.visible = active;
        if (active) {
          const pulse = 0.75 + 0.25 * Math.sin(elapsed * 2.8);
          const intensity = st === 1 ? 0.42 : st === 2 ? 0.85 : st === 3 ? 1.05 : 0.32;
          gr.glowMat.emissiveIntensity = intensity * pulse;
          gr.glowMat.opacity = st === 4 ? 0.36 : 0.62 + 0.22 * pulse;
          gr.haloMat.opacity = st === 4 ? 0.14 : 0.34 * pulse;
        }
      }

      if (rig.rccRig) {
        const rr = rig.rccRig;
        const isPartialProc = procId === 'partial_nephrectomy';
        const isAblationProc = procId === 'ablation';
        const active = (!procId && mId === 'rcc') || isPartialProc || isAblationProc;
        rr.group.visible = active;
        if (active) {
          if (isPartialProc) {
            rr.tumorGroup.visible = st <= 3;
            rr.vesselGroup.visible = st <= 2;
            const pulse = 1 + 0.015 * Math.sin(elapsed * 2.2);
            rr.tumorGroup.scale.setScalar((st === 3 ? 0.86 : 0.96) * pulse);
            rr.tumorMat.transparent = st >= 3;
            rr.tumorMat.opacity = st === 3 ? 0.34 : 0.98;
            rr.vesselMat.transparent = st >= 3;
            rr.vesselMat.opacity = st === 3 ? 0.22 : 0.96;
          } else if (isAblationProc) {
            rr.tumorGroup.visible = true;
            rr.vesselGroup.visible = false;
            const shrunk = st === 4 ? 0.56 : 0.78;
            rr.tumorGroup.scale.setScalar(shrunk);
            rr.tumorMat.transparent = st >= 3;
            rr.tumorMat.opacity = st === 4 ? 0.52 : 0.95;
          } else {
            const showMass = st >= 1;
            rr.tumorGroup.visible = showMass;
            const massScale = st === 1 ? 0.44 : st === 2 ? 0.96 : st === 3 ? 1.08 : 0.72;
            const pulse = 1 + 0.02 * Math.sin(elapsed * 2.1);
            rr.tumorGroup.scale.setScalar(massScale * pulse);
            rr.vesselGroup.visible = st >= 2;
            rr.tumorMat.opacity = st === 4 ? 0.48 : 0.98;
            rr.tumorMat.transparent = st === 4;
            rr.vesselMat.opacity = st === 4 ? 0.4 : 0.96;
            rr.vesselMat.transparent = st === 4;
          }
        }
      }

      if (rig.upjRig) {
        const ur = rig.upjRig;
        const isPyeloProc = procId === 'pyeloplasty';
        const active = (!procId && mId === 'upj') || isPyeloProc;
        ur.group.visible = active;
        if (active) {
          const pulse = 1 + 0.04 * Math.sin(elapsed * 2.4);
          if (isPyeloProc) {
            ur.pinchCollar.visible = st <= 2;
            ur.collarMat.opacity = st === 1 ? 0.92 : 0.52;
            const swellScale = st === 1 ? 1.08 : st === 2 ? 0.92 : 0.74;
            ur.swollenPelvis.scale.setScalar(swellScale * pulse);
            ur.swollenCalyces.forEach((c) => c.scale.setScalar(swellScale));
            ur.fluidMat.opacity = st >= 3 ? 0.22 : 0.52;
          } else {
            ur.pinchCollar.visible = st <= 3;
            ur.collarMat.opacity = st === 1 ? 0.55 : st === 2 ? 0.86 : 0.94;
            const swellScale = st === 1 ? 0.82 : st === 2 ? 1.06 : st === 3 ? 1.2 : 0.72;
            ur.swollenPelvis.scale.setScalar(swellScale * pulse);
            ur.swollenCalyces.forEach((c, idx) => {
              const calyxPulse = 1 + 0.04 * Math.sin(elapsed * 2.2 + idx * 0.5);
              c.scale.setScalar(swellScale * calyxPulse);
            });
            ur.fluidMat.opacity = st === 4 ? 0.28 : 0.56;
          }
        }
      }

      // Animate all 13 lazy Treatments & Procedures overlays
      if (procId && !rig.procedureRig) {
        rig.ensureProcedureRig();
      }
      if (rig.procedureRig) {
        const pr = rig.procedureRig;
        pr.group.visible = Boolean(procId);
        pr.rirsGroup.visible = procId === 'rirs';
        pr.stentGroup.visible = procId === 'ureteroscopy_stent';
        pr.eswlGroup.visible = procId === 'eswl';
        pr.pcnlGroup.visible = procId === 'pcnl';
        pr.openStoneGroup.visible = procId === 'open_stone';
        pr.partialGroup.visible = procId === 'partial_nephrectomy';
        pr.radicalGroup.visible = procId === 'radical_nephrectomy';
        pr.simpleGroup.visible = procId === 'simple_nephrectomy';
        pr.nephroUreterGroup.visible = procId === 'nephroureterectomy';
        pr.donorGroup.visible = procId === 'donor_nephrectomy';
        pr.ablationGroup.visible = procId === 'ablation';
        pr.cystProcedureGroup.visible = procId === 'cyst_ablation';
        pr.pyeloplastyGroup.visible = procId === 'pyeloplasty';

        if (procId === 'rirs') {
          pr.rirsScope.visible = st <= 3;
          pr.rirsStone.visible = st <= 3;
          pr.rirsStone.scale.setScalar(st === 3 ? 0.62 : 1.0);
          pr.rirsStone.rotation.y = elapsed * 0.55;
          pr.rirsLaser.visible = st === 3;
          pr.rirsLaserMat.opacity = 0.45 + 0.5 * Math.abs(Math.sin(elapsed * 12));
          pr.rirsDust.visible = st >= 3;
          if (st >= 3) {
            for (let i = 0; i < pr.rirsDustSeeds.length; i++) {
              const d = pr.rirsDustSeeds[i];
              const drift = (elapsed * d.speed) % 1;
              _dummy.position.set(
                0.18 + Math.cos(d.angle + elapsed) * (d.radius + drift * 0.24),
                -0.06 - drift * 0.72 + d.y,
                0.16 + Math.sin(d.angle) * 0.06,
              );
              _dummy.scale.setScalar(1 - drift * 0.55);
              _dummy.updateMatrix();
              pr.rirsDust.setMatrixAt(i, _dummy.matrix);
            }
            pr.rirsDust.instanceMatrix.needsUpdate = true;
          }
        } else if (procId === 'ureteroscopy_stent') {
          pr.stentStone.visible = st <= 2;
          pr.stentStone.scale.setScalar(st === 2 ? 0.68 : 1.0);
          pr.stentLaser.visible = st === 2;
          pr.stentLaserMat.opacity = 0.45 + 0.5 * Math.abs(Math.sin(elapsed * 11));
          pr.stentTube.visible = st >= 3;
          pr.stentMat.opacity = st === 4 ? 0.34 : 0.74 + 0.14 * Math.sin(elapsed * 2.5);
        } else if (procId === 'eswl') {
          pr.eswlStone.visible = st <= 2;
          pr.eswlStone.rotation.y = elapsed * 0.45;
          pr.eswlRings.forEach((ring, idx) => {
            ring.visible = st <= 3;
            const prog = (elapsed * 0.65 + idx / pr.eswlRings.length) % 1;
            ring.position.x = THREE.MathUtils.lerp(-2.15, 0.06, prog);
            ring.scale.setScalar(THREE.MathUtils.lerp(1.22, 0.28, prog));
          });
          pr.eswlRingMat.opacity = st === 2 ? 0.85 : st === 3 ? 0.68 : 0.52;
          pr.eswlFragments.forEach((frag, idx) => {
            frag.visible = st >= 3;
            const spread = st === 4 ? 1.55 : 0.72;
            const dir = pr.eswlFragDirs[idx];
            frag.position.set(
              0.12 + dir.x * spread,
              -0.02 + dir.y * spread - (st === 4 ? 0.18 : 0),
              0.18 + dir.z * spread,
            );
            frag.rotation.set(elapsed * 0.8 + idx, elapsed * 0.5, 0);
          });
        } else if (procId === 'pcnl') {
          pr.pcnlStone.visible = st <= 3;
          pr.pcnlStone.scale.setScalar(st === 3 ? 0.54 : 1.0);
          pr.pcnlParticles.visible = st >= 3;
          if (st >= 3) {
            for (let i = 0; i < pr.pcnlParticles.count; i++) {
              const t = (elapsed * 0.55 + i / pr.pcnlParticles.count) % 1;
              _dummy.position.lerpVectors(pr.pcnlTrackEnd, pr.pcnlTrackStart, t);
              _dummy.scale.setScalar(1 - t * 0.45);
              _dummy.updateMatrix();
              pr.pcnlParticles.setMatrixAt(i, _dummy.matrix);
            }
            pr.pcnlParticles.instanceMatrix.needsUpdate = true;
          }
        } else if (procId === 'open_stone') {
          const pulse = 0.72 + 0.28 * Math.sin(elapsed * 2.6);
          pr.openStoneFrameMat.opacity = st === 4 ? 0.35 : 0.92;
          pr.openStoneGlowMat.opacity = st === 4 ? 0.06 : 0.18 * pulse;
          pr.openStoneMesh.visible = st <= 3;
          pr.openStoneMesh.position.z = st === 3 ? 0.58 : 0.2;
          pr.openStoneMesh.rotation.y = elapsed * 0.5;
        } else if (procId === 'partial_nephrectomy') {
          pr.partialMarginLines.forEach((line, idx) => {
            line.visible = st <= 3;
            line.rotation.z = elapsed * (idx === 0 ? 0.25 : -0.18);
          });
          const pulse = 0.22 + 0.08 * Math.sin(elapsed * 2.4);
          pr.partialHealthyMat.opacity = st === 4 ? 0.32 : st >= 2 ? pulse : 0.14;
        } else if (procId === 'radical_nephrectomy') {
          const pulse = 0.15 + 0.07 * Math.sin(elapsed * 2.4);
          pr.radicalShellMat.opacity = st === 4 ? 0.26 : pulse;
          pr.radicalBoundaryMat.opacity = st === 4 ? 0.52 : 0.92;
        } else if (procId === 'simple_nephrectomy') {
          pr.simpleShellMat.opacity = st === 4 ? 0.42 : 0.2 + 0.06 * Math.sin(elapsed * 2.4);
        } else if (procId === 'nephroureterectomy') {
          const pulse = 0.22 + 0.08 * Math.sin(elapsed * 2.6);
          pr.nuGlowMat.opacity = st >= 3 ? pulse + 0.06 : pulse;
          const cuffScale = 1 + 0.06 * Math.sin(elapsed * 3.2);
          pr.nuCuffRing.scale.setScalar(st >= 3 ? cuffScale * 1.08 : cuffScale);
          pr.nuCuffMat.opacity = st >= 3 ? 0.98 : 0.68;
        } else if (procId === 'donor_nephrectomy') {
          const pulse = 0.18 + 0.07 * Math.sin(elapsed * 2.3);
          pr.donorShellMat.opacity = st === 4 ? 0.3 : pulse;
          pr.donorGraftMat.opacity = st >= 2 ? 0.62 : 0.34;
        } else if (procId === 'ablation') {
          const isCryo = abMode === 'cryo';
          pr.ablationZoneMat.color.copy(isCryo ? _cryoColor : _rfaColor);
          pr.ablationZoneMat.emissive.copy(isCryo ? _cryoEmissive : _rfaEmissive);
          pr.ablationHaloMat.color.copy(isCryo ? _cryoHalo : _rfaHalo);
          const pulse = 1 + 0.08 * Math.sin(elapsed * (isCryo ? 2.4 : 4.2));
          const zoneScale = st === 1 ? 0.42 : st === 2 ? 0.85 : st === 3 ? 1.15 : 0.72;
          pr.ablationZoneMesh.scale.setScalar(zoneScale * pulse);
          pr.ablationHaloMesh.scale.setScalar(zoneScale * pulse * 1.06);
          pr.ablationZoneMat.opacity = st === 4 ? 0.24 : 0.46;
          pr.ablationHaloMat.opacity = st === 4 ? 0.1 : 0.24;
        } else if (procId === 'cyst_ablation') {
          pr.cystNeedle.visible = st <= 2;
          const shrink = st === 1 ? 1.0 : st === 2 ? 0.76 : st === 3 ? 0.48 : 0.26;
          pr.cystBody.scale.setScalar(shrink);
          pr.cystMat.opacity = st === 4 ? 0.24 : 0.62;
          pr.cystCap.visible = st <= 3;
          pr.cystCap.position.y = st === 3 ? 0.88 : 0.56;
          pr.cystCap.position.x = st === 3 ? -1.16 : -0.96;
          pr.cystCap.rotation.z = st === 3 ? 0.62 : 0;
          pr.cystCapMat.opacity = st === 3 ? 0.38 : 0.74;
        } else if (procId === 'pyeloplasty') {
          pr.pyeloPinchRing.visible = st <= 2;
          pr.pyeloSleeve.visible = st >= 3;
          pr.pyeloSleeveMat.opacity = st === 4 ? 0.78 : 0.62 + 0.12 * Math.sin(elapsed * 2.5);
          pr.pyeloFlow.visible = st >= 3;
          if (st >= 3) {
            for (let i = 0; i < pr.pyeloFlow.count; i++) {
              const t = (elapsed * 0.48 + i / pr.pyeloFlow.count) % 1;
              rig.curves.urineCurves[0].getPointAt(t * 0.55, _dummy.position);
              _dummy.position.z += 0.08;
              _dummy.scale.setScalar(0.92);
              _dummy.updateMatrix();
              pr.pyeloFlow.setMatrixAt(i, _dummy.matrix);
            }
            pr.pyeloFlow.instanceMatrix.needsUpdate = true;
          }
        }
      }

      // Animate lazy Lab & Diagnostics overlays (HbA1c stress, BP pulse rings, protein leak, imaging tags)
      const labActive = isLabStateModified(stateRef.current.labState);
      if (labActive && !rig.labRig) {
        rig.ensureLabRig();
      }
      if (rig.labRig) {
        const lr = rig.labRig;
        lr.group.visible = labActive;
        if (labActive) {
          // HbA1c microvascular stress
          const showStress = labMods.microStressIntensity > 0.01;
          lr.microStressGroup.visible = showStress;
          if (showStress) {
            const mPulse = 0.72 + 0.28 * Math.sin(elapsed * 3.0);
            lr.microStressMat.opacity = labMods.microStressIntensity * 0.9 * mPulse;
            lr.microHaloMat.opacity = labMods.microStressIntensity * 0.34 * mPulse;
          }

          // Blood pressure arterial pulse rings traveling along main renal artery trunk
          const showBpRings = labMods.arteryTensionScale > 0.005 && curLayers.bloodVessels !== 'hide';
          const mainArt = rig.curves.arteryCurves[0];
          lr.pressureRings.forEach((ring, idx) => {
            ring.visible = showBpRings;
            if (showBpRings && mainArt) {
              const t = (elapsed * 0.42 * labMods.arteryPulseSpeed + idx / lr.pressureRings.length) % 1;
              mainArt.getPointAt(t, ring.position);
              mainArt.getTangentAt(t, _ringTangent).normalize();
              _ringQuat.setFromUnitVectors(_zAxis, _ringTangent);
              ring.quaternion.copy(_ringQuat);
              const s = 0.92 + Math.sin(elapsed * 6.5 * labMods.arteryPulseSpeed + idx) * (labMods.arteryTensionScale * 2.4);
              ring.scale.setScalar(s);
            }
          });
          lr.pressureRingMat.opacity = showBpRings
            ? 0.38 + labMods.arteryPressureTint * 0.36
            : 0;

          // Urine protein / ACR foamy leak particles drifting medulla -> pelvis -> upper ureter
          lr.proteinParticles.visible = labMods.proteinLeakActive;
          if (labMods.proteinLeakActive) {
            for (let i = 0; i < lr.proteinSeeds.length; i++) {
              const seed = lr.proteinSeeds[i];
              const pT = (elapsed * seed.speed + seed.phase) % 1;
              if (pT < 0.65) {
                const u = pT / 0.65;
                _dummy.position.lerpVectors(seed.start, _pelvisTarget, u);
                _dummy.position.x += Math.sin(u * Math.PI) * seed.driftX;
              } else {
                const u = (pT - 0.65) / 0.35;
                _dummy.position.lerpVectors(_pelvisTarget, _ureterExit, u);
                _dummy.position.x += Math.sin(elapsed * 4 + i) * 0.025;
              }
              _dummy.scale.setScalar(0.85 + 0.3 * Math.sin(pT * Math.PI));
              _dummy.updateMatrix();
              lr.proteinParticles.setMatrixAt(i, _dummy.matrix);
            }
            lr.proteinParticles.instanceMatrix.needsUpdate = true;
          }

          // Imaging tag highlights
          lr.usSweepGroup.visible = labMods.imagingTag === 'ultrasound';
          if (lr.usSweepGroup.visible) {
            lr.usSweepGroup.position.y = Math.sin(elapsed * 1.4) * 1.15;
          }

          lr.ctGroup.visible = labMods.imagingTag === 'ct_kub';
          if (lr.ctGroup.visible) {
            lr.ctRingMat.opacity = 0.62 + 0.28 * Math.sin(elapsed * 2.8);
          }

          lr.mriGlowMesh.visible = labMods.imagingTag === 'mri';
          if (lr.mriGlowMesh.visible) {
            lr.mriMat.opacity = 0.14 + 0.07 * Math.sin(elapsed * 2.2);
          }

          lr.cultureGlowMesh.visible = labMods.imagingTag === 'urine_culture';
          if (lr.cultureGlowMesh.visible) {
            lr.cultureMat.opacity = 0.3 + 0.16 * Math.sin(elapsed * 3.1);
          }
        }
      }

      updateFlowParticles(elapsed, speedScale, curLayers.bloodVessels !== 'hide');
    }

    function updateLabelProjections() {
      const {
        moduleId: mId,
        step: st,
        labelsVisible: show,
        layersDrawerOpen: drawerOpen,
        proceduresDrawerOpen: procDrawerOpen,
        activeProcedureId: procId,
        labDrawerOpen: rightDrawerOpen,
      } = stateRef.current;
      if (!show || procId || !containerEl) return;

      const w = containerEl.clientWidth || 800;
      const h = containerEl.clientHeight || 560;
      const isCompact = w < 640;
      const activeLabels = getVisibleLabelsForState(mId, st);

      const boxW = isCompact ? 26 : 162;
      const boxH = isCompact ? 26 : 46;
      const minGap = 10;
      const topBound = 68;
      const bottomBound = h - (isCompact ? 185 : 138) - boxH;

      interface ProjectedEntry {
        lbl: AnatomyLabel;
        btn: HTMLButtonElement;
        poly: SVGPolylineElement;
        dot: SVGCircleElement;
        dotX: number;
        dotY: number;
        cardX: number;
        cardY: number;
        alignRight: boolean;
      }

      const leftGroup: ProjectedEntry[] = [];
      const rightGroup: ProjectedEntry[] = [];

      activeLabels.forEach((lbl) => {
        const btn = labelRefs.current.get(lbl.id);
        const poly = lineRefs.current.get(lbl.id);
        const dot = dotRefs.current.get(lbl.id);
        if (!btn || !poly || !dot) return;

        // Auto-hide left callouts behind Peel Layers or Treatments drawer, right callouts behind Lab Simulator drawer (all on compact mobile)
        const hiddenByLeft = (drawerOpen || procDrawerOpen) && (isCompact || lbl.side === 'left');
        const hiddenByRight = rightDrawerOpen && (isCompact || lbl.side === 'right');
        if (hiddenByLeft || hiddenByRight) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          poly.style.opacity = '0';
          dot.style.opacity = '0';
          return;
        }
        btn.style.pointerEvents = 'auto';

        _vec3.set(
          lbl.position[0] * animState.kidneyScale,
          lbl.position[1] * animState.kidneyScale + rig.root.position.y,
          lbl.position[2] * animState.kidneyScale,
        );
        _vec3.project(camera);

        if (_vec3.z > 1) {
          btn.style.opacity = '0';
          poly.style.opacity = '0';
          dot.style.opacity = '0';
          return;
        }

        const anchorX = (_vec3.x * 0.5 + 0.5) * w;
        const anchorY = (-_vec3.y * 0.5 + 0.5) * h;

        const layout = computeLeaderLabelLayout({
          anchorX,
          anchorY,
          side: lbl.side,
          viewportWidth: w,
          viewportHeight: h,
          boxWidth: boxW,
          boxHeight: boxH,
        });

        const entry: ProjectedEntry = {
          lbl,
          btn,
          poly,
          dot,
          dotX: layout.dotX,
          dotY: layout.dotY,
          cardX: isCompact ? layout.dotX - 13 : layout.cardX,
          cardY: isCompact ? layout.dotY - 13 : layout.cardY,
          alignRight: layout.alignRight,
        };

        if (layout.alignRight) rightGroup.push(entry);
        else leftGroup.push(entry);
      });

      // Vertical de-overlap pass for desktop angled leader cards so zero cards ever collide
      const resolveSide = (list: ProjectedEntry[], isRight: boolean) => {
        if (isCompact) return;
        list.sort((a, b) => a.dotY - b.dotY);
        const sideTopBound =
          isRight && stateRef.current.specialistCardVisible
            ? stateRef.current.specialistShiftDown
              ? 282
              : 242
            : topBound;
        const laneX = isRight
          ? Math.min(w - boxW - 22, Math.max(w * 0.64, ...list.map((e) => e.dotX + 56)))
          : Math.max(22, Math.min(w * 0.36 - boxW, ...list.map((e) => e.dotX - 56 - boxW)));

        for (let i = 0; i < list.length; i++) {
          let y = Math.max(sideTopBound, Math.min(bottomBound, list[i].dotY - boxH * 0.5));
          if (i > 0 && y < list[i - 1].cardY + boxH + minGap) {
            y = list[i - 1].cardY + boxH + minGap;
          }
          list[i].cardY = y;
          list[i].cardX = laneX;
        }
        // Pull back up gently if the bottom-most label crossed bottomBound
        for (let i = list.length - 1; i >= 0; i--) {
          if (list[i].cardY > bottomBound) {
            list[i].cardY = bottomBound;
          }
          if (i > 0 && list[i - 1].cardY + boxH + minGap > list[i].cardY) {
            list[i - 1].cardY = Math.max(sideTopBound, list[i].cardY - boxH - minGap);
          }
        }
      };

      resolveSide(leftGroup, false);
      resolveSide(rightGroup, true);

      const renderEntry = (e: ProjectedEntry) => {
        e.btn.style.opacity = '1';
        e.btn.style.transform = `translate3d(${Math.round(e.cardX)}px, ${Math.round(e.cardY)}px, 0)`;

        e.dot.setAttribute('cx', e.dotX.toFixed(1));
        e.dot.setAttribute('cy', e.dotY.toFixed(1));
        e.dot.style.opacity = isCompact ? '0' : '1';

        if (isCompact) {
          e.poly.style.opacity = '0';
          return;
        }

        const lineEndX = e.alignRight ? e.cardX : e.cardX + boxW;
        const lineEndY = e.cardY + boxH * 0.5;
        const elbowX = e.alignRight ? lineEndX - 24 : lineEndX + 24;
        e.poly.setAttribute(
          'points',
          `${e.dotX.toFixed(1)},${e.dotY.toFixed(1)} ${elbowX.toFixed(1)},${lineEndY.toFixed(1)} ${lineEndX.toFixed(1)},${lineEndY.toFixed(1)}`,
        );
        e.poly.style.opacity = '1';
      };

      leftGroup.forEach(renderEntry);
      rightGroup.forEach(renderEntry);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      animState.elapsed += dt;

      if (transitionRef.current.active) {
        const lambda = isSoftwareGl ? 18 : 5.5;
        _targetPos.copy(transitionRef.current.camPos);
        _targetLook.copy(transitionRef.current.camTarget);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, dt);
        if (camera.position.distanceTo(_targetPos) < 0.025) {
          transitionRef.current.active = false;
        }
      }

      controls.update();
      updateModuleVisuals(animState.elapsed, dt);
      macroRig.update(animState.elapsed, dt, {
        visible: stateRef.current.macroVisible,
        subLayers: stateRef.current.macroSubLayers,
        activePhysiologyId: stateRef.current.activePhysiologyId,
        activeHotspotId: stateRef.current.activeMacroHotspotId,
      });
      renderer.render(scene, camera);
      updateLabelProjections();

      // Update projected positions of clickable 3D macro hotspot dots
      if (stateRef.current.macroVisible && containerEl) {
        const mw = containerEl.clientWidth || 800;
        const mh = containerEl.clientHeight || 560;
        MACRO_HOTSPOTS.forEach((hs) => {
          const el = macroHotspotRefs.current.get(hs.id);
          if (!el) return;
          const layerOn =
            hs.id === 'macro_pain_arc'
              ? stateRef.current.macroSubLayers.nerves &&
                stateRef.current.macroSubLayers.referredPainMap
              : stateRef.current.macroSubLayers[hs.layerId];
          if (!layerOn) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            return;
          }
          _vec3.set(hs.position[0], hs.position[1], hs.position[2]);
          rig.root.localToWorld(_vec3);
          _vec3.project(camera);
          if (_vec3.z > 1) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            return;
          }
          const px = (_vec3.x * 0.5 + 0.5) * mw;
          const py = (-_vec3.y * 0.5 + 0.5) * mh;
          el.style.pointerEvents = 'auto';
          el.style.opacity = '1';
          el.style.transform = `translate3d(${Math.round(px - 11)}px, ${Math.round(py - 11)}px, 0)`;
        });
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      if (cameraTargetGetterRef) cameraTargetGetterRef.current = null;
      controls.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      macroRig.dispose();
      rig.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      mountEl.innerHTML = '';
      rigRef.current = null;
    };
  }, []);

  if (webglError) {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center bg-[#e6eef7] px-6 text-center"
        data-testid="webgl-fallback"
      >
        <div className="max-w-sm rounded-xl border border-[#0f2138]/15 bg-white p-6 shadow-sm">
          <p className="text-base font-semibold text-[#0f2138]">Interactive 3D view paused</p>
          <p className="mt-2 text-sm leading-relaxed text-[#475b75]">
            Your browser could not start the 3D display. You can still browse all four step-by-step
            guides, starting fees, and patient questions below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full select-none overflow-hidden">
      {/* Dedicated WebGL canvas container isolated from React HUD siblings */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        data-testid="kidney-canvas-mount"
      />

      {/* Angled SVG leader lines anchored directly to real 3D tissue surfaces */}
      {labelsVisible && !activeProcedureId && !macroVisible && (
        <svg
          ref={svgOverlayRef}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-hidden"
          aria-hidden="true"
        >
          {visibleLabels.map((lbl) => {
            const isSelected = selectedLabelId === lbl.id;
            return (
              <g key={lbl.id}>
                <polyline
                  ref={(el) => {
                    if (el) lineRefs.current.set(lbl.id, el);
                    else lineRefs.current.delete(lbl.id);
                  }}
                  fill="none"
                  stroke={isSelected ? '#0284c7' : 'rgba(15, 33, 56, 0.48)'}
                  strokeWidth={isSelected ? 1.9 : 1.2}
                  points="0,0 0,0 0,0"
                  style={{ opacity: 0, transition: 'stroke 150ms ease' }}
                />
                <circle
                  ref={(el) => {
                    if (el) dotRefs.current.set(lbl.id, el);
                    else dotRefs.current.delete(lbl.id);
                  }}
                  r={isSelected ? 5 : 3.8}
                  fill={isSelected ? '#0284c7' : '#0f2138'}
                  stroke="#ffffff"
                  strokeWidth={1.7}
                  cx={0}
                  cy={0}
                  style={{ opacity: 0 }}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Tappable 3D label cards on desktop / clean anchor dots on mobile */}
      {labelsVisible && !activeProcedureId && !macroVisible && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {visibleLabels.map((lbl) => {
            const isSelected = selectedLabelId === lbl.id;
            return (
              <button
                key={lbl.id}
                type="button"
                ref={(el) => {
                  if (el) labelRefs.current.set(lbl.id, el);
                  else labelRefs.current.delete(lbl.id);
                }}
                onClick={() => onSelectLabel(isSelected ? null : lbl)}
                style={{ opacity: 0, transform: 'translate3d(0px, 0px, 0)' }}
                className={`pointer-events-auto absolute left-0 top-0 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 shadow-sm transition-colors sm:block sm:h-auto sm:w-[162px] sm:rounded-md sm:border sm:px-2.5 sm:py-1.5 sm:text-left ${
                  isSelected
                    ? 'border-white bg-[#0284c7] text-white sm:border-[#0284c7] sm:bg-[#f0f8ff]/95 sm:text-[#0f2138]'
                    : 'border-white bg-[#0f2138] text-[#0f2138] hover:bg-[#0284c7] sm:border-[#0f2138]/16 sm:bg-white/92 sm:hover:border-[#0284c7]/70 sm:hover:bg-[#f7fbff]'
                }`}
                aria-label={`Inspect ${lbl.name}: ${lbl.shortNote}`}
              >
                <span className="hidden truncate text-xs font-semibold leading-tight sm:block">
                  {lbl.name}
                </span>
                <span className="mt-0.5 hidden truncate text-[11px] leading-tight text-[#475b75] sm:block">
                  {lbl.shortNote}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Clickable 3D Macro-Anatomy Hotspots when Macro layer is enabled */}
      {macroVisible && onSelectMacroHotspot && (
        <div className="pointer-events-none absolute inset-0 z-[25] overflow-hidden">
          {MACRO_HOTSPOTS.map((hs) => {
            const active = activeMacroHotspotId === hs.id;
            return (
              <button
                key={hs.id}
                type="button"
                data-macro-hotspot={hs.id}
                ref={(el) => {
                  if (el) macroHotspotRefs.current.set(hs.id, el);
                  else macroHotspotRefs.current.delete(hs.id);
                }}
                onClick={() => onSelectMacroHotspot(active ? null : hs)}
                style={{ opacity: 0, transform: 'translate3d(0,0,0)' }}
                title={`${hs.name}: ${hs.shortNote}`}
                aria-label={`Inspect ${hs.name}`}
                className={`pointer-events-auto absolute left-0 top-0 flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 text-[10px] font-bold shadow-md transition-transform hover:scale-110 ${
                  active
                    ? 'border-white bg-[#0284c7] text-white ring-4 ring-[#0284c7]/30'
                    : hs.layerId === 'nerves'
                      ? 'border-white bg-amber-500 text-white'
                      : hs.layerId === 'lymphatics'
                        ? 'border-white bg-emerald-500 text-white'
                        : hs.layerId === 'arterial'
                          ? 'border-white bg-rose-600 text-white'
                          : hs.layerId === 'venous'
                            ? 'border-white bg-blue-600 text-white'
                            : 'border-white bg-teal-600 text-white'
                }`}
              >
                +
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
