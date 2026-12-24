"use client";

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Eye, Layers, Microscope, RotateCcw, Tag } from 'lucide-react';
import {
  LAYER_LABELS,
  LayerKey,
  LayerState,
  LayerVisibility,
  VIEW_PRESETS,
  ViewPresetId,
} from './kidneyData';
import { detectActivePreset } from './explorerLogic';
import { ExplorerViewMode } from './types';

interface ExplorerToolbarProps {
  layers: LayerState;
  onSelectPreset: (preset: ViewPresetId) => void;
  onSetLayerVisibility: (key: LayerKey, visibility: LayerVisibility) => void;
  manualLayerOverride?: boolean;
  onToggleManualOverride?: (manual: boolean) => void;
  autoPeelLabel?: string;
  viewMode?: ExplorerViewMode;
  onToggleViewMode?: (mode: ExplorerViewMode) => void;
  labelsVisible: boolean;
  onToggleLabels: () => void;
  onResetView: () => void;
  macroVisible?: boolean;
  onToggleMacroVisible?: (visible: boolean) => void;
  dropdownOpen?: boolean;
  onDropdownOpenChange?: (open: boolean) => void;
}

const LAYER_ORDER: LayerKey[] = ['outerShell', 'filteringTissue', 'urineFunnel', 'bloodVessels'];
const PRESET_ORDER: ViewPresetId[] = ['full', 'inside', 'blood'];

const VISIBILITY_OPTIONS: Array<{ value: LayerVisibility; label: string }> = [
  { value: 'show', label: 'Show' },
  { value: 'ghost', label: 'See-Through' },
  { value: 'hide', label: 'Hide' },
];

export const ExplorerToolbar: React.FC<ExplorerToolbarProps> = ({
  layers,
  onSelectPreset,
  onSetLayerVisibility,
  manualLayerOverride = false,
  onToggleManualOverride,
  autoPeelLabel,
  viewMode = 'kidney',
  onToggleViewMode,
  labelsVisible,
  onToggleLabels,
  onResetView,
  macroVisible = false,
  onToggleMacroVisible,
  dropdownOpen: controlledOpen,
  onDropdownOpenChange,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const dropdownOpen = isControlled ? controlledOpen : internalOpen;
  const setDropdownOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const value = typeof next === 'function' ? next(dropdownOpen) : next;
    if (!isControlled) setInternalOpen(value);
    onDropdownOpenChange?.(value);
  };
  const menuRef = useRef<HTMLDivElement>(null);
  const activePreset = detectActivePreset(layers);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [dropdownOpen]);

  return (
    <div className="pointer-events-auto relative flex flex-wrap items-center gap-1.5 sm:flex-nowrap sm:gap-2">
      {/* Peel Layers Dropdown (whole-kidney mode) */}
      {viewMode === 'kidney' && (
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            data-testid="peel-layers-toggle"
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f2138]/16 bg-white/94 px-2.5 py-1.5 text-xs font-medium text-[#0f2138] shadow-sm transition-colors hover:border-[var(--kidney-theme,#0284c7)]/60 hover:bg-white sm:min-h-[40px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm"
          >
            <Layers className="h-3.5 w-3.5 text-[var(--kidney-theme,#0284c7)] sm:h-4 sm:w-4" />
            <span>Peel Layers</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#475b75] transition-transform ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <div
              role="menu"
              data-testid="peel-layers-drawer"
              className="absolute left-0 top-full z-40 mt-2 max-h-[360px] w-[292px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-[#0f2138]/14 bg-white p-3 shadow-[0_18px_45px_rgba(15,33,56,0.14)] sm:max-h-[465px] sm:w-[300px] sm:p-3.5"
            >
              {/* Auto-Peel Status & Override Layers Manually toggle */}
              <div className="mb-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#0f2138]/10 bg-[#f5f9fd] px-2.5 py-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#0f2138]">
                    {manualLayerOverride ? 'Manual Override Active' : 'Auto-Peel Active'}
                  </p>
                  {autoPeelLabel && !manualLayerOverride && (
                    <p className="truncate text-[10px] text-[#5a6f8a]">{autoPeelLabel}</p>
                  )}
                </div>
                {onToggleManualOverride && (
                  <button
                    type="button"
                    data-testid="manual-override-toggle"
                    aria-pressed={manualLayerOverride}
                    onClick={() => onToggleManualOverride(!manualLayerOverride)}
                    className={`shrink-0 rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors ${
                      manualLayerOverride
                        ? 'border-[var(--kidney-theme,#0284c7)] bg-[var(--kidney-theme,#0284c7)] text-white'
                        : 'border-[#0f2138]/14 bg-white text-[#475b75] hover:border-[var(--kidney-theme,#0284c7)]/60 hover:text-[#0f2138]'
                    }`}
                  >
                    {manualLayerOverride ? 'Auto-Sync' : 'Override'}
                  </button>
                )}
              </div>

              <p className="text-[11px] font-medium text-[#475b75]">One-tap views</p>
              <div className="mt-1.5 grid grid-cols-1 gap-1">
                {PRESET_ORDER.map((presetId) => {
                  const preset = VIEW_PRESETS[presetId];
                  const isActive = activePreset === presetId;
                  return (
                    <button
                      key={presetId}
                      type="button"
                      onClick={() => {
                        onToggleManualOverride?.(true);
                        onSelectPreset(presetId);
                        setDropdownOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors sm:text-sm ${
                        isActive
                          ? 'border-[var(--kidney-theme,#0284c7)] bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)] text-[#0f2138]'
                          : 'border-[#0f2138]/12 bg-[#f7fafd] text-[#243952] hover:border-[#0f2138]/28 hover:bg-white'
                      }`}
                    >
                      <span className="font-medium">{preset.label}</span>
                      <span className="text-[11px] text-[#475b75]">{preset.shortNote}</span>
                    </button>
                  );
                })}
              </div>

              <div className="my-2.5 border-t border-[#0f2138]/12" />

              <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#475b75]">
                <Eye className="h-3.5 w-3.5" />
                <span>Override Layers Manually</span>
              </p>
              <div className="mt-2 space-y-2">
                {LAYER_ORDER.map((key) => {
                  const meta = LAYER_LABELS[key];
                  const val = layers[key];
                  return (
                    <div key={key}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-[#0f2138]">{meta.name}</span>
                        <span className="text-[11px] text-[#5a6f8a]">{meta.note}</span>
                      </div>
                      <div className="mt-1 grid grid-cols-3 gap-1 rounded-md bg-[#eef4fa] p-0.5">
                        {VISIBILITY_OPTIONS.map((opt) => {
                          const selected = val === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                onToggleManualOverride?.(true);
                                onSetLayerVisibility(key, opt.value);
                              }}
                              className={`whitespace-nowrap rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                                selected
                                  ? 'bg-[var(--kidney-theme,#0284c7)] text-white shadow-xs'
                                  : 'text-[#475b75] hover:text-[#0f2138]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {onToggleMacroVisible && (
                <>
                  <div className="my-2.5 border-t border-[#0f2138]/12" />
                  <button
                    type="button"
                    data-testid="macro-anatomy-toggle"
                    aria-pressed={macroVisible}
                    onClick={() => onToggleMacroVisible(!macroVisible)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      macroVisible
                        ? 'border-[var(--kidney-theme,#0284c7)] bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)] text-[#0f2138]'
                        : 'border-[#0f2138]/12 bg-[#f7fafd] text-[#243952] hover:border-[#0f2138]/28 hover:bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">Macro Vessels &amp; Nerves</p>
                      <p className="truncate text-[10px] text-[#5a6f8a]">
                        Aorta, IVC, T10–L1 plexus, nodes &amp; fascia
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        macroVisible
                          ? 'bg-[var(--kidney-theme,#0284c7)] text-white'
                          : 'bg-[#e6eef7] text-[#475b75]'
                      }`}
                    >
                      {macroVisible ? 'On' : 'Off'}
                    </span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Micro-Anatomy (Nephron Zoom) Mode Toggle */}
      {onToggleViewMode && (
        <button
          type="button"
          data-testid="micro-anatomy-toggle"
          aria-pressed={viewMode === 'nephron'}
          onClick={() => onToggleViewMode(viewMode === 'kidney' ? 'nephron' : 'kidney')}
          className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors sm:min-h-[40px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
            viewMode === 'nephron'
              ? 'border-[#0d9488] bg-[#f0fdfa] text-[#0f766e]'
              : 'border-[#0f2138]/16 bg-white/94 text-[#0f2138] hover:border-[#0d9488]/60 hover:bg-[#f0fdfa]/70'
          }`}
        >
          <Microscope className="h-3.5 w-3.5 text-[#0d9488] sm:h-4 sm:w-4" />
          <span className="sm:hidden">{viewMode === 'nephron' ? 'Kidney' : 'Nephron'}</span>
          <span className="hidden sm:inline">
            {viewMode === 'nephron' ? 'Whole Kidney' : 'Micro-Anatomy'}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={onToggleLabels}
        aria-pressed={labelsVisible}
        className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors sm:min-h-[40px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
          labelsVisible
            ? 'border-[var(--kidney-theme,#0284c7)]/60 bg-[color-mix(in_srgb,var(--kidney-theme,#0284c7)_9%,white)] text-[#0f2138] hover:border-[var(--kidney-theme,#0284c7)]'
            : 'border-[#0f2138]/16 bg-white/94 text-[#475b75] hover:text-[#0f2138]'
        }`}
      >
        <Tag
          className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
            labelsVisible ? 'text-[var(--kidney-theme,#0284c7)]' : ''
          }`}
        />
        <span>Labels: {labelsVisible ? 'On' : 'Off'}</span>
      </button>

      <button
        type="button"
        onClick={onResetView}
        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f2138]/16 bg-white/94 px-2.5 py-1.5 text-xs font-medium text-[#243952] shadow-sm transition-colors hover:border-[#0f2138]/32 hover:bg-white hover:text-[#0f2138] sm:min-h-[40px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm"
      >
        <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        <span>
          Reset<span className="hidden sm:inline"> View</span>
        </span>
      </button>
    </div>
  );
};
