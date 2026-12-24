import {
  clampNumber,
  computeKdigoGxAStage,
  DEFAULT_LAB_STATE,
  getCkdStageFromEgfr,
  getEffectiveUrineAcr,
} from '../kidney/labSimulatorLogic';
import type {
  HospitalLabService,
  LabSimulatorState,
  LayerState,
  ModuleId,
  ProcedureId,
  ViewPresetId,
} from '../kidney/types';
import type { DietTierId } from '../../data/kidneyDietTiers';
import type {
  KidneyExplorerSnapshot,
  OrganId,
  OrganScale,
  PrefilledLabs,
} from '../../types/organExplorer';

/**
 * Converts Smart Scanner / Health Vault numeric lab values into a clamped LabSimulatorState patch.
 */
export function convertPrefilledLabsToLabState(
  prefilled?: PrefilledLabs,
  base: LabSimulatorState = DEFAULT_LAB_STATE,
): Partial<LabSimulatorState> {
  if (!prefilled) return {};
  const patch: Partial<LabSimulatorState> = {};

  if (typeof prefilled.creatinine === 'number' && Number.isFinite(prefilled.creatinine)) {
    patch.creatinine = clampNumber(Number(prefilled.creatinine.toFixed(2)), 0.6, 6.0);
  }
  if (typeof prefilled.egfr === 'number' && Number.isFinite(prefilled.egfr)) {
    patch.egfr = Math.round(clampNumber(prefilled.egfr, 10, 120));
  }
  if (typeof prefilled.urineAcr === 'number' && Number.isFinite(prefilled.urineAcr)) {
    const acr = clampNumber(Math.round(prefilled.urineAcr), 0, 1500);
    patch.urineAcr = acr;
    patch.proteinuria = acr >= 30 ? 'elevated' : 'normal';
  }
  if (typeof prefilled.hba1c === 'number' && Number.isFinite(prefilled.hba1c)) {
    const val = clampNumber(Number(prefilled.hba1c.toFixed(1)), 4.0, 14.0);
    patch.hba1cPercent = val;
    patch.hba1c = val >= 6.5 ? 'diabetes' : val >= 5.7 ? 'prediabetes' : 'normal';
  }
  if (typeof prefilled.systolicBp === 'number' && Number.isFinite(prefilled.systolicBp)) {
    patch.bpSystolic = Math.round(clampNumber(prefilled.systolicBp, 80, 220));
  }
  if (typeof prefilled.diastolicBp === 'number' && Number.isFinite(prefilled.diastolicBp)) {
    patch.bpDiastolic = Math.round(clampNumber(prefilled.diastolicBp, 50, 130));
  }

  const sys = patch.bpSystolic ?? base.bpSystolic ?? 118;
  const dia = patch.bpDiastolic ?? base.bpDiastolic ?? 76;
  if (patch.bpSystolic !== undefined || patch.bpDiastolic !== undefined) {
    patch.bloodPressure =
      sys >= 140 || dia >= 90 ? 'high' : sys >= 120 || dia >= 80 ? 'elevated' : 'normal';
  }

  return patch;
}

export function hasAnyPrefilledLab(prefilled?: PrefilledLabs): boolean {
  if (!prefilled) return false;
  return (
    typeof prefilled.creatinine === 'number' ||
    typeof prefilled.egfr === 'number' ||
    typeof prefilled.urineAcr === 'number' ||
    typeof prefilled.hba1c === 'number' ||
    typeof prefilled.systolicBp === 'number' ||
    typeof prefilled.diastolicBp === 'number'
  );
}

/**
 * Selects the best matching Indian kidney diet tier for the active disease, procedure, and labs.
 */
export function resolveDietTierForState(
  diseaseId: ModuleId,
  procedureId: ProcedureId | null,
  labState: LabSimulatorState,
): DietTierId {
  if (procedureId) return 'tier4';
  const stage = getCkdStageFromEgfr(labState.egfr);
  if (stage.code === 'G3b' || stage.code === 'G4' || stage.code === 'G5') return 'tier3';
  if (
    stage.code === 'G3a' ||
    diseaseId === 'ckd' ||
    diseaseId === 'glomerulo' ||
    diseaseId === 'pkd' ||
    diseaseId === 'aki' ||
    labState.creatinine > 1.3 ||
    (labState.urineAcr ?? 0) >= 30
  ) {
    return 'tier2';
  }
  return 'tier1';
}

/**
 * Stable post-care checklist ID stored inside patient chart snapshots.
 */
export function resolvePostCareIdForState(
  diseaseId: ModuleId,
  procedureId: ProcedureId | null,
): string {
  return procedureId ? `procedure:${procedureId}` : `disease:${diseaseId}`;
}

export function derivePresetFromLayers(layers: LayerState): ViewPresetId {
  if (
    layers.outerShell === 'hide' &&
    layers.filteringTissue === 'hide' &&
    layers.bloodVessels === 'show'
  ) {
    return 'blood';
  }
  if (layers.outerShell === 'show') return 'full';
  return 'inside';
}

export function buildSnapshotFromState(params: {
  organId: OrganId;
  scale: OrganScale;
  diseaseId: ModuleId;
  procedureId: ProcedureId | null;
  labValues: LabSimulatorState;
  layers: LayerState;
  cameraTarget: [number, number, number];
  timestamp?: string;
}): KidneyExplorerSnapshot {
  const attachedDietTier = resolveDietTierForState(
    params.diseaseId,
    params.procedureId,
    params.labValues,
  );
  const attachedPostCareId = resolvePostCareIdForState(params.diseaseId, params.procedureId);
  return {
    organId: params.organId,
    scale: params.scale,
    diseaseId: params.diseaseId,
    procedureId: params.procedureId,
    labValues: { ...params.labValues },
    cutawayState: {
      preset: derivePresetFromLayers(params.layers),
      layers: { ...params.layers },
    },
    cameraTarget: [
      Number(params.cameraTarget[0].toFixed(3)),
      Number(params.cameraTarget[1].toFixed(3)),
      Number(params.cameraTarget[2].toFixed(3)),
    ],
    attachedDietTier,
    attachedPostCareId,
    timestamp: params.timestamp ?? new Date().toISOString(),
  };
}

/**
 * Chooses the most relevant hospital follow-up lab test for patient mode CTA.
 */
export function resolveFollowUpLabForState(
  labServices: Record<string, HospitalLabService>,
  diseaseId: ModuleId,
  labState: LabSimulatorState,
): { markerId: string; service: HospitalLabService } {
  const preferredOrder: string[] =
    diseaseId === 'stones' || diseaseId === 'upj'
      ? ['ct_kub', 'usg_kub', 'creatinine', 'egfr']
      : (labState.urineAcr ?? 0) >= 30 || labState.proteinuria === 'elevated'
        ? ['urine_acr', 'egfr', 'creatinine', 'hba1c']
        : labState.egfr < 90
          ? ['egfr', 'creatinine', 'urine_acr']
          : ['creatinine', 'egfr', 'urine_acr', 'hba1c', 'usg_kub', 'ct_kub'];

  for (const key of preferredOrder) {
    if (labServices[key]) {
      return { markerId: key, service: labServices[key] };
    }
  }

  const firstEntry = Object.entries(labServices)[0];
  if (firstEntry) {
    return { markerId: firstEntry[0], service: firstEntry[1] };
  }

  return {
    markerId: 'egfr',
    service: {
      testName: 'Follow-Up Kidney Function Panel (KFT / eGFR)',
      sampleType: 'Blood',
      reportTime: 'Same day',
      isHomeCollectionAvailable: true,
    },
  };
}

/**
 * Builds a concise shareable patient URL encoding active condition, procedure, scale, and labs.
 */
export function buildShareablePatientUrl(
  baseHref: string,
  state: {
    disease: ModuleId;
    procedure: ProcedureId | null;
    scale: OrganScale;
    cutaway?: ViewPresetId;
    labState?: LabSimulatorState;
  },
): string {
  try {
    const url = new URL(baseHref);
    url.searchParams.set('disease', state.disease);
    url.searchParams.set('scale', state.scale);
    if (state.procedure) url.searchParams.set('procedure', state.procedure);
    else url.searchParams.delete('procedure');
    if (state.cutaway) url.searchParams.set('cutaway', state.cutaway);
    if (state.labState) {
      url.searchParams.set('creatinine', state.labState.creatinine.toFixed(1));
      url.searchParams.set('egfr', String(Math.round(state.labState.egfr)));
      url.searchParams.set('hba1c', state.labState.hba1c);
      url.searchParams.set('bp', state.labState.bloodPressure);
      url.searchParams.set('protein', state.labState.proteinuria);
    }
    return url.toString();
  } catch {
    return baseHref;
  }
}

export function getPatientKdigoSummary(labState: LabSimulatorState): string {
  const kdigo = computeKdigoGxAStage(labState.egfr, getEffectiveUrineAcr(labState));
  return `${kdigo.combinedCode} · ${kdigo.gStage.label} (${kdigo.aStage.rangeLabel})`;
}
