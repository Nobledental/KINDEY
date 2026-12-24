import {
  BookingContext,
  HospitalLabService,
  ImagingTag,
  LabSimulatorState,
  ModuleId,
  ProcedureId,
  SpecialtyDoctor,
} from './types';
import { DEFAULT_LAB_STATE } from './labSimulatorLogic';

const LAB_KEY_ALIASES: Record<string, string[]> = {
  creatinine: ['creatinine', 'serum_creatinine'],
  egfr: ['egfr', 'gfr'],
  hba1c: ['hba1c', 'blood_sugar'],
  urine_acr: ['urine_acr', 'proteinuria', 'acr'],
  proteinuria: ['urine_acr', 'proteinuria', 'acr'],
  usg_kub: ['usg_kub', 'ultrasound'],
  ultrasound: ['usg_kub', 'ultrasound'],
  ct_kub: ['ct_kub', 'ct'],
  mri: ['mri'],
  urine_culture: ['urine_culture'],
};

function normalizeId(value: string): string {
  return value.trim().toLowerCase();
}

function listIncludesId(list: string[], candidate: string): boolean {
  const target = normalizeId(candidate);
  const aliases = LAB_KEY_ALIASES[target] ?? [target];
  return list.some((entry) => aliases.includes(normalizeId(entry)));
}

/**
 * Determines the most clinically relevant active lab marker ID from the simulator state.
 */
export function detectActiveLabMarker(
  labState: LabSimulatorState,
  lastInteractedMarkerId?: string | null,
): string | null {
  if (lastInteractedMarkerId) return normalizeId(lastInteractedMarkerId);

  if (labState.imagingTag === 'ultrasound') return 'usg_kub';
  if (labState.imagingTag === 'ct_kub') return 'ct_kub';
  if (labState.imagingTag) return labState.imagingTag;
  if (Math.abs(labState.creatinine - DEFAULT_LAB_STATE.creatinine) > 0.05 && labState.creatinine > 1.3) {
    return 'creatinine';
  }
  if (labState.egfr < 90) return 'egfr';
  if (labState.proteinuria === 'elevated') return 'urine_acr';
  if (labState.hba1c !== 'normal') return 'hba1c';
  if (labState.bloodPressure !== 'normal') return 'blood_pressure';
  return null;
}

/**
 * Matches the best hospital specialist for the user's current view.
 * Priority: active procedure -> active disease -> active lab marker.
 * Returns `null` when `doctors` is empty or no match exists (never invents a doctor).
 */
export function matchRecommendedDoctor(
  doctors: SpecialtyDoctor[] | undefined,
  context: {
    diseaseId?: ModuleId | string;
    procedureId?: ProcedureId | string | null;
    labMarkerId?: string | null;
  },
): { doctor: SpecialtyDoctor | null; matchedBy: 'procedure' | 'disease' | 'lab' | null } {
  if (!doctors || doctors.length === 0) {
    return { doctor: null, matchedBy: null };
  }

  // 1. Procedure match wins (e.g., RIRS/PCNL -> Endourologist, Partial Nephrectomy -> Uro-Oncologist, Donor -> Transplant Surgeon)
  if (context.procedureId) {
    const procMatch = doctors.find((d) => listIncludesId(d.handledProcedures, context.procedureId!));
    if (procMatch) return { doctor: procMatch, matchedBy: 'procedure' };
  }

  // 2. Active lab marker match when explicitly changed by the user and no procedure is open
  if (!context.procedureId && context.labMarkerId) {
    const labMatch = doctors.find((d) => listIncludesId(d.handledLabs, context.labMarkerId!));
    if (labMatch) return { doctor: labMatch, matchedBy: 'lab' };
  }

  // 3. Active disease match
  if (context.diseaseId) {
    const diseaseMatch = doctors.find((d) => listIncludesId(d.handledDiseases, context.diseaseId!));
    if (diseaseMatch) return { doctor: diseaseMatch, matchedBy: 'disease' };
  }

  // 4. Fallback lab marker match even if procedure had no direct match
  if (context.labMarkerId) {
    const labMatch = doctors.find((d) => listIncludesId(d.handledLabs, context.labMarkerId!));
    if (labMatch) return { doctor: labMatch, matchedBy: 'lab' };
  }

  return { doctor: null, matchedBy: null };
}

/**
 * Looks up an in-house hospital lab service by marker ID, supporting canonical aliases
 * (e.g. `ultrasound` -> `usg_kub`, `proteinuria` -> `urine_acr`).
 */
export function resolveLabService(
  labServices: Record<string, HospitalLabService> | undefined,
  markerId: string | ImagingTag,
): { key: string; service: HospitalLabService } | null {
  if (!labServices) return null;
  const candidates = LAB_KEY_ALIASES[normalizeId(markerId)] ?? [normalizeId(markerId)];

  for (const key of candidates) {
    const hit = labServices[key];
    if (hit) return { key, service: hit };
  }
  return null;
}

/**
 * Formats the action chip label for an in-house lab service.
 * Never shows a price when `priceInr` is missing.
 */
export function formatLabServiceButtonLabel(service: HospitalLabService): string {
  if (
    typeof service.priceInr === 'number' &&
    Number.isFinite(service.priceInr) &&
    service.priceInr > 0
  ) {
    return `Book Test (₹${Math.round(service.priceInr).toLocaleString('en-IN')})`;
  }
  return 'Book Test at Lab';
}

export function buildBookingContext(params: {
  diseaseId: ModuleId;
  procedureId: ProcedureId | null;
  labMarkerId: string | null;
}): BookingContext {
  const ctx: BookingContext = { diseaseId: params.diseaseId };
  if (params.procedureId) ctx.procedureId = params.procedureId;
  if (params.labMarkerId) ctx.labMarkerId = params.labMarkerId;
  return ctx;
}
