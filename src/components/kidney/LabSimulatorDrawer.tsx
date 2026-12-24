"use client";

import React, { useEffect, useRef } from 'react';
import {
  Activity,
  ChevronDown,
  FlaskConical,
  Home,
  RotateCcw,
  ScanLine,
  ShieldAlert,
} from 'lucide-react';
import {
  clampNumber,
  classifyAlbuminuriaFromAcr,
  classifyBloodPressure,
  classifyHbA1cFromPercent,
  computeKdigoGxAStage,
  DEFAULT_LAB_STATE,
  getEffectiveUrineAcr,
  IMAGING_TAGS,
  ImagingTag,
  isLabStateModified,
  LAB_PRESETS,
  LabPresetConfig,
  LabSimulatorState,
} from './labSimulatorLogic';
import { HospitalLabService } from './types';
import { formatLabServiceButtonLabel, resolveLabService } from './specialtyLogic';

interface LabSimulatorDrawerProps {
  labState: LabSimulatorState;
  onChange: (next: LabSimulatorState, markerId?: string) => void;
  onApplyPreset: (preset: LabPresetConfig) => void;
  onReset: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  labServices?: Record<string, HospitalLabService>;
  onBookLabTest?: (labService: HospitalLabService, markerId: string) => void;
}

const GXA_BADGE_CLASSES = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  orange: 'border-orange-200 bg-orange-50 text-orange-800',
  rose: 'border-rose-200 bg-rose-50 text-rose-800',
};

const A_STAGE_BADGE_CLASSES = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  rose: 'border-rose-200 bg-rose-50 text-rose-800',
};

interface LabActionChipProps {
  markerId: string;
  labServices?: Record<string, HospitalLabService>;
  onBookLabTest?: (labService: HospitalLabService, markerId: string) => void;
}

const LabActionChip: React.FC<LabActionChipProps> = ({
  markerId,
  labServices,
  onBookLabTest,
}) => {
  const match = resolveLabService(labServices, markerId);
  if (!match) return null;
  const { key, service } = match;
  const label = formatLabServiceButtonLabel(service);

  return (
    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 rounded-md border border-[#0f2138]/10 bg-[#f6fafe] px-2 py-1">
      <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-[#475b75]">
        {service.reportTime && <span>{service.reportTime}</span>}
        {service.sampleType && (
          <>
            {service.reportTime && <span aria-hidden="true">·</span>}
            <span>{service.sampleType}</span>
          </>
        )}
        {service.isHomeCollectionAvailable && (
          <span className="inline-flex items-center gap-0.5 font-medium text-emerald-700">
            <Home className="h-2.5 w-2.5" />
            <span>Home sample</span>
          </span>
        )}
      </div>
      <button
        type="button"
        data-testid={`book-lab-${key}`}
        onClick={() => onBookLabTest?.(service, key)}
        className="shrink-0 rounded-md bg-[var(--kidney-theme,#0284c7)] px-2 py-0.5 text-[10px] font-semibold text-white transition-opacity hover:opacity-90"
      >
        {label}
      </button>
    </div>
  );
};

export const LabSimulatorDrawer: React.FC<LabSimulatorDrawerProps> = ({
  labState,
  onChange,
  onApplyPreset,
  onReset,
  open,
  onOpenChange,
  labServices,
  onBookLabTest,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const effectiveAcr = getEffectiveUrineAcr(labState);
  const effectiveHbA1cPct =
    labState.hba1cPercent ??
    (labState.hba1c === 'diabetes' ? 7.2 : labState.hba1c === 'prediabetes' ? 6.0 : 5.3);
  const effectiveSys =
    labState.bpSystolic ??
    (labState.bloodPressure === 'high' ? 148 : labState.bloodPressure === 'elevated' ? 130 : 118);
  const effectiveDia =
    labState.bpDiastolic ??
    (labState.bloodPressure === 'high' ? 92 : labState.bloodPressure === 'elevated' ? 84 : 76);

  const kdigo = computeKdigoGxAStage(labState.egfr, effectiveAcr);
  const aStage = classifyAlbuminuriaFromAcr(effectiveAcr);
  const isModified = isLabStateModified(labState);
  const activeImaging = IMAGING_TAGS.find((t) => t.id === labState.imagingTag) ?? null;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open, onOpenChange]);

  const toggleImaging = (tag: ImagingTag) => {
    const nextTag = labState.imagingTag === tag ? null : tag;
    const markerId = tag === 'ultrasound' ? 'usg_kub' : tag;
    onChange({ ...labState, imagingTag: nextTag }, nextTag ? markerId : undefined);
  };

  const handleCreatinine = (val: number) => {
    if (!Number.isFinite(val)) return;
    onChange({ ...labState, creatinine: clampNumber(val, 0.6, 6.0) }, 'creatinine');
  };

  const handleEgfr = (val: number) => {
    if (!Number.isFinite(val)) return;
    onChange({ ...labState, egfr: Math.round(clampNumber(val, 10, 120)) }, 'egfr');
  };

  const handleAcr = (val: number) => {
    if (!Number.isFinite(val)) return;
    const clamped = Math.round(clampNumber(val, 0, 1000));
    onChange(
      {
        ...labState,
        urineAcr: clamped,
        proteinuria: clamped >= 30 ? 'elevated' : 'normal',
      },
      'urine_acr',
    );
  };

  const handleHbA1cPercent = (val: number) => {
    if (!Number.isFinite(val)) return;
    const clamped = clampNumber(val, 4.5, 14.0);
    onChange(
      {
        ...labState,
        hba1cPercent: clamped,
        hba1c: classifyHbA1cFromPercent(clamped),
      },
      'hba1c',
    );
  };

  const handleBpChange = (sys: number, dia: number) => {
    const nextSys = Math.round(clampNumber(sys, 80, 220));
    const nextDia = Math.round(clampNumber(dia, 50, 130));
    onChange(
      {
        ...labState,
        bpSystolic: nextSys,
        bpDiastolic: nextDia,
        bloodPressure: classifyBloodPressure(nextSys, nextDia),
      },
      'blood_pressure',
    );
  };

  const handleBookConfirmatory = () => {
    const match =
      resolveLabService(labServices, 'egfr') ?? resolveLabService(labServices, 'creatinine');
    if (match && onBookLabTest) {
      onBookLabTest(match.service, match.key);
    } else if (onBookLabTest) {
      onBookLabTest(
        {
          id: 'confirmatory-kft',
          testName: 'Repeat Confirmatory KFT (eGFR + Urine ACR)',
          sampleType: 'Blood & Urine',
          reportTime: 'Same day',
        },
        'egfr',
      );
    }
  };

  return (
    <div ref={menuRef} className="pointer-events-auto shrink-0 sm:relative">
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        data-testid="lab-simulator-toggle"
        className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors sm:min-h-[40px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
          open || isModified
            ? 'border-[var(--kidney-theme,#0284c7)]/60 bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)] text-[#0f2138] hover:border-[var(--kidney-theme,#0284c7)]'
            : 'border-[#0f2138]/16 bg-white/94 text-[#0f2138] hover:border-[var(--kidney-theme,#0284c7)]/60 hover:bg-white'
        }`}
      >
        <FlaskConical className="h-3.5 w-3.5 text-[var(--kidney-theme,#0284c7)] sm:h-4 sm:w-4" />
        <span className="sm:hidden">KFT Labs</span>
        <span className="hidden sm:inline">Lab &amp; KFT Simulator</span>
        {isModified && !open && (
          <span
            className="h-1.5 w-1.5 rounded-full bg-[var(--kidney-theme,#0284c7)]"
            aria-label="Active lab simulation"
          />
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#475b75] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="KFT Report and Diagnostics Simulator"
          data-testid="lab-simulator-drawer"
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[445px] w-full overflow-y-auto rounded-xl border border-[#0f2138]/14 bg-white p-3 shadow-[0_18px_45px_rgba(15,33,56,0.16)] sm:left-auto sm:right-0 sm:max-h-[465px] sm:w-[372px] sm:p-3.5"
        >
          <div className="sticky top-0 z-10 -mx-3 -mt-3 mb-2 border-b border-[#0f2138]/10 bg-white px-3 pb-2.5 pt-3 sm:-mx-3.5 sm:-mt-3.5 sm:px-3.5 sm:pt-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold text-[#0f2138] sm:text-sm">
                  Enter Your KFT Report Values
                </h2>
                <p className="text-[11px] text-[#5a6f8a]">Type values or drag sliders for live 3D simulation</p>
              </div>
              <button
                type="button"
                onClick={onReset}
                disabled={!isModified}
                className="inline-flex items-center gap-1 rounded-md border border-[#0f2138]/14 bg-[#f7fafd] px-2 py-1 text-[11px] font-medium text-[#475b75] transition-colors hover:border-[var(--kidney-theme,#0284c7)]/60 hover:text-[#0f2138] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Live KDIGO G-Stage × A-Stage Banner */}
            <div
              data-testid="kdigo-gxa-badge"
              className={`mt-2 rounded-lg border px-3 py-2 ${GXA_BADGE_CLASSES[kdigo.tone]}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold">{kdigo.combinedCode}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wide">
                  KDIGO 2024 Profile
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium leading-snug">{kdigo.combinedSummary}</p>
            </div>
          </div>

          {/* 3 One-Click Presets */}
          <div className="mt-2.5">
            <p className="text-[11px] font-medium text-[#475b75]">One-click presets</p>
            <div className="mt-1 grid grid-cols-1 gap-1">
              {LAB_PRESETS.map((preset) => {
                const isActive =
                  Math.abs(labState.creatinine - preset.state.creatinine) < 0.05 &&
                  labState.egfr === preset.state.egfr &&
                  labState.hba1c === preset.state.hba1c &&
                  labState.bloodPressure === preset.state.bloodPressure &&
                  labState.proteinuria === preset.state.proteinuria &&
                  labState.imagingTag === preset.state.imagingTag;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-lab-preset={preset.id}
                    onClick={() => onApplyPreset(preset)}
                    className={`flex flex-col items-start gap-0.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                      isActive
                        ? 'border-[var(--kidney-theme,#0284c7)] bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)] text-[#0f2138]'
                        : 'border-[#0f2138]/12 bg-[#f7fafd] text-[#243952] hover:border-[var(--kidney-theme,#0284c7)]/45 hover:bg-white'
                    }`}
                  >
                    <span className="text-xs font-medium leading-tight">{preset.label}</span>
                    <span className="text-[10px] leading-tight text-[#5a6f8a]">
                      {preset.shortNote}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="my-2.5 border-t border-[#0f2138]/12" />

          <div className="space-y-3">
            {/* 1. Serum Creatinine (Numeric Input + Slider) */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="lab-creatinine" className="text-xs font-medium text-[#0f2138]">
                  Serum Creatinine
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="lab-creatinine-input"
                    aria-label="Serum Creatinine mg/dL"
                    type="number"
                    min={0.6}
                    max={6.0}
                    step={0.1}
                    value={labState.creatinine}
                    onChange={(e) => handleCreatinine(Number(e.target.value))}
                    className="w-16 rounded border border-[#0f2138]/18 bg-[#f8fbfe] px-1.5 py-0.5 text-right font-mono text-xs font-semibold text-[#0f2138] tabular-nums focus:border-[var(--kidney-theme,#0284c7)] focus:bg-white focus:outline-none"
                  />
                  <span className="text-[10px] text-[#5a6f8a]">mg/dL</span>
                </div>
              </div>
              <input
                id="lab-creatinine"
                type="range"
                min={0.6}
                max={6.0}
                step={0.1}
                value={labState.creatinine}
                onChange={(e) => handleCreatinine(Number(e.target.value))}
                className="mt-1 h-1.5 w-full cursor-pointer accent-[var(--kidney-theme,#0284c7)]"
              />
              <LabActionChip
                markerId="creatinine"
                labServices={labServices}
                onBookLabTest={onBookLabTest}
              />
            </div>

            {/* 2. eGFR (Numeric Input + Slider + Auto-estimate note) */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="lab-egfr" className="text-xs font-medium text-[#0f2138]">
                  eGFR
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="lab-egfr-input"
                    aria-label="eGFR mL/min"
                    type="number"
                    min={10}
                    max={120}
                    step={1}
                    value={labState.egfr}
                    onChange={(e) => handleEgfr(Number(e.target.value))}
                    className="w-14 rounded border border-[#0f2138]/18 bg-[#f8fbfe] px-1.5 py-0.5 text-right font-mono text-xs font-semibold text-[#0f2138] tabular-nums focus:border-[var(--kidney-theme,#0284c7)] focus:bg-white focus:outline-none"
                  />
                  <span className="text-[10px] text-[#5a6f8a]">mL/min</span>
                  <span
                    data-testid="ckd-stage-badge"
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${GXA_BADGE_CLASSES[kdigo.tone]}`}
                  >
                    {kdigo.gStage.code}
                  </span>
                </div>
              </div>
              <input
                id="lab-egfr"
                type="range"
                min={10}
                max={120}
                step={1}
                value={130 - labState.egfr}
                onChange={(e) => handleEgfr(130 - Number(e.target.value))}
                className="mt-1 h-1.5 w-full cursor-pointer accent-[var(--kidney-theme,#0284c7)]"
              />
              <p className="mt-0.5 text-[10px] text-[#5a6f8a]">
                Only have Creatinine? Doctors estimate eGFR using age &amp; sex (CKD-EPI equation).
              </p>
              <LabActionChip
                markerId="egfr"
                labServices={labServices}
                onBookLabTest={onBookLabTest}
              />
            </div>

            {/* 3. Urine ACR (mg/g) -> A1 / A2 / A3 */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="lab-acr" className="text-xs font-medium text-[#0f2138]">
                  Urine ACR
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="lab-acr-input"
                    aria-label="Urine ACR mg/g"
                    type="number"
                    min={0}
                    max={1000}
                    step={5}
                    value={effectiveAcr}
                    onChange={(e) => handleAcr(Number(e.target.value))}
                    className="w-16 rounded border border-[#0f2138]/18 bg-[#f8fbfe] px-1.5 py-0.5 text-right font-mono text-xs font-semibold text-[#0f2138] tabular-nums focus:border-[var(--kidney-theme,#0284c7)] focus:bg-white focus:outline-none"
                  />
                  <span className="text-[10px] text-[#5a6f8a]">mg/g</span>
                  <span
                    data-testid="acr-stage-badge"
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${A_STAGE_BADGE_CLASSES[aStage.tone]}`}
                  >
                    {aStage.code}
                  </span>
                </div>
              </div>
              <input
                id="lab-acr"
                type="range"
                min={0}
                max={600}
                step={5}
                value={Math.min(600, effectiveAcr)}
                onChange={(e) => handleAcr(Number(e.target.value))}
                className="mt-1 h-1.5 w-full cursor-pointer accent-[var(--kidney-theme,#0284c7)]"
              />
              <div className="flex justify-between text-[10px] text-[#5a6f8a]">
                <span>A1 &lt;30 Normal</span>
                <span>A2 30–300 Mod</span>
                <span>A3 &gt;300 Severe</span>
              </div>
              <LabActionChip
                markerId="urine_acr"
                labServices={labServices}
                onBookLabTest={onBookLabTest}
              />
            </div>

            {/* 4. Blood Pressure (mmHg numeric inputs) */}
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1 font-medium text-[#0f2138]">
                  <Activity className="h-3 w-3 text-[#c62232]" />
                  Blood Pressure
                </span>
                <div className="flex items-center gap-1">
                  <input
                    id="lab-bp-sys"
                    aria-label="Systolic BP mmHg"
                    type="number"
                    min={80}
                    max={220}
                    value={effectiveSys}
                    onChange={(e) => handleBpChange(Number(e.target.value), effectiveDia)}
                    className="w-12 rounded border border-[#0f2138]/18 bg-[#f8fbfe] px-1 py-0.5 text-center font-mono text-xs font-semibold text-[#0f2138] tabular-nums focus:border-[var(--kidney-theme,#0284c7)] focus:outline-none"
                  />
                  <span className="text-xs text-[#5a6f8a]">/</span>
                  <input
                    id="lab-bp-dia"
                    aria-label="Diastolic BP mmHg"
                    type="number"
                    min={50}
                    max={130}
                    value={effectiveDia}
                    onChange={(e) => handleBpChange(effectiveSys, Number(e.target.value))}
                    className="w-12 rounded border border-[#0f2138]/18 bg-[#f8fbfe] px-1 py-0.5 text-center font-mono text-xs font-semibold text-[#0f2138] tabular-nums focus:border-[var(--kidney-theme,#0284c7)] focus:outline-none"
                  />
                  <span className="text-[10px] text-[#5a6f8a]">mmHg</span>
                </div>
              </div>
              <p className="mt-0.5 text-[10px] text-[#5a6f8a]">
                KDIGO target: &lt;120 mmHg systolic when tolerated &amp; approved by your doctor.
              </p>
            </div>

            {/* 5. HbA1c (%) numeric input + slider */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="lab-hba1c" className="text-xs font-medium text-[#0f2138]">
                  HbA1c (Blood Sugar)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="lab-hba1c-input"
                    aria-label="HbA1c percentage"
                    type="number"
                    min={4.5}
                    max={14.0}
                    step={0.1}
                    value={effectiveHbA1cPct}
                    onChange={(e) => handleHbA1cPercent(Number(e.target.value))}
                    className="w-14 rounded border border-[#0f2138]/18 bg-[#f8fbfe] px-1.5 py-0.5 text-right font-mono text-xs font-semibold text-[#0f2138] tabular-nums focus:border-[var(--kidney-theme,#0284c7)] focus:outline-none"
                  />
                  <span className="text-[10px] text-[#5a6f8a]">%</span>
                </div>
              </div>
              <input
                id="lab-hba1c"
                type="range"
                min={4.5}
                max={12.0}
                step={0.1}
                value={Math.min(12, effectiveHbA1cPct)}
                onChange={(e) => handleHbA1cPercent(Number(e.target.value))}
                className="mt-1 h-1.5 w-full cursor-pointer accent-[var(--kidney-theme,#0284c7)]"
              />
              <LabActionChip
                markerId="hba1c"
                labServices={labServices}
                onBookLabTest={onBookLabTest}
              />
            </div>
          </div>

          {/* Book Repeat Confirmatory Test CTA */}
          {onBookLabTest && (
            <button
              type="button"
              data-testid="book-confirmatory-test-btn"
              onClick={handleBookConfirmatory}
              className="mt-3 w-full rounded-lg bg-[#0f2138] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--kidney-theme,#0284c7)]"
            >
              Book Repeat Confirmatory Test at Hospital Lab
            </button>
          )}

          <div className="my-2.5 border-t border-[#0f2138]/12" />

          {/* 6. Imaging Tags + In-house Lab Booking Chips */}
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#475b75]">
              <ScanLine className="h-3.5 w-3.5 text-[var(--kidney-theme,#0284c7)]" />
              <span>Imaging &amp; test highlights</span>
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {IMAGING_TAGS.map((tag) => {
                const selected = labState.imagingTag === tag.id;
                const mappedKey = tag.id === 'ultrasound' ? 'usg_kub' : tag.id;
                const labMatch = resolveLabService(labServices, mappedKey);
                return (
                  <div
                    key={tag.id}
                    className={`flex flex-col gap-1 rounded-md border p-1 transition-colors ${
                      selected
                        ? 'border-[var(--kidney-theme,#0284c7)] bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)]'
                        : 'border-[#0f2138]/12 bg-[#f7fafd]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={selected}
                      data-imaging-tag={tag.id}
                      onClick={() => toggleImaging(tag.id)}
                      className={`w-full rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                        selected
                          ? 'text-[var(--kidney-theme,#0284c7)]'
                          : 'text-[#243952] hover:text-[#0f2138]'
                      }`}
                    >
                      {tag.label}
                    </button>
                    {labMatch && (
                      <button
                        type="button"
                        data-testid={`book-lab-${labMatch.key}`}
                        onClick={() => onBookLabTest?.(labMatch.service, labMatch.key)}
                        className="w-full rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[var(--kidney-theme,#0284c7)] ring-1 ring-[#0f2138]/10 transition-colors hover:bg-[var(--kidney-theme,#0284c7)] hover:text-white"
                      >
                        {formatLabServiceButtonLabel(labMatch.service)}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {activeImaging && (
              <p className="mt-2 rounded-lg border border-[var(--kidney-theme,#0284c7)]/25 bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_8%,white)] px-2.5 py-2 text-[11px] leading-snug text-[#243952]">
                <strong className="font-semibold text-[#0f2138]">{activeImaging.label}:</strong>{' '}
                {activeImaging.detects}
              </p>
            )}
          </div>

          <p className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-[#f4f7fb] px-2.5 py-2 text-[10px] leading-snug text-[#475b75]">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5a6f8a]" />
            <span>
              Simulated lab values are for patient education only and are{' '}
              <strong className="font-medium text-[#243952]">not a medical diagnosis</strong>.
              Confirm chronicity with repeat eGFR/ACR over ≥3 months.
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export { DEFAULT_LAB_STATE };
