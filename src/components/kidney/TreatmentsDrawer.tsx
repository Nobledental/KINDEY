"use client";

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Flame, Snowflake, Stethoscope } from 'lucide-react';
import {
  AblationMode,
  getProcedureById,
  getProceduresByTab,
  PROCEDURE_TABS,
  ProcedureId,
  ProcedureTabId,
} from './proceduresData';

interface TreatmentsDrawerProps {
  activeProcedureId: ProcedureId | null;
  ablationMode: AblationMode;
  onSelectProcedure: (id: ProcedureId) => void;
  onClearProcedure: () => void;
  onChangeAblationMode: (mode: AblationMode) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showFees?: boolean;
}

export const TreatmentsDrawer: React.FC<TreatmentsDrawerProps> = ({
  activeProcedureId,
  ablationMode,
  onSelectProcedure,
  onClearProcedure,
  onChangeAblationMode,
  open,
  onOpenChange,
  showFees = true,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<ProcedureTabId>('stones');

  useEffect(() => {
    if (activeProcedureId) {
      const proc = getProcedureById(activeProcedureId);
      setActiveTab(proc.tab);
    }
  }, [activeProcedureId]);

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

  const tabProcedures = getProceduresByTab(activeTab);

  return (
    <div ref={menuRef} className="pointer-events-auto shrink-0">
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        data-testid="treatments-toggle"
        className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors sm:min-h-[40px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
          open || activeProcedureId
            ? 'border-[var(--kidney-theme,#0284c7)]/60 bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)] text-[#0f2138] hover:border-[var(--kidney-theme,#0284c7)]'
            : 'border-[#0f2138]/16 bg-white/94 text-[#0f2138] hover:border-[var(--kidney-theme,#0284c7)]/60 hover:bg-white'
        }`}
      >
        <Stethoscope className="h-3.5 w-3.5 text-[var(--kidney-theme,#0284c7)] sm:h-4 sm:w-4" />
        <span>Treatments</span>
        {activeProcedureId && !open && (
          <span
            className="h-1.5 w-1.5 rounded-full bg-[var(--kidney-theme,#0284c7)]"
            aria-label="Active procedure preview"
          />
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#475b75] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Treatments and Procedures"
          data-testid="treatments-drawer"
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[430px] w-full overflow-y-auto rounded-xl border border-[#0f2138]/14 bg-white p-3 shadow-[0_18px_45px_rgba(15,33,56,0.16)] sm:left-0 sm:right-auto sm:max-h-[440px] sm:w-[362px] sm:p-3.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold text-[#0f2138] sm:text-sm">
                Treatments &amp; Procedures
              </h2>
              <p className="text-[11px] text-[#5a6f8a]">
                Calm, non-gory 3D previews across 13 kidney options
              </p>
            </div>
            {activeProcedureId && (
              <button
                type="button"
                onClick={() => {
                  onClearProcedure();
                  onOpenChange(false);
                }}
                data-testid="return-condition-view"
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#0f2138]/14 bg-[#f7fafd] px-2 py-1 text-[11px] font-medium text-[#475b75] transition-colors hover:border-[var(--kidney-theme,#0284c7)]/60 hover:text-[#0f2138]"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Exit</span>
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Procedure categories"
            className="mt-2.5 grid grid-cols-3 gap-1 rounded-lg bg-[#eef4fa] p-1"
          >
            {PROCEDURE_TABS.map((tab) => {
              const selected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`procedure-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors ${
                    selected
                      ? 'bg-[var(--kidney-theme,#0284c7)] text-white shadow-xs'
                      : 'text-[#475b75] hover:text-[#0f2138]'
                  }`}
                >
                  {tab.shortLabel} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 space-y-1.5">
            {tabProcedures.map((proc) => {
              const isSelected = proc.id === activeProcedureId;
              return (
                <div
                  key={proc.id}
                  className={`rounded-lg border transition-colors ${
                    isSelected
                      ? 'border-[var(--kidney-theme,#0284c7)] bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)]'
                      : 'border-[#0f2138]/12 bg-[#f8fbfe] hover:border-[var(--kidney-theme,#0284c7)]/45 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    data-testid={`procedure-item-${proc.id}`}
                    onClick={() => onSelectProcedure(proc.id)}
                    className="w-full px-3 py-2 text-left"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold leading-snug text-[#0f2138]">
                        {proc.title}
                      </span>
                      {showFees && (
                        <span
                          className={`shrink-0 font-mono text-[10px] tabular-nums ${
                            isSelected ? 'text-[var(--kidney-theme,#0284c7)]' : 'text-[#5a6f8a]'
                          }`}
                        >
                          {proc.startingFee.replace('From ', '')}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#475b75]">{proc.subtitle}</p>
                  </button>

                  {proc.id === 'ablation' && isSelected && (
                    <div className="border-t border-[var(--kidney-theme,#0284c7)]/20 px-3 py-2">
                      <div className="grid grid-cols-2 gap-1 rounded-md bg-white/80 p-0.5">
                        <button
                          type="button"
                          data-testid="ablation-mode-cryo"
                          aria-pressed={ablationMode === 'cryo'}
                          onClick={() => onChangeAblationMode('cryo')}
                          className={`inline-flex items-center justify-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                            ablationMode === 'cryo'
                              ? 'bg-[var(--kidney-theme,#0284c7)] text-white shadow-xs'
                              : 'text-[#475b75] hover:text-[#0f2138]'
                          }`}
                        >
                          <Snowflake className="h-3 w-3" />
                          <span>Cryo (Icy-Blue)</span>
                        </button>
                        <button
                          type="button"
                          data-testid="ablation-mode-rfa"
                          aria-pressed={ablationMode === 'rfa'}
                          onClick={() => onChangeAblationMode('rfa')}
                          className={`inline-flex items-center justify-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                            ablationMode === 'rfa'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'text-[#475b75] hover:text-[#0f2138]'
                          }`}
                        >
                          <Flame className="h-3 w-3" />
                          <span>RFA (Amber)</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
