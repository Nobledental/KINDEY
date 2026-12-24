export type ModuleId =
  | 'healthy'
  | 'ckd'
  | 'stones'
  | 'infection'
  | 'pkd'
  | 'glomerulo'
  | 'aki'
  | 'rcc'
  | 'upj';

export type LayerKey = 'outerShell' | 'filteringTissue' | 'urineFunnel' | 'bloodVessels';

export type LayerVisibility = 'show' | 'ghost' | 'hide';

export type ViewPresetId = 'full' | 'inside' | 'blood';

export interface LayerState {
  outerShell: LayerVisibility;
  filteringTissue: LayerVisibility;
  urineFunnel: LayerVisibility;
  bloodVessels: LayerVisibility;
}

export interface AnatomyLabel {
  id: string;
  name: string;
  shortNote: string;
  detail: string;
  position: [number, number, number];
  side: 'left' | 'right';
  modules: ModuleId[];
  minStep?: number;
  maxStep?: number;
}

export interface StoryStep {
  step: 1 | 2 | 3 | 4;
  title: string;
  explanation: string;
  recommendedPreset: ViewPresetId;
  cameraOffset?: [number, number, number];
  cameraTarget?: [number, number, number];
}

export interface ExplorerModule {
  id: ModuleId;
  title: string;
  shortLabel: string;
  subtitle: string;
  startingFee: string;
  feeNote: string;
  defaultPreset: ViewPresetId;
  steps: [StoryStep, StoryStep, StoryStep, StoryStep];
}

export interface ComparisonRow {
  moduleId: ModuleId;
  stage: string;
  symptoms: string;
  treatment: string;
  startingFee: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type ProcedureTabId = 'stones' | 'nephrectomy' | 'ablation_recon';

export type ProcedureId =
  | 'rirs'
  | 'ureteroscopy_stent'
  | 'eswl'
  | 'pcnl'
  | 'open_stone'
  | 'partial_nephrectomy'
  | 'radical_nephrectomy'
  | 'simple_nephrectomy'
  | 'nephroureterectomy'
  | 'donor_nephrectomy'
  | 'ablation'
  | 'cyst_ablation'
  | 'pyeloplasty';

export type AblationMode = 'cryo' | 'rfa';

export interface ProcedureConfig {
  id: ProcedureId;
  tab: ProcedureTabId;
  title: string;
  shortName: string;
  subtitle: string;
  startingFee: string;
  baseModuleId: ModuleId;
  steps: [StoryStep, StoryStep, StoryStep, StoryStep];
}

export type HbA1cLevel = 'normal' | 'prediabetes' | 'diabetes';

export type BloodPressureLevel = 'normal' | 'elevated' | 'high';

export type ProteinuriaLevel = 'normal' | 'elevated';

export type ImagingTag = 'ultrasound' | 'ct_kub' | 'mri' | 'urine_culture';

export type LabPresetId = 'healthy_checkup' | 'diabetic_risk' | 'acute_stone_colic';

export interface LabSimulatorState {
  creatinine: number; // 0.6 - 6.0 mg/dL
  egfr: number; // 10 - 120 mL/min/1.73m²
  hba1c: HbA1cLevel;
  hba1cPercent?: number; // 4.5 - 14.0 %
  bloodPressure: BloodPressureLevel;
  bpSystolic?: number; // 80 - 220 mmHg
  bpDiastolic?: number; // 50 - 130 mmHg
  proteinuria: ProteinuriaLevel;
  urineAcr?: number; // 0 - 1000 mg/g
  imagingTag: ImagingTag | null;
}

export type ExplorerViewMode = 'kidney' | 'nephron';

export type NephronPartId =
  | 'afferent_arteriole'
  | 'efferent_arteriole'
  | 'glomerulus_capillaries'
  | 'bowmans_capsule'
  | 'podocyte_slit_barrier'
  | 'juxtaglomerular_apparatus'
  | 'pct'
  | 'loop_of_henle'
  | 'dct'
  | 'collecting_duct'
  | 'peritubular_capillaries';

export interface NephronLabel {
  id: NephronPartId;
  name: string;
  analogy: string;
  testedBy: string;
  description: string;
  position: [number, number, number];
  side: 'left' | 'right';
}

export type LabMarkerKey =
  | 'creatinine'
  | 'egfr'
  | 'hba1c'
  | 'urine_acr'
  | 'usg_kub'
  | 'ct_kub'
  | (string & {});

/**
 * Specialty doctor metadata passed by a host hospital app.
 * Never hardcoded inside <KidneyExplorer3D />.
 */
export interface SpecialtyDoctor {
  id: string;
  name: string;
  credentials?: string;
  registrationNumber?: string;
  specialtyTag: string;
  opdTimings?: string;
  photoUrl?: string;
  handledDiseases: string[];
  handledProcedures: string[];
  handledLabs: string[];
}

/**
 * In-house diagnostic lab service keyed by marker ID
 * (e.g. creatinine, egfr, hba1c, urine_acr, usg_kub, ct_kub).
 */
export interface HospitalLabService {
  id?: string;
  testName: string;
  priceInr?: number;
  sampleType?: string;
  reportTime?: string;
  isHomeCollectionAvailable?: boolean;
}

export interface BookingContext {
  diseaseId?: string;
  procedureId?: string;
  labMarkerId?: string;
}

export interface KidneyExplorer3DProps {
  /** Optional list of hospital specialists matched dynamically to active disease, procedure, or lab marker. */
  doctors?: SpecialtyDoctor[];
  /** Optional in-house lab catalog keyed by marker ID (`creatinine`, `egfr`, `hba1c`, `urine_acr`, `usg_kub`, `ct_kub`). */
  labServices?: Record<string, HospitalLabService>;
  /** Initial condition ID to display (e.g. `'stones'`, `'ckd'`, `'rcc'`). */
  initialDiseaseId?: string;
  /** Initial procedure ID to preview (e.g. `'rirs'`, `'partial_nephrectomy'`). */
  initialProcedureId?: string;
  /** Optional brand accent hex color (defaults to clinical sky `#0284c7`). */
  themeColor?: string;
  /** Fired when the user taps the booking CTA on the Recommended Specialist card (or neutral Specialist CTA). */
  onBookDoctor?: (doctor: SpecialtyDoctor | null, context: BookingContext) => void;
  /** Fired when the user taps an in-house `"Book Test"` action chip inside the Lab Simulator. */
  onBookLabTest?: (labService: HospitalLabService, markerId: string) => void;
  /** Hide starting fee badges inside condition tabs and story header when your host app displays custom pricing. */
  showFees?: boolean;
  /** Toggle URL query-param synchronization when using `window.__ONE_CEREBRO_KIDNEY_AI__` (defaults to `true`). */
  syncUrlParams?: boolean;
  /** Read initial state from `window.location.search` if present (defaults to `true`). */
  readUrlDeepLinks?: boolean;
  /** Optional initial anatomical scale (`gross`, `macro`, or `micro`). */
  initialScale?: 'gross' | 'macro' | 'micro';
  /** Optional initial cutaway layer visibility (used when reopening EMR snapshots). */
  initialLayers?: LayerState;
  /** Optional lab simulator state patch applied on mount (e.g., Health Vault scanned values). */
  initialLabPatch?: Partial<LabSimulatorState>;
  /** Optional taller stage styling for chairside EMR mode. */
  fullViewportStage?: boolean;
  /** Optional override to hide 3D labels (e.g., Student Quiz Mode). */
  hideLabels?: boolean;
  /** Optional callback invoked whenever a user clicks a 3D mesh across gross, macro, or micro scales. */
  onMeshClick?: (meshId: string) => void;
  /** Optional ref populated with a getter returning the active camera target `[x, y, z]`. */
  cameraTargetGetterRef?: React.MutableRefObject<(() => [number, number, number]) | null>;
  /** Optional callback notifying parent wrapper of live condition/procedure/scale/lab changes. */
  onExplorerStateChange?: (state: {
    disease: ModuleId;
    procedure: ProcedureId | null;
    scale: 'gross' | 'macro' | 'micro';
    layers: LayerState;
    labState: LabSimulatorState;
  }) => void;
  /** Optional extra className on the outer embeddable container. */
  className?: string;
}

export interface OneCerebroKidneyAiApi {
  focusPart: (partId: string) => {
    ok: boolean;
    focusedPart: string | null;
    moduleId: ModuleId;
    step: 1 | 2 | 3 | 4;
  };
  setDisease: (
    moduleId: ModuleId | string,
    step?: 1 | 2 | 3 | 4,
  ) => { ok: boolean; moduleId: ModuleId; step: 1 | 2 | 3 | 4 };
  setProcedure: (
    procedureId: ProcedureId | string | null,
    step?: 1 | 2 | 3 | 4,
    ablationMode?: AblationMode,
  ) => {
    ok: boolean;
    procedureId: ProcedureId | null;
    step: 1 | 2 | 3 | 4;
    ablationMode: AblationMode;
  };
  setLabValues: (partial: Partial<LabSimulatorState>) => LabSimulatorState;
  toggleCutaway: (mode?: 'toggle' | 'full' | 'inside' | 'blood' | boolean) => ViewPresetId;
  toggleMacroAnatomy?: (visible?: boolean) => boolean;
  setPhysiologyMechanism?: (id: 'raas' | 'epo' | 'vitamin_d' | 'electrolytes' | null) => void;
  getClinicalDepthData?: () => Record<string, unknown>;
  setScale?: (scale: 'gross' | 'macro' | 'micro') => { ok: boolean; scale: 'gross' | 'macro' | 'micro' };
  getOntologyRegistry?: () => Array<{
    meshId: string;
    displayName: string;
    scale: 'gross' | 'macro' | 'micro';
    parentMeshId: string | null;
    plainLanguageSummary: string;
    relatedDiseases: ModuleId[];
    relatedLabs: string[];
    relatedProcedures: ProcedureId[];
    specialistRole: string;
  }>;
  resetAll: () => { ok: boolean };
  getCurrentState: () => {
    disease: ModuleId;
    procedure: ProcedureId | null;
    ablationMode: AblationMode;
    step: 1 | 2 | 3 | 4;
    layers: LayerState;
    labState: LabSimulatorState;
    labelsVisible: boolean;
    scale?: 'gross' | 'macro' | 'micro';
    macroVisible?: boolean;
    activePhysiologyId?: string | null;
    selectedLabelId: string | null;
    recommendedDoctor: SpecialtyDoctor | null;
    activeLabMarkerId: string | null;
    url: string;
  };
}

declare global {
  interface Window {
    __ONE_CEREBRO_KIDNEY_AI__?: OneCerebroKidneyAiApi;
  }
}
