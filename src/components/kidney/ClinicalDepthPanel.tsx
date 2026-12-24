"use client";

import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Eye,
  FlaskConical,
  Network,
  Pill,
  ShieldAlert,
  Utensils,
  X,
} from 'lucide-react';
import {
  MACRO_ANATOMY_LIST,
  MACRO_HOTSPOTS,
  MacroSubLayerVisibility,
} from '../../data/macroAnatomy';
import {
  KIDNEY_PHYSIOLOGY_MECHANISMS,
  PhysiologyMechanismId,
} from '../../data/kidneyPhysiology';
import {
  ANTIBIOTIC_CLASSES,
  EXPANDED_DIAGNOSTIC_TESTS,
  IMAGING_COMPARISON,
  KIDNEY_MEDS_AND_DIAGNOSTICS_DATA,
  MEDICATION_SAFETY_DISCLAIMER,
  NEPHROTOXIC_WARNINGS,
} from '../../data/kidneyMedsAndDiagnostics';
import { DietTierId, KIDNEY_DIET_TIERS } from '../../data/kidneyDietTiers';

export type ClinicalDepthTab = 'macro' | 'physiology' | 'meds' | 'diet';

interface ClinicalDepthPanelProps {
  open: boolean;
  onClose: () => void;
  initialTab?: ClinicalDepthTab;
  macroVisible: boolean;
  onToggleMacroVisible: (visible: boolean) => void;
  macroSubLayers: MacroSubLayerVisibility;
  onChangeMacroSubLayers: (next: MacroSubLayerVisibility) => void;
  activeHotspotId: string | null;
  onSelectHotspot: (hotspotId: string | null) => void;
  activePhysiologyId: PhysiologyMechanismId | null;
  onSelectPhysiology: (id: PhysiologyMechanismId | null) => void;
}

export const ClinicalDepthPanel: React.FC<ClinicalDepthPanelProps> = ({
  open,
  onClose,
  initialTab = 'macro',
  macroVisible,
  onToggleMacroVisible,
  macroSubLayers,
  onChangeMacroSubLayers,
  activeHotspotId,
  onSelectHotspot,
  activePhysiologyId,
  onSelectPhysiology,
}) => {
  const [activeTab, setActiveTab] = useState<ClinicalDepthTab>(initialTab);
  const [medSubTab, setMedSubTab] = useState<'diagnostics' | 'antibiotics'>('diagnostics');
  const [activeTierId, setActiveTierId] = useState<DietTierId>('tier1');
  const [activePhysioStep, setActivePhysioStep] = useState<number>(1);

  useEffect(() => {
    if (open) setActiveTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const currentMechanism =
    KIDNEY_PHYSIOLOGY_MECHANISMS.find((m) => m.id === (activePhysiologyId ?? 'raas')) ??
    KIDNEY_PHYSIOLOGY_MECHANISMS[0];
  const currentTier =
    KIDNEY_DIET_TIERS.find((t) => t.id === activeTierId) ?? KIDNEY_DIET_TIERS[0];

  const tabs: Array<{ id: ClinicalDepthTab; label: string; icon: React.ReactNode }> = [
    { id: 'macro', label: 'Macro', icon: <Network className="h-3 w-3" /> },
    { id: 'physiology', label: 'Works', icon: <Activity className="h-3 w-3" /> },
    { id: 'meds', label: 'Meds & Labs', icon: <Pill className="h-3 w-3" /> },
    { id: 'diet', label: 'Diet Tiers', icon: <Utensils className="h-3 w-3" /> },
  ];

  const toggleSubLayer = (key: keyof MacroSubLayerVisibility) => {
    if (!macroVisible) onToggleMacroVisible(true);
    onChangeMacroSubLayers({
      ...macroSubLayers,
      [key]: !macroSubLayers[key],
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Clinical Depth and Care Guide"
      data-testid="clinical-depth-panel"
      className="pointer-events-auto absolute bottom-3 left-3 right-3 top-14 z-40 flex flex-col overflow-hidden rounded-xl border border-[#0f2138]/16 bg-white/97 shadow-[0_22px_54px_rgba(15,33,56,0.18)] backdrop-blur-md sm:bottom-[128px] sm:left-4 sm:right-auto sm:top-16 sm:max-h-none sm:w-[404px]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#0f2138]/10 px-4 py-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--kidney-theme,#0284c7)]">
            Clinical Depth &amp; Care Guide
          </p>
          <h2 className="truncate text-sm font-semibold text-[#0f2138]">
            {activeTab === 'macro' && 'Macro Vessels, Nerves & Fascia'}
            {activeTab === 'physiology' && 'How Your Kidney Works'}
            {activeTab === 'meds' && 'Diagnostics, Antibiotics & Drug Safety'}
            {activeTab === 'diet' && 'Tiered Nutrition & Recovery Guide'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close clinical depth panel"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#475b75] transition-colors hover:bg-[#eef4fa] hover:text-[#0f2138]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 4 Clean Module Tabs */}
      <div
        role="tablist"
        aria-label="Clinical depth modules"
        className="grid grid-cols-4 gap-1 border-b border-[#0f2138]/10 bg-[#f4f8fc] p-1.5"
      >
        {tabs.map((tab) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-testid={`depth-tab-${tab.id}`}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'physiology' && !activePhysiologyId) {
                  onSelectPhysiology('raas');
                }
              }}
              className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-colors ${
                selected
                  ? 'bg-[var(--kidney-theme,#0284c7)] text-white shadow-xs'
                  : 'text-[#475b75] hover:bg-white/75 hover:text-[#0f2138]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3 text-xs leading-relaxed text-[#243952]">
        {/* MODULE 1: MACRO-ANATOMY */}
        {activeTab === 'macro' && (
          <div className="space-y-3" data-testid="depth-panel-macro">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[#0f2138]/12 bg-[#f5f9fd] px-3 py-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#0f2138]">
                  3D Macro Vessels &amp; Nerves
                </p>
                <p className="text-[10px] text-[#5a6f8a]">
                  Aorta, IVC, T10–L1 plexus, lymph nodes &amp; Gerota&apos;s fascia
                </p>
              </div>
              <button
                type="button"
                data-testid="depth-macro-switch"
                aria-pressed={macroVisible}
                onClick={() => onToggleMacroVisible(!macroVisible)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  macroVisible
                    ? 'border-[var(--kidney-theme,#0284c7)] bg-[var(--kidney-theme,#0284c7)] text-white'
                    : 'border-[#0f2138]/14 bg-white text-[#0f2138] hover:border-[var(--kidney-theme,#0284c7)]/60'
                }`}
              >
                <Eye className="h-3 w-3" />
                <span>{macroVisible ? 'Shown' : 'Show'}</span>
              </button>
            </div>

            {/* Quick Sub-Layer Toggles */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['arterial', 'Arteries & Aorta'],
                  ['venous', 'Veins & IVC'],
                  ['nerves', 'Nerves (T10–L1)'],
                  ['referredPainMap', 'Pain Map'],
                  ['lymphatics', 'Lymph Nodes'],
                  ['fascia', "Gerota's Fascia"],
                ] as Array<[keyof MacroSubLayerVisibility, string]>
              ).map(([key, label]) => {
                const on = macroVisible && macroSubLayers[key];
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleSubLayer(key)}
                    className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors ${
                      on
                        ? 'border-[var(--kidney-theme,#0284c7)]/60 bg-[#eef7ff] text-[#0369a1]'
                        : 'border-[#0f2138]/12 bg-white text-[#5a6f8a] hover:text-[#0f2138]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Plain-English Layer Cards */}
            <div className="space-y-2">
              {MACRO_ANATOMY_LIST.map((layer) => {
                const layerHotspots = MACRO_HOTSPOTS.filter((h) => h.layerId === layer.id);
                return (
                  <div
                    key={layer.id}
                    className="rounded-lg border border-[#0f2138]/10 bg-[#f8fbfe] p-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: layer.colorHex }}
                        aria-hidden="true"
                      />
                      <h3 className="text-[12px] font-semibold text-[#0f2138]">{layer.title}</h3>
                    </div>
                    <p className="mt-1 rounded bg-white px-2 py-1 text-[10px] font-medium text-[#334862]">
                      {layer.pathway}
                    </p>
                    <p className="mt-1.5 text-[11px] text-[#334862]">{layer.summary}</p>
                    {layer.surgicalRelevance && (
                      <p className="mt-1 text-[10px] font-medium text-[#0369a1]">
                        Surgical note: {layer.surgicalRelevance}
                      </p>
                    )}
                    {layerHotspots.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {layerHotspots.map((hs) => {
                          const isSelected = activeHotspotId === hs.id;
                          return (
                            <button
                              key={hs.id}
                              type="button"
                              onClick={() => {
                                if (!macroVisible) onToggleMacroVisible(true);
                                onSelectHotspot(isSelected ? null : hs.id);
                              }}
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                                isSelected
                                  ? 'border-[var(--kidney-theme,#0284c7)] bg-[var(--kidney-theme,#0284c7)] text-white'
                                  : 'border-[#0f2138]/14 bg-white text-[#475b75] hover:border-[var(--kidney-theme,#0284c7)]/60'
                              }`}
                            >
                              Focus: {hs.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MODULE 2: PHYSIOLOGY MINI-VISUALIZER */}
        {activeTab === 'physiology' && (
          <div className="space-y-3" data-testid="depth-panel-physiology">
            <div className="grid grid-cols-2 gap-1.5">
              {KIDNEY_PHYSIOLOGY_MECHANISMS.map((m) => {
                const selected = currentMechanism.id === m.id && activePhysiologyId !== null;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`physio-btn-${m.id}`}
                    aria-pressed={selected}
                    onClick={() => {
                      onSelectPhysiology(m.id);
                      setActivePhysioStep(1);
                    }}
                    className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      selected
                        ? 'border-[var(--kidney-theme,#0284c7)] bg-[#eef7ff] text-[#0f2138]'
                        : 'border-[#0f2138]/12 bg-[#f8fbfe] text-[#334862] hover:bg-white'
                    }`}
                  >
                    <p className="text-[11px] font-semibold leading-tight">{m.shortTitle}</p>
                    <p className="mt-0.5 truncate text-[10px] text-[#5a6f8a]">{m.zoneLabel}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-[#0f2138]/10 bg-[#f8fbfe] p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[13px] font-semibold text-[#0f2138]">
                    {currentMechanism.title}
                  </h3>
                  <p className="text-[11px] text-[#5a6f8a]">{currentMechanism.tagline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPhysiology(null)}
                  className="shrink-0 rounded border border-[#0f2138]/14 bg-white px-2 py-0.5 text-[10px] font-medium text-[#475b75] hover:text-[#0f2138]"
                >
                  Stop Pulse
                </button>
              </div>
              <p className="mt-2 text-[11px] text-[#243952]">{currentMechanism.summary}</p>

              {/* 4-Step Flow Chain */}
              <div className="mt-2.5 space-y-1.5">
                {currentMechanism.steps.map((s) => {
                  const active = activePhysioStep === s.step;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => {
                        onSelectPhysiology(currentMechanism.id);
                        setActivePhysioStep(s.step);
                      }}
                      className={`w-full rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'border-[var(--kidney-theme,#0284c7)] bg-white shadow-xs'
                          : 'border-[#0f2138]/8 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                          style={{ backgroundColor: currentMechanism.accentHex }}
                        >
                          {s.step}
                        </span>
                        <span className="text-[11px] font-semibold text-[#0f2138]">{s.label}</span>
                        {s.step < 4 && (
                          <ArrowRight className="ml-auto h-3 w-3 shrink-0 text-[#94a3b8]" />
                        )}
                      </div>
                      <p className="mt-0.5 pl-5 text-[10px] text-[#334862]">{s.detail}</p>
                    </button>
                  );
                })}
              </div>

              <p className="mt-2.5 rounded-md border border-[#0284c7]/25 bg-[#f0f7fd] px-2.5 py-1.5 text-[11px] text-[#0c4a6e]">
                {currentMechanism.clinicalLink}
              </p>
            </div>
          </div>
        )}

        {/* MODULE 3: DIAGNOSTICS, ANTIBIOTICS & DRUG SAFETY */}
        {activeTab === 'meds' && (
          <div className="space-y-2.5" data-testid="depth-panel-meds">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#eef4fa] p-0.5">
              <button
                type="button"
                data-testid="meds-subtab-diagnostics"
                onClick={() => setMedSubTab('diagnostics')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                  medSubTab === 'diagnostics'
                    ? 'bg-white text-[#0f2138] shadow-xs'
                    : 'text-[#475b75] hover:text-[#0f2138]'
                }`}
              >
                <FlaskConical className="h-3 w-3" />
                <span>Expanded Diagnostics</span>
              </button>
              <button
                type="button"
                data-testid="meds-subtab-antibiotics"
                onClick={() => setMedSubTab('antibiotics')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                  medSubTab === 'antibiotics'
                    ? 'bg-white text-[#0f2138] shadow-xs'
                    : 'text-[#475b75] hover:text-[#0f2138]'
                }`}
              >
                <ShieldAlert className="h-3 w-3" />
                <span>Antibiotics &amp; Safety</span>
              </button>
            </div>

            {medSubTab === 'diagnostics' ? (
              <div className="space-y-2.5">
                <div className="space-y-1.5">
                  {EXPANDED_DIAGNOSTIC_TESTS.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-lg border border-[#0f2138]/10 bg-[#f8fbfe] p-2.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[11px] font-semibold text-[#0f2138]">{t.name}</h3>
                        <span className="shrink-0 rounded bg-[#eef4fa] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[#475b75]">
                          {t.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] font-medium text-[#0369a1]">
                        Typical: {t.normalSummary}
                      </p>
                      <p className="mt-1 text-[10px] text-[#334862]">{t.whatItChecks}</p>
                      <p className="mt-0.5 text-[10px] text-[#5a6f8a]">{t.whyItMatters}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="mb-1.5 text-[11px] font-semibold text-[#0f2138]">
                    Kidney Imaging Comparison
                  </h3>
                  <div className="space-y-1.5">
                    {IMAGING_COMPARISON.map((im) => (
                      <div
                        key={im.id}
                        className="rounded-lg border border-[#0f2138]/10 bg-white px-2.5 py-2"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#0f2138]">
                            {im.modality}
                          </span>
                          <span className="text-[10px] font-medium text-[#0d9488]">
                            {im.radiation}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-[#334862]">{im.bestFor}</p>
                        <p className="mt-0.5 text-[10px] text-[#5a6f8a]">{im.notes}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div
                  data-testid="med-safety-disclaimer"
                  className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-2 text-[10px] font-semibold text-sky-950"
                >
                  {MEDICATION_SAFETY_DISCLAIMER}
                </div>

                <p className="text-[10px] text-[#475b75]">
                  {KIDNEY_MEDS_AND_DIAGNOSTICS_DATA.cultureNote}
                </p>

                <div className="space-y-1.5">
                  {ANTIBIOTIC_CLASSES.map((ab) => (
                    <div
                      key={ab.id}
                      className={`rounded-lg border p-2.5 ${
                        ab.lowerUtiOnly
                          ? 'border-amber-300 bg-amber-50/70'
                          : 'border-[#0f2138]/10 bg-[#f8fbfe]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[11px] font-semibold text-[#0f2138]">{ab.className}</h3>
                        {ab.lowerUtiOnly && (
                          <span className="shrink-0 rounded bg-amber-200/80 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-950">
                            Lower UTI only
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[10px] text-[#475b75]">{ab.examples}</p>
                      <p className="mt-1 text-[10px] text-[#243952]">{ab.keyNote}</p>
                      <p className="mt-1 text-[10px] font-medium text-[#0369a1]">
                        {ab.renalDoseNote}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Nephrotoxic Warning List */}
                <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-900">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <span>Ask Your Doctor Before Taking (Nephrotoxic Warnings)</span>
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {NEPHROTOXIC_WARNINGS.map((w) => (
                      <div
                        key={w.id}
                        className="rounded-md border border-rose-200/70 bg-white/85 px-2.5 py-1.5"
                      >
                        <p className="text-[11px] font-semibold text-rose-950">
                          {w.name}{' '}
                          <span className="font-normal text-[#5a6f8a]">({w.examples})</span>
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#334862]">{w.riskSummary}</p>
                        <p className="mt-0.5 text-[10px] font-medium text-rose-800">
                          {w.saferQuestion}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODULE 4: 4-TIER NUTRITION & LIFESTYLE GUIDE */}
        {activeTab === 'diet' && (
          <div className="space-y-2.5" data-testid="depth-panel-diet">
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
              {KIDNEY_DIET_TIERS.map((tier) => {
                const selected = tier.id === activeTierId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    data-testid={`diet-tier-${tier.id}`}
                    aria-pressed={selected}
                    onClick={() => setActiveTierId(tier.id)}
                    className={`rounded-md border px-2 py-1.5 text-center text-[10px] font-semibold transition-colors ${
                      selected
                        ? 'text-white shadow-xs'
                        : 'border-[#0f2138]/12 bg-[#f8fbfe] text-[#475b75] hover:bg-white'
                    }`}
                    style={
                      selected
                        ? { backgroundColor: tier.accentHex, borderColor: tier.accentHex }
                        : undefined
                    }
                  >
                    <span className="block">{tier.badge}</span>
                    <span className="block truncate font-normal opacity-90">{tier.shortTitle}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-[#0f2138]/10 bg-[#f8fbfe] p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className="text-[10px] font-bold uppercase tracking-wide"
                    style={{ color: currentTier.accentHex }}
                  >
                    {currentTier.badge}
                  </span>
                  <h3 className="text-[13px] font-semibold text-[#0f2138]">{currentTier.title}</h3>
                  <p className="text-[10px] text-[#5a6f8a]">{currentTier.subtitle}</p>
                </div>
              </div>

              <p className="mt-2 rounded-md border border-[#0f2138]/10 bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#0f2138]">
                {currentTier.dailyRule}
              </p>

              <div className="mt-2.5 space-y-2">
                {currentTier.items.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-[#0f2138]/8 bg-white px-2.5 py-2"
                  >
                    <p className="text-[11px] font-semibold text-[#0f2138]">{item.label}</p>
                    <p className="mt-0.5 text-[10px] text-[#334862]">{item.guidance}</p>
                    <p className="mt-1 text-[10px] font-medium text-[#0f766e]">
                      Examples: {item.foodExamples}
                    </p>
                  </div>
                ))}
              </div>

              {currentTier.redFlags && currentTier.redFlags.length > 0 && (
                <div className="mt-2.5 rounded-lg border border-amber-300 bg-amber-50/85 p-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-950">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>Red-Flag Recovery Signs (Seek Urgent Care)</span>
                  </p>
                  <ul className="mt-1 space-y-0.5 text-[10px] text-amber-950">
                    {currentTier.redFlags.map((flag) => (
                      <li key={flag}>• {flag}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[#0f2138]/10 bg-[#f4f8fc] px-4 py-2 text-[10px] font-medium text-[#475b75]">
        Clinical Depth Educational Reference (KDIGO 2024 / AUA 2026) — Not a Diagnosis
      </div>
    </div>
  );
};
