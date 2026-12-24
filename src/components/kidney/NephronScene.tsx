"use client";

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Eye, Layers, Sparkles, X } from 'lucide-react';
import { buildNephronRig, NephronRig } from './nephronGeometry';
import { NEPHRON_LABELS } from './nephronData';
import {
  DEFAULT_LAB_STATE,
  getEffectiveUrineAcr,
  LabSimulatorState,
} from './labSimulatorLogic';
import { ModuleId, NephronLabel } from './types';

interface NephronSceneProps {
  moduleId: ModuleId;
  labState?: LabSimulatorState;
  labelsVisible: boolean;
  onExitMicroAnatomy: () => void;
  onMeshClick?: (meshId: string) => void;
  cameraTargetGetterRef?: React.MutableRefObject<(() => [number, number, number]) | null>;
  resetSignal: number;
}

const _vec3 = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _healthyGlom = new THREE.Color(0xcf3848);
const _inflamedGlom = new THREE.Color(0xf59e0b);
const _diabeticGbm = new THREE.Color(0xea580c);
const _healthyGbm = new THREE.Color(0x38bdf8);
const _healthyAff = new THREE.Color(0xd12c3e);
const _highBpAff = new THREE.Color(0xff1f3d);
const _healthyJga = new THREE.Color(0xf59e0b);
const _highBpJga = new THREE.Color(0xff6b00);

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

export const NephronScene: React.FC<NephronSceneProps> = ({
  moduleId,
  labState = DEFAULT_LAB_STATE,
  labelsVisible,
  onExitMicroAnatomy,
  onMeshClick,
  cameraTargetGetterRef,
  resetSignal,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const lineRefs = useRef<Map<string, SVGPolylineElement>>(new Map());
  const dotRefs = useRef<Map<string, SVGCircleElement>>(new Map());
  const [webglError, setWebglError] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState<NephronLabel | null>(null);
  const [showCapillaries, setShowCapillaries] = useState(true);
  const [showPodocytes, setShowPodocytes] = useState(true);
  const [barrierZoom, setBarrierZoom] = useState(false);

  const stateRef = useRef({
    moduleId,
    labState,
    labelsVisible,
    showCapillaries,
    showPodocytes,
    barrierZoom,
    selectedLabelId: selectedLabel?.id ?? null,
    onMeshClick,
  });
  stateRef.current = {
    moduleId,
    labState,
    labelsVisible,
    showCapillaries,
    showPodocytes,
    barrierZoom,
    selectedLabelId: selectedLabel?.id ?? null,
    onMeshClick,
  };

  const isGlomerularPart = (id: string) =>
    id === 'afferent_arteriole' ||
    id === 'efferent_arteriole' ||
    id === 'glomerulus_capillaries' ||
    id === 'bowmans_capsule' ||
    id === 'podocyte_slit_barrier' ||
    id === 'juxtaglomerular_apparatus';

  const transitionRef = useRef({
    active: true,
    camPos: new THREE.Vector3(0.05, 0.25, 7.6),
    camTarget: new THREE.Vector3(0.05, -0.1, 0),
  });

  useEffect(() => {
    const w = containerRef.current?.clientWidth || 1200;
    const isPortrait = w < 640;
    const boost = isPortrait ? 1.55 : 1.0;

    if (barrierZoom) {
      transitionRef.current.camPos.set(-1.12, 1.02, 2.75 * boost);
      transitionRef.current.camTarget.set(-1.05, 0.98, 0.08);
    } else {
      transitionRef.current.camPos.set(0.08, 0.22, 7.5 * boost);
      transitionRef.current.camTarget.set(0.05, -0.12, 0);
    }
    transitionRef.current.active = true;
  }, [barrierZoom, resetSignal]);

  useEffect(() => {
    const containerEl = containerRef.current;
    const mountEl = mountRef.current;
    if (!containerEl || !mountEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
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
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    const w = containerEl.clientWidth || 900;
    const h = containerEl.clientHeight || 560;
    renderer.setSize(w, h);
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf2fb);
    scene.fog = new THREE.FogExp2(0xeaf2fb, 0.025);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 40);
    camera.position.set(0.08, 0.22, w < 640 ? 11.4 : 7.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.0;
    controls.maxDistance = 14.5;
    controls.target.set(0.05, -0.12, 0);
    controls.addEventListener('start', () => {
      transitionRef.current.active = false;
    });

    scene.add(new THREE.HemisphereLight(0xf6f9ff, 0x5c7288, 0.72));
    const key = new THREE.DirectionalLight(0xfff8ef, 1.65);
    key.position.set(4, 5, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xc2ddff, 0.75);
    fill.position.set(-5, 2, 4);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 0.9);
    rim.position.set(-1, 3, -5);
    scene.add(rim);

    const rig: NephronRig = buildNephronRig();
    scene.add(rig.root);
    if (cameraTargetGetterRef) {
      cameraTargetGetterRef.current = () => [
        controls.target.x,
        controls.target.y,
        controls.target.z,
      ];
    }

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;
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
        let cur: THREE.Object3D | null = visibleHit.object;
        let resolved: string | null = null;
        while (cur && cur !== rig.root) {
          if (cur.name && cur.name !== 'nephron_root') {
            if (cur.name.startsWith('jg_cells_')) {
              resolved = 'juxtaglomerular_apparatus';
              break;
            }
            if (cur.name.startsWith('macula_densa_')) {
              resolved = 'juxtaglomerular_apparatus';
              break;
            }
            resolved = cur.name;
            break;
          }
          cur = cur.parent;
        }
        cb(resolved ?? 'glomerulus_capillaries');
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const rw = containerEl.clientWidth || 800;
      const rh = containerEl.clientHeight || 560;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    });
    resizeObserver.observe(containerEl);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function updateVisuals(dt: number) {
      const st = stateRef.current;
      const acr = getEffectiveUrineAcr(st.labState);
      const proteinLeak = acr >= 30 || st.labState.proteinuria === 'elevated';
      const isDiabetic = st.labState.hba1c === 'diabetes';
      const isHighBp = st.labState.bloodPressure === 'high';
      const isGlomerulo = st.moduleId === 'glomerulo';

      rig.capillaryNetGroup.visible = st.showCapillaries;
      rig.podocyteGroup.visible = st.showPodocytes;
      rig.root.position.y = Math.sin(elapsed * 1.1) * 0.03;

      const lerpK = Math.min(1, dt * 6);
      // Glomerulonephritis -> inflamed amber tint
      rig.materials.glomerulus.color.lerp(
        isGlomerulo ? _inflamedGlom : _healthyGlom,
        lerpK,
      );
      rig.materials.glomerulus.emissiveIntensity = isGlomerulo
        ? 0.45 + 0.25 * Math.sin(elapsed * 3.4)
        : 0.14;

      // Diabetic HbA1c >= 6.5% -> thicken & highlight GBM ring
      const targetGbmScale = isDiabetic ? 1.1 : 1.0;
      rig.gbmRingMesh.scale.setScalar(
        THREE.MathUtils.damp(rig.gbmRingMesh.scale.x, targetGbmScale, 5, dt),
      );
      rig.materials.gbmRing.color.lerp(isDiabetic ? _diabeticGbm : _healthyGbm, lerpK);
      rig.materials.gbmRing.emissiveIntensity = isDiabetic
        ? 0.65 + 0.25 * Math.sin(elapsed * 2.8)
        : 0.32;

      // High BP >= 140/90 -> highlight JGA & pulse afferent arteriole faster
      const pulseSpeed = isHighBp ? 6.8 : st.labState.bloodPressure === 'elevated' ? 4.4 : 2.6;
      const bpPulse = 0.5 + 0.5 * Math.sin(elapsed * pulseSpeed);
      rig.materials.afferent.color.lerp(
        isHighBp ? _highBpAff : _healthyAff,
        lerpK * (0.4 + 0.5 * bpPulse),
      );
      rig.afferentMesh.scale.y = 1 + (isHighBp ? 0.08 : 0.02) * bpPulse;
      rig.materials.jga.color.lerp(isHighBp ? _highBpJga : _healthyJga, lerpK);
      rig.materials.jga.emissiveIntensity = isHighBp ? 0.8 + 0.45 * bpPulse : 0.38;
      rig.jgaGroup.scale.setScalar(isHighBp ? 1.08 + 0.06 * bpPulse : 1.0);

      // Blood cell flow inside afferent -> glomerulus -> efferent
      for (let i = 0; i < rig.bloodFlowParticles.count; i++) {
        const t = (elapsed * (isHighBp ? 0.55 : 0.34) + i / rig.bloodFlowParticles.count) % 1;
        if (t < 0.25) rig.afferentCurve.getPointAt(t / 0.25, _dummy.position);
        else if (t < 0.72) rig.glomerulusCurve.getPointAt((t - 0.25) / 0.47, _dummy.position);
        else rig.efferentCurve.getPointAt((t - 0.72) / 0.28, _dummy.position);
        _dummy.scale.setScalar(0.95);
        _dummy.updateMatrix();
        rig.bloodFlowParticles.setMatrixAt(i, _dummy.matrix);
      }
      rig.bloodFlowParticles.instanceMatrix.needsUpdate = true;

      // Amber glowing protein particles leaking through podocyte slit barrier when ACR elevated
      rig.proteinLeakParticles.visible = proteinLeak;
      if (proteinLeak) {
        const severity = acr > 300 ? 1.0 : 0.68;
        for (let i = 0; i < rig.proteinSeeds.length; i++) {
          const s = rig.proteinSeeds[i];
          const p = (elapsed * s.speed + s.phase) % 1;
          const r = s.radius + p * 0.48;
          _dummy.position.set(
            -1.02 + Math.cos(s.angle + elapsed * 0.4) * r + p * 0.34,
            1.0 + Math.sin(s.angle) * r * 0.78 - p * 0.14,
            0.22 + Math.sin(s.angle * 2) * 0.12,
          );
          _dummy.scale.setScalar((0.8 + 0.45 * Math.sin(p * Math.PI)) * severity);
          _dummy.updateMatrix();
          rig.proteinLeakParticles.setMatrixAt(i, _dummy.matrix);
        }
        rig.proteinLeakParticles.instanceMatrix.needsUpdate = true;
      }
    }

    function updateLabels() {
      const show = stateRef.current.labelsVisible;
      const rw = containerEl?.clientWidth || 800;
      const rh = containerEl?.clientHeight || 560;
      const isCompact = rw < 640;

      if (!show) return;

      const cardW = 172;
      const cardH = 44;
      const minGap = 50;
      const topBound = 68;
      const bottomBound = rh - 76 - cardH;

      const leftItems: Array<{
        lbl: NephronLabel;
        dotX: number;
        dotY: number;
        cardX: number;
        cardY: number;
      }> = [];
      const rightItems: Array<{
        lbl: NephronLabel;
        dotX: number;
        dotY: number;
        cardX: number;
        cardY: number;
      }> = [];

      const hideEntry = (id: string) => {
        const btn = labelRefs.current.get(id);
        const poly = lineRefs.current.get(id);
        const dot = dotRefs.current.get(id);
        if (btn) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
        }
        if (poly) poly.style.opacity = '0';
        if (dot) dot.style.opacity = '0';
      };

      NEPHRON_LABELS.forEach((lbl) => {
        const glomerularOnly = stateRef.current.barrierZoom;
        const hideForDetail =
          !isCompact &&
          stateRef.current.selectedLabelId !== null &&
          lbl.side === 'right' &&
          lbl.id !== stateRef.current.selectedLabelId;

        if ((glomerularOnly && !isGlomerularPart(lbl.id)) || hideForDetail) {
          hideEntry(lbl.id);
          return;
        }

        _vec3.set(lbl.position[0], lbl.position[1] + rig.root.position.y, lbl.position[2]);
        _vec3.project(camera);
        if (_vec3.z > 1) {
          hideEntry(lbl.id);
          return;
        }

        const dotX = (_vec3.x * 0.5 + 0.5) * rw;
        const dotY = (-_vec3.y * 0.5 + 0.5) * rh;

        if (isCompact) {
          const btn = labelRefs.current.get(lbl.id);
          const poly = lineRefs.current.get(lbl.id);
          const dot = dotRefs.current.get(lbl.id);
          if (btn) {
            btn.style.pointerEvents = 'auto';
            btn.style.opacity = '1';
            btn.style.transform = `translate3d(${Math.round(dotX - 9)}px, ${Math.round(dotY - 9)}px, 0)`;
          }
          if (poly) poly.style.opacity = '0';
          if (dot) dot.style.opacity = '0';
          return;
        }

        const isRight = lbl.side === 'right';
        const cardX = isRight ? rw - cardW - 18 : 18;
        const cardY = Math.max(topBound, Math.min(bottomBound, dotY - cardH / 2));
        const item = { lbl, dotX, dotY, cardX, cardY };
        if (isRight) rightItems.push(item);
        else leftItems.push(item);
      });

      if (isCompact) return;

      const resolveColumn = (items: typeof leftItems) => {
        if (items.length === 0) return;
        items.sort((a, b) => a.cardY - b.cardY);
        for (let i = 1; i < items.length; i++) {
          if (items[i].cardY < items[i - 1].cardY + minGap) {
            items[i].cardY = items[i - 1].cardY + minGap;
          }
        }
        const overflow = items[items.length - 1].cardY - bottomBound;
        if (overflow > 0) {
          for (let i = items.length - 1; i >= 0; i--) {
            items[i].cardY = Math.max(topBound, items[i].cardY - overflow);
            if (i < items.length - 1 && items[i].cardY > items[i + 1].cardY - minGap) {
              items[i].cardY = Math.max(topBound, items[i + 1].cardY - minGap);
            }
          }
        }
        items.forEach(({ lbl, dotX, dotY, cardX, cardY }) => {
          const btn = labelRefs.current.get(lbl.id);
          const poly = lineRefs.current.get(lbl.id);
          const dot = dotRefs.current.get(lbl.id);
          if (!btn || !poly || !dot) return;

          btn.style.pointerEvents = 'auto';
          btn.style.opacity = '1';
          btn.style.transform = `translate3d(${Math.round(cardX)}px, ${Math.round(cardY)}px, 0)`;

          dot.setAttribute('cx', dotX.toFixed(1));
          dot.setAttribute('cy', dotY.toFixed(1));
          dot.style.opacity = '1';

          const endX = lbl.side === 'right' ? cardX : cardX + cardW;
          const endY = cardY + cardH / 2;
          const elbowX =
            lbl.side === 'right'
              ? Math.max(endX - 24, (dotX + endX) / 2)
              : Math.min(endX + 24, (dotX + endX) / 2);
          poly.setAttribute(
            'points',
            `${dotX.toFixed(1)},${dotY.toFixed(1)} ${elbowX.toFixed(1)},${endY.toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)}`,
          );
          poly.style.opacity = '1';
        });
      };

      resolveColumn(leftItems);
      resolveColumn(rightItems);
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
        if (status === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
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
      elapsed += dt;

      if (transitionRef.current.active) {
        const lambda = isSoftwareGl ? 18 : 5.5;
        camera.position.lerp(transitionRef.current.camPos, 1 - Math.exp(-lambda * dt));
        controls.target.lerp(transitionRef.current.camTarget, 1 - Math.exp(-lambda * dt));
        if (camera.position.distanceTo(transitionRef.current.camPos) < 0.03) {
          transitionRef.current.active = false;
        }
      }

      controls.update();
      updateVisuals(dt);
      renderer.render(scene, camera);
      updateLabels();

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      if (cameraTargetGetterRef) cameraTargetGetterRef.current = null;
      controls.dispose();
      rig.dispose();
      envTex.dispose();
      renderer.dispose();
      mountEl.innerHTML = '';
    };
  }, []);

  if (webglError) {
    return (
      <div
        className="flex h-full w-full items-center justify-center bg-[#eaf2fb] p-6 text-center"
        data-testid="nephron-webgl-fallback"
      >
        <p className="max-w-sm rounded-xl border border-[#0f2138]/14 bg-white p-5 text-sm text-[#475b75] shadow-sm">
          Micro-Anatomy 3D view is unavailable in this browser.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="nephron-scene"
      className="relative h-full w-full select-none overflow-hidden"
    >
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* SVG Leader Lines */}
      {labelsVisible && (
        <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full" aria-hidden="true">
          {NEPHRON_LABELS.map((lbl) => {
            const active = selectedLabel?.id === lbl.id;
            const hiddenForBarrier = barrierZoom && !isGlomerularPart(lbl.id);
            const hiddenForDetail =
              selectedLabel !== null && lbl.side === 'right' && lbl.id !== selectedLabel.id;
            return (
              <g key={lbl.id} className={hiddenForBarrier || hiddenForDetail ? 'hidden' : ''}>
                <polyline
                  ref={(el) => {
                    if (el) lineRefs.current.set(lbl.id, el);
                    else lineRefs.current.delete(lbl.id);
                  }}
                  fill="none"
                  stroke={active ? '#0284c7' : 'rgba(15, 33, 56, 0.42)'}
                  strokeWidth={active ? 1.8 : 1.1}
                  points="0,0 0,0 0,0"
                  style={{ opacity: 0 }}
                />
                <circle
                  ref={(el) => {
                    if (el) dotRefs.current.set(lbl.id, el);
                    else dotRefs.current.delete(lbl.id);
                  }}
                  r={active ? 4.8 : 3.5}
                  fill={active ? '#0284c7' : '#0f2138'}
                  stroke="#ffffff"
                  strokeWidth={1.6}
                  style={{ opacity: 0 }}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Interactive Labels */}
      {labelsVisible && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {NEPHRON_LABELS.map((lbl) => {
            const active = selectedLabel?.id === lbl.id;
            const hiddenForBarrier = barrierZoom && !isGlomerularPart(lbl.id);
            const hiddenForDetail =
              selectedLabel !== null && lbl.side === 'right' && lbl.id !== selectedLabel.id;
            return (
              <button
                key={lbl.id}
                type="button"
                data-nephron-label={lbl.id}
                ref={(el) => {
                  if (el) labelRefs.current.set(lbl.id, el);
                  else labelRefs.current.delete(lbl.id);
                }}
                onClick={() => setSelectedLabel(active ? null : lbl)}
                style={{ opacity: 0, transform: 'translate3d(0,0,0)' }}
                className={`pointer-events-auto absolute left-0 top-0 items-center justify-center rounded-full border-2 shadow-sm transition-colors sm:h-auto sm:w-[172px] sm:rounded-md sm:border sm:px-2.5 sm:py-1.5 sm:text-left ${
                  hiddenForBarrier
                    ? 'hidden'
                    : hiddenForDetail
                      ? 'flex h-[18px] w-[18px] sm:hidden'
                      : 'flex h-[18px] w-[18px] sm:block'
                } ${
                  active
                    ? 'border-white bg-[var(--kidney-theme,#0284c7)] text-white sm:border-[var(--kidney-theme,#0284c7)] sm:bg-[#f0f8ff] sm:text-[#0f2138]'
                    : 'border-white bg-[#0f2138] text-[#0f2138] hover:bg-[var(--kidney-theme,#0284c7)] sm:border-[#0f2138]/14 sm:bg-white/92 sm:hover:border-[var(--kidney-theme,#0284c7)]/60'
                }`}
                aria-label={`${lbl.name}: ${lbl.analogy}`}
              >
                <span className="hidden truncate text-[11px] font-semibold leading-tight sm:block">
                  {lbl.name}
                </span>
                <span className="hidden truncate text-[10px] text-[#5a6f8a] sm:block">
                  “{lbl.analogy}”
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Compact Micro-Anatomy Sub-Controls Bar (Filtration Barrier Zoom, Podocytes, Capillaries) */}
      <div className="pointer-events-auto absolute bottom-3 left-3 right-3 z-30 flex flex-wrap items-center justify-center gap-1.5 sm:bottom-4">
        <button
          type="button"
          data-testid="barrier-zoom-btn"
          aria-pressed={barrierZoom}
          onClick={() => setBarrierZoom((z) => !z)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors ${
            barrierZoom
              ? 'border-[var(--kidney-theme,#0284c7)] bg-[var(--kidney-theme,#0284c7)] text-white'
              : 'border-[#0f2138]/14 bg-white/94 text-[#0f2138] hover:border-[var(--kidney-theme,#0284c7)]/60'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{barrierZoom ? 'Full Nephron View' : 'Zoom Filtration Barrier'}</span>
        </button>

        <button
          type="button"
          aria-pressed={showPodocytes}
          onClick={() => setShowPodocytes((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors ${
            showPodocytes
              ? 'border-[#0d9488]/50 bg-[#f0fdfa] text-[#0f766e]'
              : 'border-[#0f2138]/14 bg-white/94 text-[#475b75]'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Podocytes</span>
        </button>

        <button
          type="button"
          aria-pressed={showCapillaries}
          onClick={() => setShowCapillaries((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors ${
            showCapillaries
              ? 'border-[#0284c7]/45 bg-[#f0f8ff] text-[#0369a1]'
              : 'border-[#0f2138]/14 bg-white/94 text-[#475b75]'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Capillary Web</span>
        </button>

        <button
          type="button"
          onClick={onExitMicroAnatomy}
          className="inline-flex items-center gap-1 rounded-lg border border-[#0f2138]/14 bg-white/94 px-2.5 py-1.5 text-xs font-medium text-[#243952] shadow-sm transition-colors hover:bg-white"
        >
          <span>Back to Whole Kidney</span>
        </button>
      </div>

      {/* Selected Nephron Part Plain-English Card */}
      {selectedLabel && (
        <div
          role="region"
          aria-label={`${selectedLabel.name} details`}
          data-testid="nephron-label-card"
          className="pointer-events-auto absolute right-3 top-16 z-40 w-[calc(100%-1.5rem)] max-w-[278px] rounded-xl border border-[var(--kidney-theme,#0284c7)]/40 bg-white/96 p-3.5 shadow-[0_18px_40px_rgba(15,33,56,0.16)] sm:right-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--kidney-theme,#0284c7)]">
                Analogy: “{selectedLabel.analogy}”
              </p>
              <h3 className="text-sm font-semibold text-[#0f2138]">{selectedLabel.name}</h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedLabel(null)}
              aria-label="Close part card"
              className="flex h-6 w-6 items-center justify-center rounded text-[#475b75] hover:bg-[#eef4fa]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#243952]">{selectedLabel.description}</p>
          <p className="mt-2 rounded-md bg-[#f0f7fd] px-2.5 py-1 text-[11px] font-medium text-[#0369a1]">
            Lab test: {selectedLabel.testedBy}
          </p>
        </div>
      )}
    </div>
  );
};
