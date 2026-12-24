import {
  ANATOMY_LABELS,
  AnatomyLabel,
  EXPLORER_MODULES,
  LayerKey,
  LayerState,
  LayerVisibility,
  ModuleId,
  VIEW_PRESETS,
  ViewPresetId,
} from './kidneyData';

export interface AppointmentFormInput {
  fullName: string;
  phone: string;
  email: string;
  topic: ModuleId;
  preferredDate: string;
  notes: string;
}

export interface AppointmentValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof AppointmentFormInput, string>>;
}

export interface LabelProjectionInput {
  anchorX: number; // viewport pixel x
  anchorY: number; // viewport pixel y
  side: 'left' | 'right';
  viewportWidth: number;
  viewportHeight: number;
  boxWidth?: number;
  boxHeight?: number;
}

export interface LabelLayout {
  dotX: number;
  dotY: number;
  elbowX: number;
  elbowY: number;
  cardX: number;
  cardY: number;
  alignRight: boolean;
}

export function getModuleById(id: ModuleId) {
  return EXPLORER_MODULES.find((mod) => mod.id === id) ?? EXPLORER_MODULES[0];
}

export function getPresetLayers(preset: ViewPresetId): LayerState {
  return { ...VIEW_PRESETS[preset].layers };
}

export function setSingleLayerVisibility(
  current: LayerState,
  key: LayerKey,
  visibility: LayerVisibility,
): LayerState {
  return {
    ...current,
    [key]: visibility,
  };
}

export function detectActivePreset(layers: LayerState): ViewPresetId | null {
  const keys: LayerKey[] = ['outerShell', 'filteringTissue', 'urineFunnel', 'bloodVessels'];
  for (const presetId of Object.keys(VIEW_PRESETS) as ViewPresetId[]) {
    const presetLayers = VIEW_PRESETS[presetId].layers;
    if (keys.every((k) => presetLayers[k] === layers[k])) {
      return presetId;
    }
  }
  return null;
}

export function advanceStoryStep(currentStep: 1 | 2 | 3 | 4): 1 | 2 | 3 | 4 {
  return currentStep === 4 ? 1 : ((currentStep + 1) as 1 | 2 | 3 | 4);
}

export function getVisibleLabelsForState(
  moduleId: ModuleId,
  step: 1 | 2 | 3 | 4,
): AnatomyLabel[] {
  return ANATOMY_LABELS.filter((label) => {
    if (!label.modules.includes(moduleId)) return false;
    if (label.minStep !== undefined && step < label.minStep) return false;
    if (label.maxStep !== undefined && step > label.maxStep) return false;
    return true;
  });
}

export function computeLeaderLabelLayout(input: LabelProjectionInput): LabelLayout {
  const boxWidth = input.boxWidth ?? 168;
  const boxHeight = input.boxHeight ?? 48;
  const padX = 14;
  const padTop = 70;
  const padBottom = 142;

  const dotX = Math.max(padX, Math.min(input.viewportWidth - padX, input.anchorX));
  const dotY = Math.max(padTop, Math.min(input.viewportHeight - padBottom, input.anchorY));

  const isNarrow = input.viewportWidth < 640;
  const dx = isNarrow ? 26 : 58;
  const dy = isNarrow ? -18 : -22;

  const preferredRight = input.side === 'right';
  const canFitRight = dotX + dx + boxWidth + padX <= input.viewportWidth;
  const canFitLeft = dotX - dx - boxWidth - padX >= 0;

  let alignRight = preferredRight;
  if (preferredRight && !canFitRight && canFitLeft) alignRight = false;
  if (!preferredRight && !canFitLeft && canFitRight) alignRight = true;

  const elbowX = alignRight
    ? Math.min(input.viewportWidth - boxWidth - padX - 8, dotX + dx * 0.55)
    : Math.max(boxWidth + padX + 8, dotX - dx * 0.55);
  const elbowY = Math.max(padTop + 8, Math.min(input.viewportHeight - padBottom - 8, dotY + dy));

  const rawCardX = alignRight ? elbowX + 18 : elbowX - 18 - boxWidth;
  const cardX = Math.max(padX, Math.min(input.viewportWidth - boxWidth - padX, rawCardX));
  const cardY = Math.max(
    padTop,
    Math.min(input.viewportHeight - padBottom - boxHeight, elbowY - boxHeight / 2),
  );

  return {
    dotX,
    dotY,
    elbowX,
    elbowY,
    cardX,
    cardY,
    alignRight,
  };
}

export function validateAppointmentForm(input: AppointmentFormInput): AppointmentValidationResult {
  const errors: AppointmentValidationResult['errors'] = {};
  const trimmedName = input.fullName.trim();
  const trimmedPhone = input.phone.trim();
  const trimmedEmail = input.email.trim();

  if (trimmedName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const digits = trimmedPhone.replace(/\D/g, '');
  if (digits.length < 7) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (trimmedEmail.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.preferredDate.trim()) {
    errors.preferredDate = 'Please pick a preferred visit date.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatLayerOpacity(visibility: LayerVisibility): number {
  if (visibility === 'show') return 1;
  if (visibility === 'ghost') return 0.25;
  return 0;
}
