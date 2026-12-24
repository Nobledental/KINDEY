"use client";

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ListChecks,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DISEASE_CLINICAL_GUIDES,
  GUIDELINE_CITATION_FOOTER,
  PROCEDURE_CLINICAL_GUIDES,
} from './clinicalGuideData';
import { ModuleId, ProcedureId, StoryStep } from './types';

export type ClinicalGuideTab = 'causes' | 'steps' | 'postcare';

interface ClinicalGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  moduleId: ModuleId;
  procedureId: ProcedureId | null;
  steps: [StoryStep, StoryStep, StoryStep, StoryStep];
  currentStep: 1 | 2 | 3 | 4;
  onSelectStep: (step: 1 | 2 | 3 | 4) => void;
  initialTab?: ClinicalGuideTab;
}

export const ClinicalGuideDrawer: React.FC<ClinicalGuideDrawerProps> = ({
  open,
  onClose,
  moduleId,
  procedureId,
  steps,
  currentStep,
  onSelectStep,
  initialTab = 'causes',
}) => {
  const [activeTab, setActiveTab] = useState<ClinicalGuideTab>(initialTab);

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

  const entry = procedureId
    ? PROCEDURE_CLINICAL_GUIDES[procedureId]
    : DISEASE_CLINICAL_GUIDES[moduleId];

  const tabs: Array<{ id: ClinicalGuideTab; label: string; icon: React.ReactNode }> = [
    { id: 'causes', label: 'Causes & Risks', icon: <Sparkles className="h-3 w-3" /> },
    { id: 'steps', label: "How It's Done", icon: <ListChecks className="h-3 w-3" /> },
    { id: 'postcare', label: 'Post-Care', icon: <ShieldCheck className="h-3 w-3" /> },
  ];

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={`${entry.heading} Clinical Guide`}
      data-testid="clinical-guide-drawer"
      className="pointer-events-auto absolute bottom-3 left-3 right-3 top-14 z-40 flex flex-col overflow-hidden rounded-xl border border-[#0f2138]/16 bg-white/97 shadow-[0_20px_50px_rgba(15,33,56,0.18)] backdrop-blur-md sm:bottom-auto sm:left-4 sm:right-auto sm:top-16 sm:max-h-[470px] sm:w-[392px]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#0f2138]/10 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--kidney-theme,#0284c7)]">
            <BookOpen className="h-3 w-3 shrink-0" />
            <span className="truncate">{entry.guidelineTag}</span>
          </div>
          <h2 className="mt-0.5 truncate text-sm font-semibold text-[#0f2138]">{entry.heading}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close clinical guide"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#475b75] transition-colors hover:bg-[#eef4fa] hover:text-[#0f2138]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 3 Clean Tabs */}
      <div
        role="tablist"
        aria-label="Clinical guide sections"
        className="grid grid-cols-3 gap-1 border-b border-[#0f2138]/10 bg-[#f4f8fc] p-1.5"
      >
        {tabs.map((tab) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-testid={`clinical-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors ${
                selected
                  ? 'bg-[var(--kidney-theme,#0284c7)] text-white shadow-xs'
                  : 'text-[#475b75] hover:bg-white/70 hover:text-[#0f2138]'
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
        {activeTab === 'causes' && (
          <div className="space-y-2.5" data-testid="clinical-panel-causes">
            <p className="text-[11px] font-semibold text-[#0f2138]">
              {procedureId ? 'When & why this option is chosen' : 'Common causes & risk factors'}
            </p>
            <ul className="space-y-2">
              {entry.causes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-lg border border-[#0f2138]/8 bg-[#f8fbfe] px-3 py-2"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--kidney-theme,#0284c7)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'steps' && (
          <div className="space-y-2" data-testid="clinical-panel-steps">
            <p className="text-[11px] font-semibold text-[#0f2138]">
              Synced step-by-step walkthrough (tap any step to animate in 3D)
            </p>
            <div className="space-y-1.5">
              {steps.map((s) => {
                const active = s.step === currentStep;
                return (
                  <button
                    key={s.step}
                    type="button"
                    data-testid={`clinical-step-${s.step}`}
                    onClick={() => onSelectStep(s.step)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[var(--kidney-theme,#0284c7)] bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)]'
                        : 'border-[#0f2138]/10 bg-[#f8fbfe] hover:border-[var(--kidney-theme,#0284c7)]/45 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          active
                            ? 'bg-[var(--kidney-theme,#0284c7)] text-white'
                            : 'bg-[#e6eef7] text-[#475b75]'
                        }`}
                      >
                        {s.step}
                      </span>
                      <span className="font-semibold text-[#0f2138]">{s.title}</span>
                    </div>
                    <p className="mt-1 pl-7 text-[11px] text-[#334862]">{s.explanation}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'postcare' && (
          <div className="space-y-2.5" data-testid="clinical-panel-postcare">
            <p className="text-[11px] font-medium text-[#475b75]">{entry.postCare.summary}</p>
            <ul className="space-y-1.5">
              {entry.postCare.points.map((pt) => (
                <li
                  key={pt}
                  className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-3 py-2 text-[#1e3a2f]"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            {entry.postCare.redFlags && entry.postCare.redFlags.length > 0 && (
              <div className="mt-2 rounded-lg border border-amber-300/80 bg-amber-50/80 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>When to seek urgent care</span>
                </p>
                <ul className="mt-1.5 space-y-1 text-[11px] text-amber-950">
                  {entry.postCare.redFlags.map((flag) => (
                    <li key={flag} className="flex items-start gap-1.5">
                      <span aria-hidden="true">•</span>
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Required Guideline Citation Footer */}
      <div
        data-testid="guideline-citation-footer"
        className="border-t border-[#0f2138]/10 bg-[#f4f8fc] px-4 py-2 text-[10px] font-medium text-[#475b75]"
      >
        {GUIDELINE_CITATION_FOOTER}
      </div>
    </div>
  );
};
