export type HbA1cLevel = 'normal' | 'prediabetes' | 'diabetes';

export type BloodPressureLevel = 'normal' | 'elevated' | 'high';

export type ProteinuriaLevel = 'normal' | 'elevated';

export type ImagingTag = 'ultrasound' | 'ct_kub' | 'mri' | 'urine_culture';

export type LabPresetId = 'healthy_checkup' | 'diabetic_risk' | 'acute_stone_colic';

export interface LabSimulatorState {
  creatinine: number; // 0.6 - 6.0 mg/dL
  egfr: number; // 10 - 120 mL/min/1.73m²
  hba1c: HbA1cLevel;
  hba1cPercent?: number; // 4.0 - 14.0%
  bloodPressure: BloodPressureLevel;
  bpSystolic?: number; // 80 - 220 mmHg
  bpDiastolic?: number; // 50 - 130 mmHg
  proteinuria: ProteinuriaLevel;
  urineAcr?: number; // 0 - 1500 mg/g (A1 <30, A2 30-300, A3 >300)
  imagingTag: ImagingTag | null;
}

export interface CkdStageInfo {
  stage: 1 | 2 | 3 | 4 | 5;
  code: 'G1' | 'G2' | 'G3a' | 'G3b' | 'G4' | 'G5';
  label: string;
  shortDesc: string;
  tone: 'emerald' | 'sky' | 'amber' | 'orange' | 'rose';
}

export interface AlbuminuriaStageInfo {
  code: 'A1' | 'A2' | 'A3';
  label: string;
  shortDesc: string;
  rangeLabel: string;
  tone: 'emerald' | 'amber' | 'rose';
}

export interface KdigoGxAInfo {
  gStage: CkdStageInfo;
  aStage: AlbuminuriaStageInfo;
  combinedCode: string;
  combinedSummary: string;
  riskTier: 'low' | 'moderate' | 'high' | 'very_high';
  tone: 'emerald' | 'amber' | 'orange' | 'rose';
}

export interface LabPresetConfig {
  id: LabPresetId;
  label: string;
  shortNote: string;
  state: LabSimulatorState;
  targetModuleId?: 'healthy' | 'ckd' | 'stones';
  targetStep?: 1 | 2 | 3 | 4;
}

export interface ImagingTagMeta {
  id: ImagingTag;
  label: string;
  detects: string;
  recommendedPreset?: 'full' | 'inside' | 'blood';
}

export interface LabVisualModifiers {
  creatinineSeverity: number; // 0 at <=1.3, ramps smoothly to 1 at 6.0
  flowSpeedMultiplier: number; // combines creatinine dimming + BP pulse speed
  flowDimFactor: number; // 1 = vibrant normal, 0.32 = dimmed sluggish
  filterShiftFactor: number; // 0 = healthy, 1 = pronounced pale stressed shift
  microStressIntensity: number; // 0 normal, 0.52 prediabetes, 1.0 diabetes
  arteryPulseSpeed: number; // Hz-like multiplier for systolic pulsation
  arteryTensionScale: number; // radial systolic throb amplitude
  arteryPressureTint: number; // 0 normal, 0.45 elevated, 1.0 high
  proteinLeakActive: boolean;
  imagingTag: ImagingTag | null;
}

export const DEFAULT_LAB_STATE: LabSimulatorState = {
  creatinine: 0.9,
  egfr: 98,
  hba1c: 'normal',
  hba1cPercent: 5.3,
  bloodPressure: 'normal',
  bpSystolic: 118,
  bpDiastolic: 76,
  proteinuria: 'normal',
  urineAcr: 12,
  imagingTag: null,
};

export const LAB_PRESETS: LabPresetConfig[] = [
  {
    id: 'healthy_checkup',
    label: 'Healthy Checkup',
    shortNote: 'G1 A1 · Clear baseline labs',
    state: {
      creatinine: 0.9,
      egfr: 98,
      hba1c: 'normal',
      hba1cPercent: 5.3,
      bloodPressure: 'normal',
      bpSystolic: 118,
      bpDiastolic: 76,
      proteinuria: 'normal',
      urineAcr: 12,
      imagingTag: null,
    },
    targetModuleId: 'healthy',
    targetStep: 1,
  },
  {
    id: 'diabetic_risk',
    label: 'Diabetic + High Creatinine Risk',
    shortNote: 'G3b A2 · Microvascular & protein stress',
    state: {
      creatinine: 2.8,
      egfr: 38,
      hba1c: 'diabetes',
      hba1cPercent: 7.8,
      bloodPressure: 'high',
      bpSystolic: 148,
      bpDiastolic: 92,
      proteinuria: 'elevated',
      urineAcr: 145,
      imagingTag: 'ultrasound',
    },
    targetModuleId: 'ckd',
    targetStep: 3,
  },
  {
    id: 'acute_stone_colic',
    label: 'Acute Stone Colic',
    shortNote: 'Blocked ureter · CT KUB highlight',
    state: {
      creatinine: 1.6,
      egfr: 68,
      hba1c: 'normal',
      hba1cPercent: 5.4,
      bloodPressure: 'elevated',
      bpSystolic: 132,
      bpDiastolic: 84,
      proteinuria: 'normal',
      urineAcr: 18,
      imagingTag: 'ct_kub',
    },
    targetModuleId: 'stones',
    targetStep: 3,
  },
];

export const IMAGING_TAGS: ImagingTagMeta[] = [
  {
    id: 'ultrasound',
    label: 'Ultrasound',
    detects:
      'Radiation-free sweep showing kidney size, fluid-filled cysts (PKD), swollen pelvis (hydronephrosis), and larger stones.',
    recommendedPreset: 'inside',
  },
  {
    id: 'ct_kub',
    label: 'CT KUB',
    detects:
      'Pinpoints tiny dense stones anywhere from the renal pelvis down the ureter tube with high bony-contrast detail.',
    recommendedPreset: 'inside',
  },
  {
    id: 'mri',
    label: 'MRI',
    detects:
      'Soft-tissue contrast highlights cortex vs. medulla boundaries, blood vessels, and upper-pole masses without X-rays.',
    recommendedPreset: 'inside',
  },
  {
    id: 'urine_culture',
    label: 'Urine Culture',
    detects:
      'Checks urine traveling through the pelvis and ureter for bacteria, white blood cells, and targeted antibiotic match.',
    recommendedPreset: 'inside',
  },
];

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function getCkdStageFromEgfr(rawEgfr: number): CkdStageInfo {
  const egfr = clampNumber(Math.round(rawEgfr), 10, 120);
  if (egfr >= 90) {
    return {
      stage: 1,
      code: 'G1',
      label: 'CKD Stage 1',
      shortDesc: 'Normal or high filtering',
      tone: 'emerald',
    };
  }
  if (egfr >= 60) {
    return {
      stage: 2,
      code: 'G2',
      label: 'CKD Stage 2',
      shortDesc: 'Mildly reduced filtering',
      tone: 'sky',
    };
  }
  if (egfr >= 45) {
    return {
      stage: 3,
      code: 'G3a',
      label: 'CKD Stage 3',
      shortDesc: 'Mild–moderate reduction',
      tone: 'amber',
    };
  }
  if (egfr >= 30) {
    return {
      stage: 3,
      code: 'G3b',
      label: 'CKD Stage 3',
      shortDesc: 'Moderate reduction',
      tone: 'amber',
    };
  }
  if (egfr >= 15) {
    return {
      stage: 4,
      code: 'G4',
      label: 'CKD Stage 4',
      shortDesc: 'Severely reduced filtering',
      tone: 'orange',
    };
  }
  return {
    stage: 5,
    code: 'G5',
    label: 'CKD Stage 5',
    shortDesc: 'Kidney failure range',
    tone: 'rose',
  };
}

export function computeLabVisualModifiers(state: LabSimulatorState): LabVisualModifiers {
  const creatinine = clampNumber(state.creatinine, 0.6, 6.0);
  // Shift begins above normal 1.3 mg/dL threshold
  const creatinineSeverity =
    creatinine <= 1.3 ? 0 : Math.min(1, (creatinine - 1.3) / (6.0 - 1.3));

  const microStressIntensity =
    state.hba1c === 'diabetes' ? 1.0 : state.hba1c === 'prediabetes' ? 0.52 : 0;

  const arteryPulseSpeed =
    state.bloodPressure === 'high' ? 2.15 : state.bloodPressure === 'elevated' ? 1.48 : 1.0;
  const arteryTensionScale =
    state.bloodPressure === 'high' ? 0.085 : state.bloodPressure === 'elevated' ? 0.045 : 0.0;
  const arteryPressureTint =
    state.bloodPressure === 'high' ? 1.0 : state.bloodPressure === 'elevated' ? 0.45 : 0.0;

  const flowDimFactor = 1 - creatinineSeverity * 0.68;
  const crSpeedFactor = 1 - creatinineSeverity * 0.56;
  const flowSpeedMultiplier = crSpeedFactor * (state.bloodPressure === 'high' ? 1.18 : 1.0);
  const filterShiftFactor = Math.min(1, creatinineSeverity * 0.85 + microStressIntensity * 0.25);

  return {
    creatinineSeverity,
    flowSpeedMultiplier,
    flowDimFactor,
    filterShiftFactor,
    microStressIntensity,
    arteryPulseSpeed,
    arteryTensionScale,
    arteryPressureTint,
    proteinLeakActive: state.proteinuria === 'elevated',
    imagingTag: state.imagingTag,
  };
}

export function classifyAlbuminuriaFromAcr(rawAcr: number): AlbuminuriaStageInfo {
  const acr = clampNumber(Math.round(rawAcr), 0, 2000);
  if (acr < 30) {
    return {
      code: 'A1',
      label: 'Normal to mildly increased',
      shortDesc: 'Normal/Mild Albuminuria',
      rangeLabel: '<30 mg/g',
      tone: 'emerald',
    };
  }
  if (acr <= 300) {
    return {
      code: 'A2',
      label: 'Moderately increased',
      shortDesc: 'Moderate Albuminuria',
      rangeLabel: '30–300 mg/g',
      tone: 'amber',
    };
  }
  return {
    code: 'A3',
    label: 'Severely increased',
    shortDesc: 'Severe Albuminuria',
    rangeLabel: '>300 mg/g',
    tone: 'rose',
  };
}

export function classifyHbA1cFromPercent(percent: number): HbA1cLevel {
  const p = clampNumber(percent, 4.0, 16.0);
  if (p >= 6.5) return 'diabetes';
  if (p >= 5.7) return 'prediabetes';
  return 'normal';
}

export function classifyBloodPressure(systolic: number, diastolic: number): BloodPressureLevel {
  const sys = clampNumber(systolic, 70, 240);
  const dia = clampNumber(diastolic, 40, 140);
  if (sys >= 140 || dia >= 90) return 'high';
  if (sys >= 120 || dia >= 80) return 'elevated';
  return 'normal';
}

export function computeKdigoGxAStage(egfr: number, urineAcr: number): KdigoGxAInfo {
  const gStage = getCkdStageFromEgfr(egfr);
  const aStage = classifyAlbuminuriaFromAcr(urineAcr);

  // KDIGO 2024 risk matrix summary
  let riskTier: KdigoGxAInfo['riskTier'] = 'low';
  let tone: KdigoGxAInfo['tone'] = 'emerald';

  if (gStage.stage === 5 || gStage.stage === 4 || (gStage.code === 'G3b' && aStage.code === 'A3')) {
    riskTier = 'very_high';
    tone = 'rose';
  } else if (
    (gStage.code === 'G3b' && aStage.code !== 'A1') ||
    (gStage.code === 'G3a' && aStage.code === 'A3') ||
    (gStage.stage <= 2 && aStage.code === 'A3')
  ) {
    riskTier = 'very_high';
    tone = 'rose';
  } else if (
    gStage.code === 'G3b' ||
    (gStage.code === 'G3a' && aStage.code === 'A2') ||
    (gStage.stage <= 2 && aStage.code === 'A3')
  ) {
    riskTier = 'high';
    tone = 'orange';
  } else if (gStage.code === 'G3a' || aStage.code === 'A2') {
    riskTier = 'moderate';
    tone = 'amber';
  }

  return {
    gStage,
    aStage,
    combinedCode: `${gStage.code} ${aStage.code}`,
    combinedSummary: `${gStage.shortDesc} + ${aStage.shortDesc}`,
    riskTier,
    tone,
  };
}

export function getEffectiveUrineAcr(state: LabSimulatorState): number {
  if (typeof state.urineAcr === 'number' && Number.isFinite(state.urineAcr)) {
    return clampNumber(state.urineAcr, 0, 2000);
  }
  return state.proteinuria === 'elevated' ? 120 : 12;
}

export function isLabStateModified(state: LabSimulatorState): boolean {
  const acr = getEffectiveUrineAcr(state);
  return (
    Math.abs(state.creatinine - DEFAULT_LAB_STATE.creatinine) > 0.05 ||
    Math.abs(state.egfr - DEFAULT_LAB_STATE.egfr) > 1 ||
    state.hba1c !== DEFAULT_LAB_STATE.hba1c ||
    state.bloodPressure !== DEFAULT_LAB_STATE.bloodPressure ||
    state.proteinuria !== DEFAULT_LAB_STATE.proteinuria ||
    acr >= 30 ||
    state.imagingTag !== null
  );
}
