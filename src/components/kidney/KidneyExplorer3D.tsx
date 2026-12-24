"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Microscope,
  Network,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  X,
} from 'lucide-react';
import { EXPLORER_MODULES } from './kidneyData';
import {
  advanceStoryStep,
  getModuleById,
  getPresetLayers,
  setSingleLayerVisibility,
} from './explorerLogic';
import { resolveAutoPeelLayers } from './autoPeelLogic';
import { KidneyScene } from './KidneyScene';
import { NephronScene } from './NephronScene';
import { ExplorerToolbar } from './ExplorerToolbar';
import { LabSimulatorDrawer } from './LabSimulatorDrawer';
import { TreatmentsDrawer } from './TreatmentsDrawer';
import { ClinicalGuideDrawer } from './ClinicalGuideDrawer';
import { ClinicalDepthPanel } from './ClinicalDepthPanel';
import { RecommendedSpecialistCard } from './RecommendedSpecialistCard';
import {
  DEFAULT_MACRO_SUBLAYERS,
  MACRO_ANATOMY_DATA,
  MacroHotspot,
  MacroSubLayerVisibility,
} from '../../data/macroAnatomy';
import {
  KIDNEY_PHYSIOLOGY_DATA,
  PhysiologyMechanismId,
} from '../../data/kidneyPhysiology';
import { KIDNEY_MEDS_AND_DIAGNOSTICS_DATA } from '../../data/kidneyMedsAndDiagnostics';
import { KIDNEY_ONTOLOGY_REGISTRY } from '../../data/kidneyOntologyRegistry';
import { KIDNEY_DIET_TIERS_DATA } from '../../data/kidneyDietTiers';
import {
  clampNumber,
  DEFAULT_LAB_STATE,
  LabPresetConfig,
} from './labSimulatorLogic';
import { getProcedureById } from './proceduresData';
import {
  parseDeepLinkParams,
  resolveAnatomyLabelMatch,
  resolveValidModuleId,
  resolveValidProcedureId,
} from './deepLinkLogic';
import {
  buildBookingContext,
  detectActiveLabMarker,
  matchRecommendedDoctor,
} from './specialtyLogic';
import {
  AblationMode,
  AnatomyLabel,
  ExplorerViewMode,
  KidneyExplorer3DProps,
  LabSimulatorState,
  LayerKey,
  LayerState,
  LayerVisibility,
  ModuleId,
  OneCerebroKidneyAiApi,
  ProcedureId,
  ViewPresetId,
} from './types';

export const KidneyExplorer3D: React.FC<KidneyExplorer3DProps> = ({
  doctors,
  labServices,
  initialDiseaseId,
  initialProcedureId,
  themeColor = '#0284c7',
  onBookDoctor,
  onBookLabTest,
  showFees = true,
  syncUrlParams = true,
  readUrlDeepLinks = true,
  initialScale,
  initialLayers,
  initialLabPatch,
  fullViewportStage = false,
  hideLabels = false,
  onMeshClick,
  cameraTargetGetterRef,
  onExplorerStateChange,
  className = '',
}) => {
  const initialDeepLink = useMemo(() => {
    if (!readUrlDeepLinks || typeof window === 'undefined') return {};
    return parseDeepLinkParams(window.location.search);
  }, [readUrlDeepLinks]);

  const resolvedInitialDisease: ModuleId =
    initialDeepLink.disease ?? resolveValidModuleId(initialDiseaseId) ?? 'healthy';
  const resolvedInitialProcedure: ProcedureId | null =
    initialDeepLink.procedure ?? resolveValidProcedureId(initialProcedureId) ?? null;
  const resolvedInitialScale = initialDeepLink.scale ?? initialScale ?? 'gross';

  const [activeModuleId, setActiveModuleId] = useState<ModuleId>(resolvedInitialDisease);
  const [activeProcedureId, setActiveProcedureId] = useState<ProcedureId | null>(
    resolvedInitialProcedure,
  );
  const [ablationMode, setAblationMode] = useState<AblationMode>(
    () => initialDeepLink.ablationMode ?? 'cryo',
  );
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(
    () => initialDeepLink.step ?? 1,
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [layers, setLayers] = useState<LayerState>(() => {
    if (initialLayers) return { ...initialLayers };
    if (initialDeepLink.cutaway) return getPresetLayers(initialDeepLink.cutaway);
    if (resolvedInitialProcedure) {
      const p = getProcedureById(resolvedInitialProcedure);
      const st = initialDeepLink.step ?? 1;
      return getPresetLayers(p.steps[st - 1].recommendedPreset);
    }
    const mod = getModuleById(resolvedInitialDisease);
    const st = initialDeepLink.step ?? 1;
    return getPresetLayers(mod.steps[st - 1].recommendedPreset);
  });
  const [viewMode, setViewMode] = useState<ExplorerViewMode>(() =>
    resolvedInitialScale === 'micro' ? 'nephron' : 'kidney',
  );
  const [manualLayerOverride, setManualLayerOverride] = useState<boolean>(
    Boolean(initialDeepLink.cutaway || initialLayers),
  );
  const [layersDrawerOpen, setLayersDrawerOpen] = useState(false);
  const [proceduresDrawerOpen, setProceduresDrawerOpen] = useState(false);
  const [labDrawerOpen, setLabDrawerOpen] = useState(false);
  const [clinicalGuideOpen, setClinicalGuideOpen] = useState(false);
  const [depthPanelOpen, setDepthPanelOpen] = useState(false);
  const [macroVisible, setMacroVisible] = useState<boolean>(
    () => resolvedInitialScale === 'macro',
  );
  const [macroSubLayers, setMacroSubLayers] = useState<MacroSubLayerVisibility>(
    DEFAULT_MACRO_SUBLAYERS,
  );
  const [selectedMacroHotspot, setSelectedMacroHotspot] = useState<MacroHotspot | null>(null);
  const [activePhysiologyId, setActivePhysiologyId] = useState<PhysiologyMechanismId | null>(null);
  const [labState, setLabState] = useState<LabSimulatorState>(() => ({
    ...DEFAULT_LAB_STATE,
    ...initialLabPatch,
    ...initialDeepLink.labPatch,
  }));
  const [lastLabMarkerId, setLastLabMarkerId] = useState<string | null>(null);
  const [labelsVisible, setLabelsVisible] = useState(true);
  const [selectedLabel, setSelectedLabel] = useState<AnatomyLabel | null>(() => {
    if (!initialDeepLink.focusPart) return null;
    return resolveAnatomyLabelMatch(initialDeepLink.focusPart);
  });
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const switcherRef = useRef<HTMLDivElement>(null);

  const effectiveLabelsVisible = hideLabels ? false : labelsVisible;

  const activeModule = getModuleById(activeModuleId);
  const activeProcedure = activeProcedureId ? getProcedureById(activeProcedureId) : null;
  const activeSteps = activeProcedure ? activeProcedure.steps : activeModule.steps;
  const activeStepData = activeSteps[currentStep - 1];

  const autoPeel = useMemo(
    () =>
      resolveAutoPeelLayers({
        moduleId: activeModuleId,
        step: currentStep,
        procedureId: activeProcedureId,
        labState,
      }),
    [activeModuleId, currentStep, activeProcedureId, labState],
  );

  useEffect(() => {
    if (manualLayerOverride) return;
    setLayers((prev) => {
      if (
        prev.outerShell === autoPeel.layers.outerShell &&
        prev.filteringTissue === autoPeel.layers.filteringTissue &&
        prev.urineFunnel === autoPeel.layers.urineFunnel &&
        prev.bloodVessels === autoPeel.layers.bloodVessels
      ) {
        return prev;
      }
      return { ...autoPeel.layers };
    });
  }, [autoPeel, manualLayerOverride]);

  useEffect(() => {
    if (!onExplorerStateChange) return;
    onExplorerStateChange({
      disease: activeModuleId,
      procedure: activeProcedureId,
      scale: viewMode === 'nephron' ? 'micro' : macroVisible ? 'macro' : 'gross',
      layers,
      labState,
    });
  }, [
    onExplorerStateChange,
    activeModuleId,
    activeProcedureId,
    viewMode,
    macroVisible,
    layers,
    labState,
  ]);

  const activeLabMarkerId = useMemo(
    () => detectActiveLabMarker(labState, lastLabMarkerId),
    [labState, lastLabMarkerId],
  );

  const { doctor: recommendedDoctor, matchedBy } = useMemo(
    () =>
      matchRecommendedDoctor(doctors, {
        diseaseId: activeModuleId,
        procedureId: activeProcedureId,
        labMarkerId: activeLabMarkerId,
      }),
    [doctors, activeModuleId, activeProcedureId, activeLabMarkerId],
  );

  const showCryoPill =
    viewMode === 'kidney' &&
    activeProcedureId === 'ablation' &&
    !proceduresDrawerOpen &&
    !labDrawerOpen &&
    !clinicalGuideOpen &&
    !depthPanelOpen;

  const showGlomeruloPrompt =
    viewMode === 'kidney' &&
    activeModuleId === 'glomerulo' &&
    !activeProcedureId &&
    !layersDrawerOpen &&
    !proceduresDrawerOpen &&
    !labDrawerOpen &&
    !clinicalGuideOpen &&
    !depthPanelOpen;

  const specialistFloatingVisible =
    viewMode === 'kidney' && !labDrawerOpen && !selectedLabel && !selectedMacroHotspot;

  const handleBookSpecialist = useCallback(() => {
    if (!onBookDoctor) return;
    onBookDoctor(
      recommendedDoctor,
      buildBookingContext({
        diseaseId: activeModuleId,
        procedureId: activeProcedureId,
        labMarkerId: activeLabMarkerId,
      }),
    );
  }, [onBookDoctor, recommendedDoctor, activeModuleId, activeProcedureId, activeLabMarkerId]);

  const handleSelectModule = useCallback((id: ModuleId, btnEl?: HTMLElement | null) => {
    setViewMode('kidney');
    setManualLayerOverride(false);
    setActiveProcedureId(null);
    setActiveModuleId(id);
    setLastLabMarkerId(null);
    setCurrentStep(1);
    setIsPlaying(false);
    setSelectedLabel(null);
    setLayersDrawerOpen(false);
    setProceduresDrawerOpen(false);
    setLabDrawerOpen(false);
    setClinicalGuideOpen(false);
    setResetSignal((n) => n + 1);
    if (btnEl) {
      btnEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, []);

  const handleSelectProcedure = useCallback((id: ProcedureId) => {
    setViewMode('kidney');
    setManualLayerOverride(false);
    setActiveProcedureId(id);
    setCurrentStep(1);
    setIsPlaying(false);
    setSelectedLabel(null);
    setLayersDrawerOpen(false);
    setLabDrawerOpen(false);
    setClinicalGuideOpen(false);
    setResetSignal((n) => n + 1);
  }, []);

  const handleClearProcedure = useCallback(() => {
    setManualLayerOverride(false);
    setActiveProcedureId(null);
    setCurrentStep(1);
    setIsPlaying(false);
    setSelectedLabel(null);
    setClinicalGuideOpen(false);
    setResetSignal((n) => n + 1);
  }, []);

  const handleToggleViewMode = useCallback((mode: ExplorerViewMode) => {
    setViewMode(mode);
    setLayersDrawerOpen(false);
    setProceduresDrawerOpen(false);
    setLabDrawerOpen(false);
    setClinicalGuideOpen(false);
    setDepthPanelOpen(false);
    setSelectedLabel(null);
    setSelectedMacroHotspot(null);
    setResetSignal((n) => n + 1);
  }, []);

  const handleToggleLayersDrawer = useCallback((open: boolean) => {
    setLayersDrawerOpen(open);
    if (open) {
      setProceduresDrawerOpen(false);
      setLabDrawerOpen(false);
      setClinicalGuideOpen(false);
      setDepthPanelOpen(false);
      setSelectedLabel(null);
    }
  }, []);

  const handleToggleProceduresDrawer = useCallback((open: boolean) => {
    setProceduresDrawerOpen(open);
    if (open) {
      setLayersDrawerOpen(false);
      setLabDrawerOpen(false);
      setClinicalGuideOpen(false);
      setDepthPanelOpen(false);
      setSelectedLabel(null);
    }
  }, []);

  const handleToggleLabDrawer = useCallback((open: boolean) => {
    setLabDrawerOpen(open);
    if (open) {
      setLayersDrawerOpen(false);
      setProceduresDrawerOpen(false);
      setClinicalGuideOpen(false);
      setDepthPanelOpen(false);
      setSelectedLabel(null);
    }
  }, []);

  const handleToggleClinicalGuide = useCallback((open: boolean) => {
    setClinicalGuideOpen(open);
    if (open) {
      setLayersDrawerOpen(false);
      setProceduresDrawerOpen(false);
      setLabDrawerOpen(false);
      setDepthPanelOpen(false);
      setSelectedLabel(null);
    }
  }, []);

  const handleLabChange = useCallback((next: LabSimulatorState, markerId?: string) => {
    setLabState(next);
    if (markerId) {
      setLastLabMarkerId(markerId);
    }
  }, []);

  const handleApplyLabPreset = useCallback((preset: LabPresetConfig) => {
    setLabState({ ...preset.state });
    setManualLayerOverride(false);
    if (preset.id === 'diabetic_risk') setLastLabMarkerId('creatinine');
    else if (preset.id === 'acute_stone_colic') setLastLabMarkerId('ct_kub');
    else setLastLabMarkerId(null);

    if (preset.targetModuleId) {
      const step = preset.targetStep ?? 1;
      setActiveProcedureId(null);
      setActiveModuleId(preset.targetModuleId);
      setCurrentStep(step);
      setIsPlaying(false);
      setSelectedLabel(null);
      setResetSignal((n) => n + 1);
    }
  }, []);

  const handleResetLab = useCallback(() => {
    setLabState(DEFAULT_LAB_STATE);
    setLastLabMarkerId(null);
    setManualLayerOverride(false);
  }, []);

  const handleScrollSwitcher = useCallback((direction: 'left' | 'right') => {
    const el = switcherRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'left' ? -280 : 280,
      behavior: 'smooth',
    });
  }, []);

  const handleSelectStep = useCallback((step: 1 | 2 | 3 | 4) => {
    setCurrentStep(step);
    setIsPlaying(false);
    setSelectedLabel(null);
  }, []);

  const handleResetStep = useCallback(() => {
    setManualLayerOverride(false);
    setCurrentStep(1);
    setIsPlaying(false);
    setSelectedLabel(null);
    setResetSignal((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => {
        const next = advanceStoryStep(prev);
        setSelectedLabel(null);
        return next;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeModuleId, activeProcedureId]);

  const handleSelectPreset = useCallback((preset: ViewPresetId) => {
    setManualLayerOverride(true);
    setLayers(getPresetLayers(preset));
  }, []);

  const handleSetLayerVisibility = useCallback((key: LayerKey, visibility: LayerVisibility) => {
    setManualLayerOverride(true);
    setLayers((prev) => setSingleLayerVisibility(prev, key, visibility));
  }, []);

  const handleResetView = useCallback(() => {
    setManualLayerOverride(false);
    setSelectedLabel(null);
    setLayersDrawerOpen(false);
    setProceduresDrawerOpen(false);
    setLabDrawerOpen(false);
    setClinicalGuideOpen(false);
    setResetSignal((n) => n + 1);
  }, []);

  const stateSnapshotRef = useRef({
    activeModuleId,
    activeProcedureId,
    ablationMode,
    currentStep,
    layers,
    labState,
    labelsVisible,
    selectedLabel,
    recommendedDoctor,
    activeLabMarkerId,
  });
  stateSnapshotRef.current = {
    activeModuleId,
    activeProcedureId,
    ablationMode,
    currentStep,
    layers,
    labState,
    labelsVisible,
    selectedLabel,
    recommendedDoctor,
    activeLabMarkerId,
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const syncUrlParam = (mutate: (p: URLSearchParams) => void) => {
      if (!syncUrlParams) return;
      try {
        const url = new URL(window.location.href);
        mutate(url.searchParams);
        window.history.replaceState({}, '', url.toString());
      } catch {
        // Ignore history restriction in sandboxed frames
      }
    };

    const api: OneCerebroKidneyAiApi = {
      focusPart: (partId: string) => {
        const match = resolveAnatomyLabelMatch(partId);
        if (!match) {
          const ontologyNode = KIDNEY_ONTOLOGY_REGISTRY.find(
            (n) => n.meshId.toLowerCase() === partId.trim().toLowerCase(),
          );
          if (ontologyNode) {
            const targetModule = ontologyNode.relatedDiseases[0] ?? 'healthy';
            if (ontologyNode.scale === 'micro') {
              setViewMode('nephron');
              setMacroVisible(false);
            } else if (ontologyNode.scale === 'macro') {
              setViewMode('kidney');
              setMacroVisible(true);
            } else {
              setViewMode('kidney');
              setMacroVisible(false);
            }
            setActiveProcedureId(null);
            setActiveModuleId(targetModule);
            setResetSignal((n) => n + 1);
            syncUrlParam((p) => {
              p.set('disease', targetModule);
              p.set('part', ontologyNode.meshId);
              p.set('scale', ontologyNode.scale);
            });
            return {
              ok: true,
              focusedPart: ontologyNode.meshId,
              moduleId: targetModule,
              step: stateSnapshotRef.current.currentStep,
            };
          }
          return {
            ok: false,
            focusedPart: null,
            moduleId: stateSnapshotRef.current.activeModuleId,
            step: stateSnapshotRef.current.currentStep,
          };
        }
        const targetModule = match.modules[0] ?? 'healthy';
        const targetStep = (match.minStep ? Math.min(4, Math.max(1, match.minStep)) : 2) as
          | 1
          | 2
          | 3
          | 4;
        setViewMode('kidney');
        setManualLayerOverride(false);
        setActiveProcedureId(null);
        setActiveModuleId(targetModule);
        setCurrentStep(targetStep);
        setIsPlaying(false);
        setLayersDrawerOpen(false);
        setProceduresDrawerOpen(false);
        setLabDrawerOpen(false);
        setClinicalGuideOpen(false);
        setLabelsVisible(true);
        setSelectedLabel(match);
        setResetSignal((n) => n + 1);
        syncUrlParam((p) => {
          p.set('disease', targetModule);
          p.set('part', match.id);
          p.set('step', String(targetStep));
          p.delete('procedure');
        });
        return { ok: true, focusedPart: match.id, moduleId: targetModule, step: targetStep };
      },
      setDisease: (moduleId: ModuleId | string, step?: 1 | 2 | 3 | 4) => {
        const valid = resolveValidModuleId(moduleId);
        if (!valid) {
          return {
            ok: false,
            moduleId: stateSnapshotRef.current.activeModuleId,
            step: stateSnapshotRef.current.currentStep,
          };
        }
        const nextStep = (step && step >= 1 && step <= 4 ? step : 1) as 1 | 2 | 3 | 4;
        setViewMode('kidney');
        setManualLayerOverride(false);
        setActiveProcedureId(null);
        setActiveModuleId(valid);
        setLastLabMarkerId(null);
        setCurrentStep(nextStep);
        setIsPlaying(false);
        setSelectedLabel(null);
        setLayersDrawerOpen(false);
        setProceduresDrawerOpen(false);
        setLabDrawerOpen(false);
        setClinicalGuideOpen(false);
        setResetSignal((n) => n + 1);
        syncUrlParam((p) => {
          p.set('disease', valid);
          p.set('step', String(nextStep));
          p.delete('procedure');
          p.delete('part');
        });
        return { ok: true, moduleId: valid, step: nextStep };
      },
      setProcedure: (
        procedureId: ProcedureId | string | null,
        step?: 1 | 2 | 3 | 4,
        mode?: AblationMode,
      ) => {
        if (procedureId === null) {
          handleClearProcedure();
          syncUrlParam((p) => p.delete('procedure'));
          return {
            ok: true,
            procedureId: null,
            step: 1,
            ablationMode: stateSnapshotRef.current.ablationMode,
          };
        }
        const valid = resolveValidProcedureId(procedureId);
        if (!valid) {
          return {
            ok: false,
            procedureId: stateSnapshotRef.current.activeProcedureId,
            step: stateSnapshotRef.current.currentStep,
            ablationMode: stateSnapshotRef.current.ablationMode,
          };
        }
        const nextStep = (step && step >= 1 && step <= 4 ? step : 1) as 1 | 2 | 3 | 4;
        const nextMode =
          mode === 'cryo' || mode === 'rfa' ? mode : stateSnapshotRef.current.ablationMode;
        setViewMode('kidney');
        setManualLayerOverride(false);
        setActiveProcedureId(valid);
        setCurrentStep(nextStep);
        setAblationMode(nextMode);
        setIsPlaying(false);
        setSelectedLabel(null);
        setLayersDrawerOpen(false);
        setLabDrawerOpen(false);
        setClinicalGuideOpen(false);
        setResetSignal((n) => n + 1);
        syncUrlParam((p) => {
          p.set('procedure', valid);
          p.set('step', String(nextStep));
          if (valid === 'ablation') p.set('ablation', nextMode);
          else p.delete('ablation');
        });
        return { ok: true, procedureId: valid, step: nextStep, ablationMode: nextMode };
      },
      setLabValues: (partial: Partial<LabSimulatorState>) => {
        const current = stateSnapshotRef.current.labState;
        const next: LabSimulatorState = {
          creatinine:
            partial.creatinine !== undefined
              ? clampNumber(partial.creatinine, 0.6, 6.0)
              : current.creatinine,
          egfr:
            partial.egfr !== undefined
              ? Math.round(clampNumber(partial.egfr, 10, 120))
              : current.egfr,
          hba1c: partial.hba1c ?? current.hba1c,
          hba1cPercent: partial.hba1cPercent ?? current.hba1cPercent,
          bloodPressure: partial.bloodPressure ?? current.bloodPressure,
          bpSystolic: partial.bpSystolic ?? current.bpSystolic,
          bpDiastolic: partial.bpDiastolic ?? current.bpDiastolic,
          proteinuria: partial.proteinuria ?? current.proteinuria,
          urineAcr: partial.urineAcr ?? current.urineAcr,
          imagingTag: partial.imagingTag !== undefined ? partial.imagingTag : current.imagingTag,
        };
        setLabState(next);
        if (partial.creatinine !== undefined) setLastLabMarkerId('creatinine');
        else if (partial.egfr !== undefined) setLastLabMarkerId('egfr');
        else if (partial.proteinuria !== undefined || partial.urineAcr !== undefined)
          setLastLabMarkerId('urine_acr');
        else if (partial.hba1c !== undefined || partial.hba1cPercent !== undefined)
          setLastLabMarkerId('hba1c');
        else if (partial.imagingTag === 'ultrasound') setLastLabMarkerId('usg_kub');
        else if (partial.imagingTag) setLastLabMarkerId(partial.imagingTag);
        return next;
      },
      toggleCutaway: (mode?: 'toggle' | 'full' | 'inside' | 'blood' | boolean) => {
        const currentShell = stateSnapshotRef.current.layers.outerShell;
        let preset: ViewPresetId = 'inside';
        if (mode === 'full' || mode === false) preset = 'full';
        else if (mode === 'inside' || mode === true) preset = 'inside';
        else if (mode === 'blood') preset = 'blood';
        else preset = currentShell === 'show' ? 'inside' : 'full';
        setManualLayerOverride(true);
        setLayers(getPresetLayers(preset));
        syncUrlParam((p) => p.set('cutaway', preset));
        return preset;
      },
      toggleMacroAnatomy: (visible?: boolean) => {
        let nextVal = false;
        setMacroVisible((prev) => {
          nextVal = visible === undefined ? !prev : visible;
          return nextVal;
        });
        if (visible === false) setSelectedMacroHotspot(null);
        return visible === undefined ? !macroVisible : visible;
      },
      setPhysiologyMechanism: (id: PhysiologyMechanismId | null) => {
        setActivePhysiologyId(id);
        if (id) {
          setViewMode('kidney');
          if (id === 'raas') setMacroVisible(true);
        }
      },
      getClinicalDepthData: () => ({
        macroAnatomy: MACRO_ANATOMY_DATA,
        physiology: KIDNEY_PHYSIOLOGY_DATA,
        medsAndDiagnostics: KIDNEY_MEDS_AND_DIAGNOSTICS_DATA,
        dietTiers: KIDNEY_DIET_TIERS_DATA,
      }),
      getOntologyRegistry: () => KIDNEY_ONTOLOGY_REGISTRY,
      setScale: (scale: 'gross' | 'macro' | 'micro') => {
        if (scale !== 'gross' && scale !== 'macro' && scale !== 'micro') {
          const currentScale: 'gross' | 'macro' | 'micro' =
            viewMode === 'nephron' ? 'micro' : macroVisible ? 'macro' : 'gross';
          return { ok: false, scale: currentScale };
        }
        if (scale === 'micro') {
          setViewMode('nephron');
          setMacroVisible(false);
          setSelectedMacroHotspot(null);
        } else if (scale === 'macro') {
          setViewMode('kidney');
          setMacroVisible(true);
          setSelectedLabel(null);
        } else {
          setViewMode('kidney');
          setMacroVisible(false);
          setSelectedMacroHotspot(null);
        }
        syncUrlParam((p) => p.set('scale', scale));
        return { ok: true, scale };
      },
      resetAll: () => {
        setViewMode('kidney');
        setManualLayerOverride(false);
        setMacroVisible(false);
        setMacroSubLayers(DEFAULT_MACRO_SUBLAYERS);
        setSelectedMacroHotspot(null);
        setActivePhysiologyId(null);
        setDepthPanelOpen(false);
        setActiveProcedureId(null);
        setActiveModuleId('healthy');
        setAblationMode('cryo');
        setCurrentStep(1);
        setIsPlaying(false);
        setLayers(getPresetLayers('full'));
        setLabState(DEFAULT_LAB_STATE);
        setLastLabMarkerId(null);
        setLabelsVisible(true);
        setSelectedLabel(null);
        setLayersDrawerOpen(false);
        setProceduresDrawerOpen(false);
        setLabDrawerOpen(false);
        setClinicalGuideOpen(false);
        setResetSignal((n) => n + 1);
        syncUrlParam((p) => {
          [
            'disease',
            'condition',
            'procedure',
            'treatment',
            'step',
            'ablation',
            'cutaway',
            'part',
            'focus',
            'creatinine',
            'egfr',
            'hba1c',
            'bp',
            'bloodPressure',
            'protein',
            'proteinuria',
            'imaging',
          ].forEach((k) => p.delete(k));
        });
        return { ok: true };
      },
      getCurrentState: () => ({
        disease: stateSnapshotRef.current.activeModuleId,
        procedure: stateSnapshotRef.current.activeProcedureId,
        ablationMode: stateSnapshotRef.current.ablationMode,
        step: stateSnapshotRef.current.currentStep,
        layers: stateSnapshotRef.current.layers,
        labState: stateSnapshotRef.current.labState,
        labelsVisible: stateSnapshotRef.current.labelsVisible,
        scale: viewMode === 'nephron' ? 'micro' : macroVisible ? 'macro' : 'gross',
        macroVisible,
        activePhysiologyId,
        selectedLabelId: stateSnapshotRef.current.selectedLabel?.id ?? null,
        recommendedDoctor: stateSnapshotRef.current.recommendedDoctor,
        activeLabMarkerId: stateSnapshotRef.current.activeLabMarkerId,
        url: window.location.href,
      }),
    };

    window.__ONE_CEREBRO_KIDNEY_AI__ = api;
    return () => {
      if (window.__ONE_CEREBRO_KIDNEY_AI__ === api) {
        delete window.__ONE_CEREBRO_KIDNEY_AI__;
      }
    };
  }, [handleClearProcedure, syncUrlParams]);

  return (
    <div
      style={{ '--kidney-theme': themeColor } as React.CSSProperties}
      data-kidney-explorer="true"
      data-module={activeModuleId}
      data-procedure={activeProcedureId ?? ''}
      data-step={currentStep}
      className={`w-full text-[#0f2138] ${className}`}
    >
      {/* 9-Condition Horizontally Scrollable Top Switcher */}
      <div className="relative flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleScrollSwitcher('left')}
          aria-label="Scroll conditions left"
          className="hidden h-10 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0f2138]/12 bg-white/92 text-[#475b75] shadow-xs transition-colors hover:border-[var(--kidney-theme,#0284c7)]/50 hover:text-[#0f2138] sm:flex"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={switcherRef}
          role="tablist"
          aria-label="Kidney conditions"
          className="flex min-w-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:thin]"
        >
          {EXPLORER_MODULES.map((mod) => {
            const isSelected = !activeProcedureId && mod.id === activeModuleId;
            return (
              <button
                key={mod.id}
                type="button"
                role="tab"
                data-module-tab={mod.id}
                aria-selected={isSelected}
                onClick={(e) => handleSelectModule(mod.id, e.currentTarget)}
                className={`flex min-h-[58px] min-w-[162px] shrink-0 snap-start flex-col items-start justify-between rounded-lg border px-3 py-2 text-left transition-colors sm:min-w-[184px] sm:px-3.5 sm:py-2 ${
                  isSelected
                    ? 'border-[var(--kidney-theme,#0284c7)] bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)] text-[#0f2138] shadow-[0_6px_18px_rgba(2,132,199,0.12)]'
                    : 'border-[#0f2138]/12 bg-white/90 text-[#243952] hover:border-[#0f2138]/28 hover:bg-white'
                }`}
              >
                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="truncate text-xs font-semibold leading-snug sm:text-[13px]">
                    {mod.title}
                  </span>
                  {showFees && (
                    <span
                      className={`shrink-0 font-mono text-[10px] tabular-nums sm:text-[11px] ${
                        isSelected ? 'text-[var(--kidney-theme,#0284c7)]' : 'text-[#475b75]'
                      }`}
                    >
                      {mod.startingFee.replace('From ', '')}
                    </span>
                  )}
                </div>
                <span className="mt-0.5 w-full truncate text-[11px] text-[#475b75]">
                  {mod.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleScrollSwitcher('right')}
          aria-label="Scroll conditions right"
          className="hidden h-10 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0f2138]/12 bg-white/92 text-[#475b75] shadow-xs transition-colors hover:border-[var(--kidney-theme,#0284c7)]/50 hover:text-[#0f2138] sm:flex"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Main 3D Stage Viewport (responsive min-h-[400px] on mobile) */}
      <div
        className={`relative mt-2.5 w-full overflow-hidden rounded-xl border border-[#0f2138]/14 bg-[#e6eef7] shadow-[0_12px_40px_rgba(30,58,95,0.08)] ${
          fullViewportStage
            ? 'h-[600px] min-h-[420px] sm:h-[calc(100svh-146px)] sm:min-h-[580px]'
            : 'h-[560px] min-h-[400px] sm:h-[calc(100svh-215px)] sm:min-h-[545px] sm:max-h-[720px]'
        }`}
      >
        {viewMode === 'nephron' ? (
          <NephronScene
            moduleId={activeModuleId}
            labState={labState}
            labelsVisible={effectiveLabelsVisible}
            onExitMicroAnatomy={() => handleToggleViewMode('kidney')}
            onMeshClick={onMeshClick}
            cameraTargetGetterRef={cameraTargetGetterRef}
            resetSignal={resetSignal}
          />
        ) : (
          <KidneyScene
            moduleId={activeModuleId}
            step={currentStep}
            layers={layers}
            labelsVisible={effectiveLabelsVisible}
            layersDrawerOpen={layersDrawerOpen || clinicalGuideOpen || depthPanelOpen}
            proceduresDrawerOpen={proceduresDrawerOpen}
            activeProcedureId={activeProcedureId}
            ablationMode={ablationMode}
            labState={labState}
            labDrawerOpen={labDrawerOpen}
            specialistCardVisible={specialistFloatingVisible}
            specialistShiftDown={showCryoPill}
            macroVisible={macroVisible}
            macroSubLayers={macroSubLayers}
            activeMacroHotspotId={selectedMacroHotspot?.id ?? null}
            onSelectMacroHotspot={(hs) => {
              setSelectedLabel(null);
              setSelectedMacroHotspot(hs);
            }}
            activePhysiologyId={activePhysiologyId}
            selectedLabelId={selectedLabel?.id ?? null}
            onSelectLabel={(lbl) => {
              setSelectedMacroHotspot(null);
              setSelectedLabel(lbl);
            }}
            onMeshClick={onMeshClick}
            cameraTargetGetterRef={cameraTargetGetterRef}
            resetSignal={resetSignal}
            cameraHint={!manualLayerOverride ? autoPeel.cameraHint : undefined}
          />
        )}

        {/* Minimal Top Control Bar inside 3D stage */}
        <div className="pointer-events-none absolute left-3 right-3 top-3 z-30 flex flex-wrap items-center justify-between gap-1.5 sm:left-4 sm:right-4 sm:top-4 sm:flex-nowrap sm:gap-2">
          <ExplorerToolbar
            layers={layers}
            dropdownOpen={layersDrawerOpen}
            onDropdownOpenChange={handleToggleLayersDrawer}
            onSelectPreset={handleSelectPreset}
            onSetLayerVisibility={handleSetLayerVisibility}
            manualLayerOverride={manualLayerOverride}
            onToggleManualOverride={setManualLayerOverride}
            autoPeelLabel={autoPeel.label}
            viewMode={viewMode}
            onToggleViewMode={handleToggleViewMode}
            macroVisible={macroVisible}
            onToggleMacroVisible={(next) => {
              setMacroVisible(next);
              if (!next) setSelectedMacroHotspot(null);
              else setSelectedLabel(null);
            }}
            labelsVisible={labelsVisible}
            onToggleLabels={() => {
              setLabelsVisible((v) => !v);
              setSelectedLabel(null);
            }}
            onResetView={handleResetView}
          />

          <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:flex-1 sm:gap-2">
            <TreatmentsDrawer
              activeProcedureId={activeProcedureId}
              ablationMode={ablationMode}
              onSelectProcedure={handleSelectProcedure}
              onClearProcedure={handleClearProcedure}
              onChangeAblationMode={setAblationMode}
              open={proceduresDrawerOpen}
              onOpenChange={handleToggleProceduresDrawer}
              showFees={showFees}
            />

            <LabSimulatorDrawer
              labState={labState}
              onChange={handleLabChange}
              onApplyPreset={handleApplyLabPreset}
              onReset={handleResetLab}
              open={labDrawerOpen}
              onOpenChange={handleToggleLabDrawer}
              labServices={labServices}
              onBookLabTest={onBookLabTest}
            />
          </div>
        </div>

        {/* Quick Cryo/RFA switch pill when Ablation is active & drawer closed */}
        {showCryoPill && (
          <div className="pointer-events-auto absolute right-3 top-[104px] z-20 flex items-center gap-1 rounded-lg border border-[#0f2138]/14 bg-white/95 p-1 shadow-sm sm:right-4 sm:top-16">
            <button
              type="button"
              onClick={() => setAblationMode('cryo')}
              aria-pressed={ablationMode === 'cryo'}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                ablationMode === 'cryo'
                  ? 'bg-[var(--kidney-theme,#0284c7)] text-white'
                  : 'text-[#475b75] hover:text-[#0f2138]'
              }`}
            >
              <Snowflake className="h-3 w-3" />
              <span>Cryo</span>
            </button>
            <button
              type="button"
              onClick={() => setAblationMode('rfa')}
              aria-pressed={ablationMode === 'rfa'}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                ablationMode === 'rfa'
                  ? 'bg-amber-500 text-white'
                  : 'text-[#475b75] hover:text-[#0f2138]'
              }`}
            >
              <Flame className="h-3 w-3" />
              <span>RFA</span>
            </button>
          </div>
        )}

        {/* Dynamic Floating Recommended Specialist Card (Desktop) */}
        {specialistFloatingVisible && (
          <RecommendedSpecialistCard
            doctor={recommendedDoctor}
            matchedBy={matchedBy}
            onBookDoctor={onBookDoctor ? handleBookSpecialist : undefined}
            variant="floating"
            shiftDown={showCryoPill}
          />
        )}

        {/* One-tap Glomerulonephritis -> Micro-Anatomy prompt */}
        {showGlomeruloPrompt && (
          <div
            data-testid="glomerulo-nephron-prompt"
            className="pointer-events-auto absolute left-3 top-[104px] z-20 flex flex-wrap items-center gap-2 rounded-xl border border-amber-300/80 bg-white/95 px-3 py-2 text-xs text-[#0f2138] shadow-[0_10px_28px_rgba(15,33,56,0.12)] sm:left-4 sm:top-16"
          >
            <span className="max-w-[210px] text-[11px] leading-snug text-[#334862]">
              Inflamed glomeruli highlighted — zoom into a single nephron to inspect the filter.
            </span>
            <button
              type="button"
              onClick={() => handleToggleViewMode('nephron')}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0d9488] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#0f766e]"
            >
              <Microscope className="h-3.5 w-3.5" />
              <span>Explore Glomerulus</span>
            </button>
          </div>
        )}

        {/* Rich 3-Tab Clinical Content Drawer */}
        <ClinicalGuideDrawer
          open={viewMode === 'kidney' && clinicalGuideOpen}
          onClose={() => setClinicalGuideOpen(false)}
          moduleId={activeModuleId}
          procedureId={activeProcedureId}
          steps={activeSteps}
          currentStep={currentStep}
          onSelectStep={handleSelectStep}
        />

        {/* Clinical Depth & Care Guide 4-Module Panel */}
        <ClinicalDepthPanel
          open={viewMode === 'kidney' && depthPanelOpen}
          onClose={() => setDepthPanelOpen(false)}
          macroVisible={macroVisible}
          onToggleMacroVisible={(next) => {
            setMacroVisible(next);
            if (!next) setSelectedMacroHotspot(null);
            else setSelectedLabel(null);
          }}
          macroSubLayers={macroSubLayers}
          onChangeMacroSubLayers={setMacroSubLayers}
          activeHotspotId={selectedMacroHotspot?.id ?? null}
          onSelectHotspot={(id) => {
            if (!id) setSelectedMacroHotspot(null);
            else {
              const hs = MACRO_ANATOMY_DATA.hotspots.find((h) => h.id === id) ?? null;
              setSelectedLabel(null);
              setSelectedMacroHotspot(hs);
            }
          }}
          activePhysiologyId={activePhysiologyId}
          onSelectPhysiology={(id) => {
            setActivePhysiologyId(id);
            if (id === 'raas') setMacroVisible(true);
          }}
        />

        {/* Plain-English Card when any 3D Macro Hotspot is tapped */}
        {viewMode === 'kidney' && macroVisible && selectedMacroHotspot && !labDrawerOpen && (
          <div
            role="region"
            aria-label={`${selectedMacroHotspot.name} details`}
            data-testid="macro-hotspot-card"
            className="absolute right-3 top-16 z-30 w-[calc(100%-1.5rem)] max-w-[290px] rounded-xl border border-[var(--kidney-theme,#0284c7)]/40 bg-white/96 p-4 shadow-[0_18px_40px_rgba(15,33,56,0.16)] sm:right-4 sm:top-16"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#0f2138]">
                  {selectedMacroHotspot.name}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[var(--kidney-theme,#0284c7)]">
                  {selectedMacroHotspot.shortNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMacroHotspot(null)}
                aria-label="Close macro hotspot card"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#475b75] transition-colors hover:bg-[#f0f6fc] hover:text-[#0f2138]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#243952]">
              {selectedMacroHotspot.detail}
            </p>
            <p className="mt-2 rounded-md bg-[#f0f7fd] px-2.5 py-1 text-[11px] font-medium text-[#0369a1]">
              {selectedMacroHotspot.clinicalRelevance}
            </p>
          </div>
        )}

        {/* Tiny Plain-English Card when any 3D label is tapped */}
        {viewMode === 'kidney' && selectedLabel && !labDrawerOpen && (
          <div
            role="region"
            aria-label={`${selectedLabel.name} details`}
            className="absolute right-3 top-16 z-30 w-[calc(100%-1.5rem)] max-w-[280px] rounded-xl border border-[var(--kidney-theme,#0284c7)]/40 bg-white/96 p-4 shadow-[0_18px_40px_rgba(15,33,56,0.16)] sm:right-4 sm:top-16"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0f2138]">{selectedLabel.name}</h3>
                <p className="mt-0.5 text-xs font-medium text-[var(--kidney-theme,#0284c7)]">
                  {selectedLabel.shortNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLabel(null)}
                aria-label="Close label card"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#475b75] transition-colors hover:bg-[#f0f6fc] hover:text-[#0f2138]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#243952]">
              {selectedLabel.detail}
            </p>
          </div>
        )}

        {/* Collapsible Bottom 4-Step Story Bar Dock (whole-kidney mode) */}
        {viewMode === 'kidney' && (
        <div
          className={`pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex-col items-center sm:bottom-4 sm:left-4 sm:right-4 sm:flex ${
            layersDrawerOpen ||
            proceduresDrawerOpen ||
            labDrawerOpen ||
            clinicalGuideOpen ||
            depthPanelOpen
              ? 'hidden'
              : 'flex'
          }`}
        >
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            aria-expanded={!dockCollapsed}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#0f2138]/14 bg-white/94 px-3 py-1 text-[11px] font-medium text-[#475b75] transition-colors hover:text-[#0f2138]"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show Story Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="pointer-events-auto w-full max-w-4xl rounded-xl border border-[#0f2138]/14 bg-white/94 p-3 shadow-[0_14px_38px_rgba(30,58,95,0.12)] sm:px-4 sm:py-3">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause guided story' : 'Play guided story'}
                    className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--kidney-theme,#0284c7)]/45 bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)] px-2.5 py-1 text-xs font-semibold text-[#0f2138] transition-colors hover:bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_15%,white)] sm:min-h-[36px] sm:gap-1.5 sm:px-3"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5 text-[var(--kidney-theme,#0284c7)]" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 text-[var(--kidney-theme,#0284c7)]" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetStep}
                    aria-label="Reset steps to Step 1"
                    data-testid="story-reset-btn"
                    className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f2138]/14 bg-[#f7fafd] px-2 py-1 text-xs font-medium text-[#475b75] transition-colors hover:border-[var(--kidney-theme,#0284c7)]/50 hover:text-[#0f2138] sm:min-h-[36px] sm:px-2.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>

                  <div
                    role="group"
                    aria-label="Story steps"
                    className="flex flex-nowrap items-center gap-0.5 rounded-lg bg-[#eef4fa] p-0.5 sm:gap-1"
                  >
                    {activeSteps.map((s) => {
                      const active = s.step === currentStep;
                      return (
                        <button
                          key={s.step}
                          type="button"
                          onClick={() => handleSelectStep(s.step)}
                          aria-pressed={active}
                          className={`min-h-[30px] whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors sm:min-h-[32px] sm:px-3 sm:text-xs ${
                            active
                              ? 'bg-[var(--kidney-theme,#0284c7)] text-white shadow-xs'
                              : 'text-[#475b75] hover:text-[#0f2138]'
                          }`}
                        >
                          Step {s.step}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    data-testid="clinical-guide-toggle"
                    aria-expanded={clinicalGuideOpen}
                    onClick={() => handleToggleClinicalGuide(!clinicalGuideOpen)}
                    className={`inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors sm:min-h-[36px] sm:gap-1.5 sm:px-3 sm:text-xs ${
                      clinicalGuideOpen
                        ? 'border-[var(--kidney-theme,#0284c7)] bg-[var(--kidney-theme,#0284c7)] text-white'
                        : 'border-[#0f2138]/14 bg-[#f7fafd] text-[#0f2138] hover:border-[var(--kidney-theme,#0284c7)]/60 hover:bg-white'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[var(--kidney-theme,#0284c7)]" />
                    <span className={clinicalGuideOpen ? 'text-white' : ''}>Clinical Guide</span>
                  </button>

                  <button
                    type="button"
                    data-testid="clinical-depth-toggle"
                    aria-expanded={depthPanelOpen}
                    onClick={() => {
                      const next = !depthPanelOpen;
                      setDepthPanelOpen(next);
                      if (next) {
                        setLayersDrawerOpen(false);
                        setProceduresDrawerOpen(false);
                        setLabDrawerOpen(false);
                        setClinicalGuideOpen(false);
                        setSelectedLabel(null);
                      }
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors sm:min-h-[36px] sm:gap-1.5 sm:px-3 sm:text-xs ${
                      depthPanelOpen
                        ? 'border-[#0d9488] bg-[#0d9488] text-white'
                        : 'border-[#0d9488]/40 bg-[#f0fdfa] text-[#0f766e] hover:border-[#0d9488] hover:bg-[#ccfbf1]/60'
                    }`}
                  >
                    <Network className="h-3.5 w-3.5" />
                    <span>Care Guide</span>
                  </button>
                </div>

                <div className="min-w-0 sm:text-right">
                  {activeProcedure && (
                    <p className="truncate text-[10px] font-medium uppercase tracking-wide text-[#5a6f8a]">
                      {activeProcedure.shortName}
                      {showFees ? ` · ${activeProcedure.startingFee}` : ''}
                    </p>
                  )}
                  <p className="text-xs font-semibold text-[var(--kidney-theme,#0284c7)] sm:text-sm">
                    {activeStepData.title}
                  </p>
                </div>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#243952] sm:text-sm">
                {activeStepData.explanation}
              </p>
            </div>
          )}
        </div>
        )}
      </div>

      {/* Compact Recommended Specialist Card docked cleanly below stage on mobile */}
      <RecommendedSpecialistCard
        doctor={recommendedDoctor}
        matchedBy={matchedBy}
        onBookDoctor={onBookDoctor ? handleBookSpecialist : undefined}
        variant="compact"
      />

      <p className="mt-2 text-center text-xs text-[#475b75] lg:hidden">
        Drag to turn · Pinch to zoom · Tap any label dot to learn more
      </p>
    </div>
  );
};

export default KidneyExplorer3D;
