export { KidneyExplorer3D, default } from './KidneyExplorer3D';
export { KidneyScene } from './KidneyScene';
export { NephronScene } from './NephronScene';
export { ExplorerToolbar } from './ExplorerToolbar';
export { LabSimulatorDrawer } from './LabSimulatorDrawer';
export { TreatmentsDrawer } from './TreatmentsDrawer';
export { ClinicalGuideDrawer } from './ClinicalGuideDrawer';
export { ClinicalDepthPanel } from './ClinicalDepthPanel';
export type { ClinicalDepthTab } from './ClinicalDepthPanel';
export { RecommendedSpecialistCard } from './RecommendedSpecialistCard';
export { MACRO_ANATOMY_DATA } from '../../data/macroAnatomy';
export { KIDNEY_PHYSIOLOGY_DATA } from '../../data/kidneyPhysiology';
export { KIDNEY_MEDS_AND_DIAGNOSTICS_DATA } from '../../data/kidneyMedsAndDiagnostics';
export { KIDNEY_DIET_TIERS_DATA } from '../../data/kidneyDietTiers';
export {
  ANATOMICAL_AUDIT_REPORT,
  KIDNEY_ONTOLOGY_DATA,
  KIDNEY_ONTOLOGY_REGISTRY,
} from '../../data/kidneyOntologyRegistry';
export type {
  AnatomicalAuditVerification,
  KidneyOntologyNode,
  OntologyScale,
} from '../../data/kidneyOntologyRegistry';

export {
  ANATOMY_LABELS,
  COMPARISON_ROWS,
  EXPLORER_MODULES,
  FAQ_ITEMS,
  LAYER_LABELS,
  VIEW_PRESETS,
} from './kidneyData';

export {
  getProcedureById,
  getProceduresByTab,
  PROCEDURE_TABS,
  PROCEDURES,
} from './proceduresData';

export { resolveAutoPeelLayers } from './autoPeelLogic';

export {
  DISEASE_CLINICAL_GUIDES,
  GUIDELINE_CITATION_FOOTER,
  PROCEDURE_CLINICAL_GUIDES,
} from './clinicalGuideData';

export { NEPHRON_LABELS } from './nephronData';

export {
  advanceStoryStep,
  computeLeaderLabelLayout,
  detectActivePreset,
  formatLayerOpacity,
  getModuleById,
  getPresetLayers,
  getVisibleLabelsForState,
  setSingleLayerVisibility,
  validateAppointmentForm,
} from './explorerLogic';

export {
  clampNumber,
  classifyAlbuminuriaFromAcr,
  classifyBloodPressure,
  classifyHbA1cFromPercent,
  computeKdigoGxAStage,
  computeLabVisualModifiers,
  DEFAULT_LAB_STATE,
  getCkdStageFromEgfr,
  getEffectiveUrineAcr,
  IMAGING_TAGS,
  isLabStateModified,
  LAB_PRESETS,
} from './labSimulatorLogic';

export {
  buildBookingContext,
  detectActiveLabMarker,
  formatLabServiceButtonLabel,
  matchRecommendedDoctor,
  resolveLabService,
} from './specialtyLogic';

export {
  parseDeepLinkParams,
  resolveAnatomyLabelMatch,
  resolveValidModuleId,
  resolveValidProcedureId,
} from './deepLinkLogic';

export type { AutoPeelResult } from './autoPeelLogic';
export type { ClinicalGuideEntry } from './clinicalGuideData';
export type { ClinicalGuideTab } from './ClinicalGuideDrawer';
export type { AlbuminuriaStageInfo, KdigoGxAInfo } from './labSimulatorLogic';

export type {
  AblationMode,
  AnatomyLabel,
  BloodPressureLevel,
  BookingContext,
  ComparisonRow,
  ExplorerModule,
  ExplorerViewMode,
  FaqItem,
  HbA1cLevel,
  HospitalLabService,
  ImagingTag,
  KidneyExplorer3DProps,
  LabMarkerKey,
  LabPresetId,
  LabSimulatorState,
  LayerKey,
  LayerState,
  LayerVisibility,
  ModuleId,
  NephronLabel,
  NephronPartId,
  OneCerebroKidneyAiApi,
  ProcedureConfig,
  ProcedureId,
  ProcedureTabId,
  ProteinuriaLevel,
  SpecialtyDoctor,
  StoryStep,
  ViewPresetId,
} from './types';
