"use client";

import React, { Suspense, useCallback, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  Camera,
  Check,
  ExternalLink,
  FileText,
  GraduationCap,
} from 'lucide-react';
import {
  KidneyStaticPoster,
  OrganExplorerErrorBoundary,
} from './OrganExplorerErrorBoundary';
import { OrganSeoArticle } from './OrganSeoArticle';
import { PatientHealthVaultPanel } from './PatientHealthVaultPanel';
import { buildOrganExplorerJsonLd } from './buildOrganExplorerJsonLd';
import {
  buildSnapshotFromState,
  convertPrefilledLabsToLabState,
  hasAnyPrefilledLab,
} from './modeLogic';
import { DEFAULT_LAB_STATE } from '../kidney/labSimulatorLogic';
import {
  KidneyExplorerSnapshot,
  normalizeLabServicesRecord,
  OrganExplorerProps,
  OrganScale,
} from '../../types/organExplorer';
import type {
  LabSimulatorState,
  LayerState,
  ModuleId,
  ProcedureId,
} from '../kidney/types';

// Lazy-load the heavy Three.js explorer so initial HTML & SEO article paint immediately.
const LazyKidneyExplorer3D = React.lazy(() => import('../kidney/KidneyExplorer3D'));

// Lazy-load Student Study Mode (and its quiz/vignette data) strictly ONLY when `mode === 'student'`.
const LazyStudentStudyPanel = React.lazy(() => import('./StudentStudyPanel'));

/**
 * Production-ready, white-label One Cerebro multi-organ wrapper supporting 4 modes
 * from the exact same `OrganExplorerProps` interface:
 * - `'listing'` (strict default): Hospital public showroom + verified badge / claim banner + SEO/GEO article
 * - `'emr'`: Chairside ORCA OS / ¹CEREBRO Pro consultation view + Save Snapshot button
 * - `'patient'`: Health Vault prefilled labs + Tiered Diet + Post-Care + Book Follow-Up Lab + Share Link
 * - `'student'`: Lazy-loaded Quiz Mode (hide labels) + 3 clinical vignettes powered by `kidneyOntologyRegistry.ts`
 */
export const OrganExplorer: React.FC<OrganExplorerProps> = (props) => {
  const {
    organId = 'kidney',
    mode = 'listing',
    hospital,
    doctors = [],
    labServices,
    reviewMeta,
    emitJsonLd = false,
    enableUrlSync = true,
    themeColor = '#0284c7',
    showFees = true,
    onBookDoctor,
    onBookLabTest,
    onSaveSnapshot,
    initialSnapshot,
    prefilledLabs,
    className = '',
  } = props;

  const normalizedLabRecord = useMemo(
    () => normalizeLabServicesRecord(labServices),
    [labServices],
  );

  const prefilledLabPatch = useMemo(
    () => (mode === 'patient' ? convertPrefilledLabsToLabState(prefilledLabs) : undefined),
    [mode, prefilledLabs],
  );

  const initialLabPatch = useMemo(() => {
    if (initialSnapshot?.labValues) return initialSnapshot.labValues;
    return prefilledLabPatch;
  }, [initialSnapshot, prefilledLabPatch]);

  const hasScannedPrefilled = mode === 'patient' && hasAnyPrefilledLab(prefilledLabs);

  // Track live explorer state cleanly for EMR snapshots & patient care plan sync
  const [liveState, setLiveState] = useState<{
    disease: ModuleId;
    procedure: ProcedureId | null;
    scale: OrganScale;
    layers: LayerState;
    labState: LabSimulatorState;
  }>(() => ({
    disease: initialSnapshot?.diseaseId ?? 'healthy',
    procedure: initialSnapshot?.procedureId ?? null,
    scale: initialSnapshot?.scale ?? 'gross',
    layers: initialSnapshot?.cutawayState.layers ?? {
      outerShell: 'show',
      filteringTissue: 'show',
      urineFunnel: 'show',
      bloodVessels: 'show',
    },
    labState: {
      ...DEFAULT_LAB_STATE,
      ...initialLabPatch,
    },
  }));

  const cameraTargetGetterRef = useRef<(() => [number, number, number]) | null>(null);
  const [snapshotSavedAt, setSnapshotSavedAt] = useState<string | null>(null);

  // Student quiz mode state (only active in `mode === 'student'`)
  const [studentQuizMode, setStudentQuizMode] = useState(false);
  const [clickedMesh, setClickedMesh] = useState<{ id: string | null; seq: number }>({
    id: null,
    seq: 0,
  });

  const handleExplorerStateChange = useCallback(
    (next: {
      disease: ModuleId;
      procedure: ProcedureId | null;
      scale: OrganScale;
      layers: LayerState;
      labState: LabSimulatorState;
    }) => {
      setLiveState(next);
    },
    [],
  );

  const handleSaveSnapshot = useCallback(() => {
    const camTarget: [number, number, number] = cameraTargetGetterRef.current
      ? cameraTargetGetterRef.current()
      : initialSnapshot?.cameraTarget ?? [0.15, -0.22, 0];

    const snapshot: KidneyExplorerSnapshot = buildSnapshotFromState({
      organId,
      scale: liveState.scale,
      diseaseId: liveState.disease,
      procedureId: liveState.procedure,
      labValues: liveState.labState,
      layers: liveState.layers,
      cameraTarget: camTarget,
    });

    onSaveSnapshot?.(snapshot);
    const label = new Date(snapshot.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setSnapshotSavedAt(label);
    window.setTimeout(() => setSnapshotSavedAt(null), 3200);
  }, [organId, liveState, initialSnapshot, onSaveSnapshot]);

  const handleMeshClick = useCallback((meshId: string) => {
    setClickedMesh((prev) => ({ id: meshId, seq: prev.seq + 1 }));
  }, []);

  const handleApplyVignetteState = useCallback(
    (cfg: {
      scale: OrganScale;
      disease: ModuleId;
      procedure: ProcedureId | null;
      labs: Partial<LabSimulatorState>;
    }) => {
      const api = window.__ONE_CEREBRO_KIDNEY_AI__;
      if (!api) return;
      api.setDisease(cfg.disease, 1);
      api.setProcedure(cfg.procedure, 1);
      api.setLabValues(cfg.labs);
      api.setScale?.(cfg.scale);
    },
    [],
  );

  const jsonLdPayload = useMemo(
    () => (mode === 'listing' && emitJsonLd ? buildOrganExplorerJsonLd(props) : null),
    [mode, emitJsonLd, props],
  );

  const handleJumpToDisease = useCallback((moduleId: ModuleId) => {
    window.__ONE_CEREBRO_KIDNEY_AI__?.setDisease(moduleId);
    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const isListing = mode === 'listing';
  const isEmr = mode === 'emr';
  const isPatient = mode === 'patient';
  const isStudent = mode === 'student';

  return (
    <div
      data-organ-explorer={organId}
      data-explorer-mode={mode}
      data-hospital-slug={hospital.slug}
      data-verified={String(hospital.isVerified)}
      className={`w-full text-[#0f2138] ${className}`}
    >
      {/* Only emit inline JSON-LD in listing mode when explicitly opted in */}
      {isListing && emitJsonLd && jsonLdPayload && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdPayload) }}
        />
      )}

      {/* Top Header adapted cleanly to each mode */}
      <section
        id="explorer"
        className={`mx-auto max-w-7xl px-3 pt-3 sm:px-6 lg:px-8 ${isEmr ? 'pb-4 sm:pt-3' : 'sm:pt-4'}`}
      >
        <div className="mb-3 flex flex-col gap-2 sm:mb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h1 className="text-lg font-semibold tracking-tight text-[#0f2138] sm:text-xl">
              {isEmr
                ? `Chairside 3D ${organId === 'kidney' ? 'Kidney' : organId} Consultation`
                : isPatient
                  ? `My 3D ${organId === 'kidney' ? 'Kidney' : organId} Health View`
                  : isStudent
                    ? `Interactive 3D ${organId === 'kidney' ? 'Kidney' : organId} Study Lab`
                    : `Interactive 3D ${organId === 'kidney' ? 'Kidney' : organId} Explorer`}
            </h1>
            <span className="text-xs text-[#475b75] sm:text-sm">
              {isEmr
                ? `${hospital.name} · ORCA OS`
                : isStudent
                  ? 'Medical & Dental Anatomy'
                  : hospital.city}
            </span>
          </div>

          {/* Right Header Slot by Mode */}
          {isListing &&
            (hospital.isVerified ? (
              <div
                data-testid="verified-doctor-badge"
                className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg border border-[#0d9488]/30 bg-[#f0fdfa]/95 px-3 py-1.5 text-xs text-[#0f766e] shadow-xs backdrop-blur-sm"
              >
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#0d9488]" aria-hidden="true" />
                <span className="font-semibold">Verified Doctor-Reviewed Guide</span>
                <span className="text-[#0f766e]/40" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#115e59]">{reviewMeta.reviewedByDoctor}</span>
                <span className="font-mono text-[11px] text-[#0f766e]">
                  {reviewMeta.registrationNumber}
                </span>
                <span className="text-[#0f766e]/40" aria-hidden="true">
                  ·
                </span>
                <span className="text-[11px] text-[#115e59]">
                  Reviewed {reviewMeta.lastReviewedDate}
                </span>
              </div>
            ) : (
              <a
                href={hospital.claimUrl}
                data-testid="claim-profile-banner"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0284c7]/30 bg-white/80 px-3 py-1.5 text-xs font-medium text-[#0369a1] shadow-xs backdrop-blur-md transition-colors hover:border-[#0284c7]/60 hover:bg-white"
              >
                <Building2 className="h-3.5 w-3.5 shrink-0 text-[#0284c7]" aria-hidden="true" />
                <span>Own this hospital? Claim your 3D-powered profile on One Cerebro</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
              </a>
            ))}

          {isEmr && (
            <div className="flex flex-wrap items-center gap-2">
              {initialSnapshot && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#eef4fa] px-2.5 py-1 text-[11px] font-medium text-[#334862]">
                  Reopened Saved Visit
                </span>
              )}
              <button
                type="button"
                data-testid="save-snapshot-btn"
                onClick={handleSaveSnapshot}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0284c7] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0369a1]"
              >
                {snapshotSavedAt ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Saved ({snapshotSavedAt})</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Snapshot to Patient Chart</span>
                  </>
                )}
              </button>
            </div>
          )}

          {isPatient && (
            <div
              data-testid="patient-report-badge"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium shadow-xs ${
                hasScannedPrefilled
                  ? 'border-[#0d9488]/35 bg-[#f0fdfa] text-[#0f766e]'
                  : 'border-[#0284c7]/25 bg-[#f0f9ff] text-[#0369a1]'
              }`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {hasScannedPrefilled
                  ? 'Showing your entered/scanned report values — Educational view only, not a medical diagnosis.'
                  : 'Personal educational view — Share or revisit this link anytime.'}
              </span>
            </div>
          )}

          {isStudent && (
            <div
              data-testid="student-mode-badge"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#4f46e5]/30 bg-[#eef2ff] px-3 py-1.5 text-xs font-medium text-[#4338ca]"
            >
              <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Self-Assessment Mode · Gross, Macro &amp; Micro Ontology</span>
            </div>
          )}
        </div>

        {/* Lazy-loaded 3D Explorer protected by React ErrorBoundary + Static Kidney Poster */}
        <OrganExplorerErrorBoundary>
          <Suspense
            fallback={
              <KidneyStaticPoster
                title="Loading Interactive 3D Kidney Explorer…"
                subtitle="Interactive anatomy prepares momentarily."
              />
            }
          >
            <LazyKidneyExplorer3D
              doctors={doctors}
              labServices={normalizedLabRecord}
              initialDiseaseId={initialSnapshot?.diseaseId}
              initialProcedureId={initialSnapshot?.procedureId ?? undefined}
              initialScale={initialSnapshot?.scale}
              initialLayers={initialSnapshot?.cutawayState.layers}
              initialLabPatch={initialLabPatch}
              themeColor={themeColor}
              showFees={isEmr || isStudent ? false : showFees}
              fullViewportStage={isEmr}
              hideLabels={isStudent && studentQuizMode}
              syncUrlParams={enableUrlSync && !isEmr}
              readUrlDeepLinks={enableUrlSync && !initialSnapshot}
              onBookDoctor={isStudent ? undefined : onBookDoctor}
              onBookLabTest={isStudent ? undefined : onBookLabTest}
              onMeshClick={isStudent ? handleMeshClick : undefined}
              cameraTargetGetterRef={cameraTargetGetterRef}
              onExplorerStateChange={handleExplorerStateChange}
            />
          </Suspense>
        </OrganExplorerErrorBoundary>
      </section>

      {/* Mode 1: Hospital Listing Page — Server-Readable SEO / GEO / E-E-A-T Layer */}
      {isListing && (
        <OrganSeoArticle
          hospital={hospital}
          doctors={doctors}
          labServices={labServices}
          reviewMeta={reviewMeta}
          onJumpToDisease={handleJumpToDisease}
        />
      )}

      {/* Mode 3: Patient Health Vault — Tiered Diet, Post-Care Checklist & Follow-Up Lab */}
      {isPatient && (
        <PatientHealthVaultPanel
          diseaseId={liveState.disease}
          procedureId={liveState.procedure}
          scale={liveState.scale}
          labState={liveState.labState}
          labServices={normalizedLabRecord}
          hospitalName={hospital.name}
          enableUrlSync={enableUrlSync}
          hasPrefilledLabs={hasScannedPrefilled}
          onBookLabTest={onBookLabTest}
        />
      )}

      {/* Mode 4: Student Study Mode — Dynamically loaded ONLY when mode === 'student' */}
      {isStudent && (
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-4 text-xs text-[#475b75]">
              Loading student quiz &amp; clinical vignettes…
            </div>
          }
        >
          <LazyStudentStudyPanel
            quizMode={studentQuizMode}
            onToggleQuizMode={setStudentQuizMode}
            clickedMeshId={clickedMesh.id}
            clickedMeshSeq={clickedMesh.seq}
            onClearClickedMesh={() => setClickedMesh((p) => ({ id: null, seq: p.seq }))}
            onApplyVignetteState={handleApplyVignetteState}
          />
        </Suspense>
      )}
    </div>
  );
};

export default OrganExplorer;
