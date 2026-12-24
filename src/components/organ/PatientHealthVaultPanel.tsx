"use client";

import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  Link2,
  UtensilsCrossed,
} from 'lucide-react';
import { KIDNEY_DIET_TIERS_DATA } from '../../data/kidneyDietTiers';
import {
  DISEASE_CLINICAL_GUIDES,
  PROCEDURE_CLINICAL_GUIDES,
} from '../kidney/clinicalGuideData';
import type {
  HospitalLabService,
  LabSimulatorState,
  ModuleId,
  ProcedureId,
} from '../kidney/types';
import { formatLabPriceLabel } from '../../types/organExplorer';
import {
  buildShareablePatientUrl,
  getPatientKdigoSummary,
  resolveDietTierForState,
  resolveFollowUpLabForState,
} from './modeLogic';
import type { OrganScale } from '../../types/organExplorer';

export interface PatientHealthVaultPanelProps {
  diseaseId: ModuleId;
  procedureId: ProcedureId | null;
  scale: OrganScale;
  labState: LabSimulatorState;
  labServices: Record<string, HospitalLabService>;
  hospitalName: string;
  enableUrlSync: boolean;
  hasPrefilledLabs: boolean;
  onBookLabTest?: (lab: HospitalLabService, markerId: string) => void;
}

export const PatientHealthVaultPanel: React.FC<PatientHealthVaultPanelProps> = ({
  diseaseId,
  procedureId,
  scale,
  labState,
  labServices,
  hospitalName,
  enableUrlSync,
  hasPrefilledLabs,
  onBookLabTest,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const dietTierId = useMemo(
    () => resolveDietTierForState(diseaseId, procedureId, labState),
    [diseaseId, procedureId, labState],
  );
  const dietTier = KIDNEY_DIET_TIERS_DATA.byId[dietTierId];

  const guideEntry = useMemo(() => {
    if (procedureId && PROCEDURE_CLINICAL_GUIDES[procedureId]) {
      return PROCEDURE_CLINICAL_GUIDES[procedureId];
    }
    return DISEASE_CLINICAL_GUIDES[diseaseId];
  }, [diseaseId, procedureId]);

  const followUpLab = useMemo(
    () => resolveFollowUpLabForState(labServices, diseaseId, labState),
    [labServices, diseaseId, labState],
  );

  const kdigoSummary = useMemo(() => getPatientKdigoSummary(labState), [labState]);

  const handleCopyShareLink = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = buildShareablePatientUrl(window.location.href, {
      disease: diseaseId,
      procedure: procedureId,
      scale,
      labState,
    });
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  return (
    <section
      aria-label="Personal care plan and follow-up"
      data-testid="patient-health-vault-panel"
      className="mx-auto mt-5 max-w-7xl px-3 pb-10 sm:px-6 lg:px-8"
    >
      {/* Prominent Action Header + Shareable Revisit Link */}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#0284c7]/25 bg-white/92 p-4 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#0284c7]">
              Your Kidney Care Snapshot
            </span>
            <span className="rounded-md bg-[#f0f9ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0369a1]">
              {kdigoSummary}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#475b75] sm:text-sm">
            {hasPrefilledLabs
              ? 'Matched diet guidance and recovery checklist generated from your scanned/entered values.'
              : 'Interactive plan linked to your current condition and simulated KFT labs.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {enableUrlSync && (
            <button
              type="button"
              data-testid="patient-copy-share-link"
              onClick={handleCopyShareLink}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0f2138]/16 bg-white px-3 py-2 text-xs font-semibold text-[#0f2138] transition-colors hover:border-[#0284c7]/60 hover:bg-[#f0f9ff]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0d9488]" aria-hidden="true" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5 text-[#0284c7]" aria-hidden="true" />
                  <span>Copy Share Link</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            data-testid="patient-book-followup-lab"
            onClick={() => onBookLabTest?.(followUpLab.service, followUpLab.markerId)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0284c7] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0369a1]"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Book Follow-Up Test at Hospital Lab</span>
          </button>
        </div>
      </div>

      {/* Two-Column Prominent Cards: Matching Tiered Diet + Post-Care Checklist */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Matching Tiered Diet */}
        <article
          data-testid="patient-diet-card"
          data-diet-tier={dietTier.id}
          className="rounded-xl border border-[#0f2138]/12 bg-white/95 p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: dietTier.accentHex }}
              >
                <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#475b75]">
                  Matched Nutrition Plan · {dietTier.badge}
                </p>
                <h2 className="text-base font-semibold text-[#0f2138]">{dietTier.title}</h2>
              </div>
            </div>
          </div>

          <p className="mt-3 rounded-lg bg-[#f0f7fd] px-3 py-2 text-xs font-medium text-[#0c4a6e]">
            {dietTier.dailyRule}
          </p>

          <ul className="mt-3.5 space-y-2.5">
            {dietTier.items.map((item) => (
              <li
                key={item.label}
                className="rounded-lg border border-[#0f2138]/8 bg-[#f8fbff] p-3 text-xs"
              >
                <p className="font-semibold text-[#0f2138]">{item.label}</p>
                <p className="mt-0.5 leading-relaxed text-[#334862]">{item.guidance}</p>
                <p className="mt-1 text-[11px] text-[#475b75]">
                  <strong className="font-medium text-[#0f2138]">Examples:</strong>{' '}
                  {item.foodExamples}
                </p>
              </li>
            ))}
          </ul>
        </article>

        {/* Matching Post-Care Checklist + Follow-Up Test Card */}
        <article
          data-testid="patient-postcare-card"
          className="flex flex-col justify-between rounded-xl border border-[#0f2138]/12 bg-white/95 p-5 shadow-xs"
        >
          <div>
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0d9488] text-white">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0f766e]">
                  {guideEntry.guidelineTag}
                </p>
                <h2 className="text-base font-semibold text-[#0f2138]">
                  Post-Care Checklist · {guideEntry.heading}
                </h2>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#475b75]">
              {guideEntry.postCare.summary}
            </p>

            <ul className="mt-3.5 space-y-2">
              {guideEntry.postCare.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2 text-xs leading-relaxed text-[#243952]">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0d9488]"
                    aria-hidden="true"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            {guideEntry.postCare.redFlags && guideEntry.postCare.redFlags.length > 0 && (
              <div className="mt-4 rounded-lg border border-amber-300/60 bg-amber-50/75 p-3">
                <p className="text-[11px] font-semibold text-amber-900">
                  When to seek prompt medical care
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-amber-900/90">
                  {guideEntry.postCare.redFlags.map((rf) => (
                    <li key={rf}>{rf}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Linked Follow-Up Lab Card */}
          <div className="mt-4 flex flex-col gap-2 rounded-lg border border-[#0284c7]/20 bg-[#f0f9ff]/75 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#0369a1]">
                Recommended Follow-Up · {hospitalName}
              </p>
              <p className="text-sm font-semibold text-[#0f2138]">{followUpLab.service.testName}</p>
              <p className="text-[11px] text-[#475b75]">
                {followUpLab.service.sampleType ?? 'Blood'} ·{' '}
                {followUpLab.service.reportTime ?? 'Same day'} ·{' '}
                <strong className="font-semibold text-[#0f2138]">
                  {formatLabPriceLabel(followUpLab.service.priceInr)}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onBookLabTest?.(followUpLab.service, followUpLab.markerId)}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#0284c7]/40 bg-white px-3 py-2 text-xs font-semibold text-[#0369a1] transition-colors hover:bg-[#0284c7] hover:text-white"
            >
              <span>Book Lab</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};

export default PatientHealthVaultPanel;
