import {
  AblationMode,
  BloodPressureLevel,
  HbA1cLevel,
  ImagingTag,
  LabSimulatorState,
  ModuleId,
  ProcedureId,
  ProteinuriaLevel,
  ViewPresetId,
} from './types';
import { ANATOMY_LABELS, EXPLORER_MODULES } from './kidneyData';
import { PROCEDURES } from './proceduresData';
import { clampNumber } from './labSimulatorLogic';

export interface DeepLinkParams {
  disease?: ModuleId;
  procedure?: ProcedureId;
  step?: 1 | 2 | 3 | 4;
  ablationMode?: AblationMode;
  cutaway?: ViewPresetId;
  labPatch?: Partial<LabSimulatorState>;
  focusPart?: string;
  scale?: 'gross' | 'macro' | 'micro';
  isVerifiedOverride?: boolean;
}

const VALID_MODULE_IDS = new Set<ModuleId>(EXPLORER_MODULES.map((m) => m.id));
const VALID_PROCEDURE_IDS = new Set<ProcedureId>(PROCEDURES.map((p) => p.id));
const VALID_HBA1C = new Set<HbA1cLevel>(['normal', 'prediabetes', 'diabetes']);
const VALID_BP = new Set<BloodPressureLevel>(['normal', 'elevated', 'high']);
const VALID_PROTEIN = new Set<ProteinuriaLevel>(['normal', 'elevated']);
const VALID_IMAGING = new Set<ImagingTag>(['ultrasound', 'ct_kub', 'mri', 'urine_culture']);

export function resolveValidModuleId(raw?: string | null): ModuleId | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase() as ModuleId;
  return VALID_MODULE_IDS.has(normalized) ? normalized : undefined;
}

export function resolveValidProcedureId(raw?: string | null): ProcedureId | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase() as ProcedureId;
  return VALID_PROCEDURE_IDS.has(normalized) ? normalized : undefined;
}

export function parseDeepLinkParams(search: string): DeepLinkParams {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const result: DeepLinkParams = {};

  const disease = resolveValidModuleId(params.get('disease') || params.get('condition'));
  if (disease) result.disease = disease;

  const procedure = resolveValidProcedureId(params.get('procedure') || params.get('treatment'));
  if (procedure) result.procedure = procedure;

  const stepRaw = Number.parseInt(params.get('step') || '', 10);
  if (stepRaw >= 1 && stepRaw <= 4) {
    result.step = stepRaw as 1 | 2 | 3 | 4;
  }

  const ablationRaw = (params.get('ablation') || '').trim().toLowerCase();
  if (ablationRaw === 'cryo' || ablationRaw === 'rfa') {
    result.ablationMode = ablationRaw;
  }

  const cutawayRaw = (params.get('cutaway') || '').trim().toLowerCase();
  if (cutawayRaw === '1' || cutawayRaw === 'true' || cutawayRaw === 'inside') {
    result.cutaway = 'inside';
  } else if (cutawayRaw === '0' || cutawayRaw === 'false' || cutawayRaw === 'full') {
    result.cutaway = 'full';
  } else if (cutawayRaw === 'blood') {
    result.cutaway = 'blood';
  }

  const partRaw = (params.get('part') || params.get('focus') || '').trim();
  if (partRaw) result.focusPart = partRaw;

  const scaleRaw = (params.get('scale') || '').trim().toLowerCase();
  if (scaleRaw === 'gross' || scaleRaw === 'macro' || scaleRaw === 'micro') {
    result.scale = scaleRaw;
  }

  const labPatch: Partial<LabSimulatorState> = {};
  const crRaw = params.get('creatinine');
  if (crRaw !== null && crRaw !== '') {
    const val = Number.parseFloat(crRaw);
    if (Number.isFinite(val)) labPatch.creatinine = clampNumber(val, 0.6, 6.0);
  }
  const egfrRaw = params.get('egfr');
  if (egfrRaw !== null && egfrRaw !== '') {
    const val = Number.parseFloat(egfrRaw);
    if (Number.isFinite(val)) labPatch.egfr = Math.round(clampNumber(val, 10, 120));
  }
  const hba1cRaw = (params.get('hba1c') || '').trim().toLowerCase() as HbA1cLevel;
  if (VALID_HBA1C.has(hba1cRaw)) labPatch.hba1c = hba1cRaw;

  const bpRaw = (params.get('bp') || params.get('bloodPressure') || '').trim().toLowerCase() as BloodPressureLevel;
  if (VALID_BP.has(bpRaw)) labPatch.bloodPressure = bpRaw;

  const proteinRaw = (params.get('protein') || params.get('proteinuria') || '').trim().toLowerCase() as ProteinuriaLevel;
  if (VALID_PROTEIN.has(proteinRaw)) labPatch.proteinuria = proteinRaw;

  const imgRaw = (params.get('imaging') || '').trim().toLowerCase() as ImagingTag;
  if (VALID_IMAGING.has(imgRaw)) labPatch.imagingTag = imgRaw;

  if (Object.keys(labPatch).length > 0) result.labPatch = labPatch;

  const demoRaw = (params.get('demo') || '').trim().toLowerCase();
  const verifiedRaw = (params.get('verified') || '').trim().toLowerCase();
  if (demoRaw === '1' || demoRaw === 'true' || verifiedRaw === '0' || verifiedRaw === 'false') {
    result.isVerifiedOverride = false;
  } else if (verifiedRaw === '1' || verifiedRaw === 'true') {
    result.isVerifiedOverride = true;
  }

  return result;
}

export function resolveAnatomyLabelMatch(partQuery: string) {
  const q = partQuery.trim().toLowerCase();
  if (!q) return null;
  const exact = ANATOMY_LABELS.find((l) => l.id.toLowerCase() === q);
  if (exact) return exact;
  return (
    ANATOMY_LABELS.find(
      (l) =>
        l.id.toLowerCase().includes(q) ||
        l.name.toLowerCase().includes(q) ||
        l.shortNote.toLowerCase().includes(q),
    ) ?? null
  );
}
