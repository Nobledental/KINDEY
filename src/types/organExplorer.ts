import type {
  BookingContext,
  HospitalLabService,
  LabSimulatorState,
  LayerState,
  ModuleId,
  ProcedureId,
  SpecialtyDoctor,
  ViewPresetId,
} from '../components/kidney/types';
import type { DietTierId } from '../data/kidneyDietTiers';

export type OrganId = 'kidney' | (string & {});

export type OrganScale = 'gross' | 'macro' | 'micro';

export type OrganExplorerMode = 'listing' | 'emr' | 'patient' | 'student';

/**
 * Optional lab values imported from Smart Scanner / Health Vault for `mode="patient"`.
 */
export interface PrefilledLabs {
  creatinine?: number;
  egfr?: number;
  urineAcr?: number;
  hba1c?: number;
  systolicBp?: number;
  diastolicBp?: number;
}

/**
 * Serialized chairside consultation snapshot shared across `emr`, `patient`, and host apps.
 */
export interface KidneyExplorerSnapshot {
  organId: OrganId;
  scale: OrganScale;
  diseaseId: ModuleId;
  procedureId: ProcedureId | null;
  labValues: LabSimulatorState;
  cutawayState: {
    preset: ViewPresetId;
    layers: LayerState;
  };
  cameraTarget: [number, number, number];
  attachedDietTier: DietTierId;
  attachedPostCareId: string;
  timestamp: string;
}

export interface OrganHospitalInfo {
  name: string;
  slug: string;
  city: string;
  address: string;
  phone: string;
  logoUrl?: string;
  isVerified: boolean;
  claimUrl: string;
  hours?: string;
  streetAddress?: string;
  locality?: string;
  region?: string;
  postalCode?: string;
  country?: string;
}

export interface OrganReviewMeta {
  reviewedByDoctor: string;
  credentials: string;
  registrationNumber: string;
  lastReviewedDate: string;
  lastReviewedIso?: string;
}

export interface OrganLabServiceItem {
  id?: string;
  markerKey?: string;
  testName: string;
  /** Strictly optional. When omitted, UI displays "Check at lab" (never invent a ₹ price). */
  priceInr?: number;
  sampleType: string;
  reportTime: string;
  isHomeCollectionAvailable: boolean;
}

export interface OrganExplorerProps {
  /** Target organ identifier (defaults to `"kidney"`). */
  organId?: OrganId;
  /**
   * Experience mode sharing the exact same white-label contract.
   * Strictly defaults to `'listing'` (hospital public showroom page).
   */
  mode?: OrganExplorerMode;
  /** Hospital / clinic branding & verification metadata. */
  hospital: OrganHospitalInfo;
  /** Multi-specialist roster dynamically matched to active diseases, labs, and procedures. */
  doctors?: SpecialtyDoctor[];
  /**
   * Hospital in-house lab items as an array or keyed record.
   * Keep `priceInr` strictly optional — omitted prices render as `"Check at lab"`.
   */
  labServices?: OrganLabServiceItem[] | Record<string, HospitalLabService>;
  /** Lead clinician review & E-E-A-T metadata. */
  reviewMeta: OrganReviewMeta;
  /** Emit `<script type="application/ld+json">` inside the component (defaults to `false`). */
  emitJsonLd?: boolean;
  /** Read/write shareable URL query params (defaults to `true` on standalone, `false` when embedded). */
  enableUrlSync?: boolean;
  /** Optional canonical page URL used in JSON-LD `@id` and `BreadcrumbList`. */
  siteUrl?: string;
  /** Optional accent color hex (defaults to clinical sky `#0284c7`). */
  themeColor?: string;
  /** Show or hide estimated procedure starting fees inside the explorer UI. */
  showFees?: boolean;
  /** Optional booking callback fired from the specialist card. */
  onBookDoctor?: (doctor: SpecialtyDoctor | null, ctx: BookingContext) => void;
  /** Optional booking callback fired from in-house lab chips and patient follow-up CTA. */
  onBookLabTest?: (lab: HospitalLabService, markerId: string) => void;
  /** Optional callback fired by "Save Snapshot to Patient Chart" in `mode="emr"`. */
  onSaveSnapshot?: (snapshot: KidneyExplorerSnapshot) => void;
  /** Optional previously saved snapshot reopened in one click in `mode="emr"` (or `patient`). */
  initialSnapshot?: KidneyExplorerSnapshot;
  /** Optional scanned/entered lab values automatically applied on mount in `mode="patient"`. */
  prefilledLabs?: PrefilledLabs;
  /** Optional outer container className. */
  className?: string;
}

/**
 * Normalizes array or record lab service configs into a marker-keyed record
 * without ever inventing a missing `priceInr`.
 */
export function normalizeLabServicesRecord(
  input?: OrganLabServiceItem[] | Record<string, HospitalLabService>,
): Record<string, HospitalLabService> {
  if (!input) return {};
  if (!Array.isArray(input)) {
    const out: Record<string, HospitalLabService> = {};
    for (const [key, item] of Object.entries(input)) {
      out[key] = {
        id: item.id,
        testName: item.testName,
        ...(typeof item.priceInr === 'number' && Number.isFinite(item.priceInr)
          ? { priceInr: item.priceInr }
          : {}),
        sampleType: item.sampleType,
        reportTime: item.reportTime,
        isHomeCollectionAvailable: item.isHomeCollectionAvailable,
      };
    }
    return out;
  }

  const out: Record<string, HospitalLabService> = {};
  for (const item of input) {
    const key =
      item.markerKey ||
      item.id ||
      item.testName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '');
    out[key] = {
      id: item.id,
      testName: item.testName,
      ...(typeof item.priceInr === 'number' && Number.isFinite(item.priceInr)
        ? { priceInr: item.priceInr }
        : {}),
      sampleType: item.sampleType,
      reportTime: item.reportTime,
      isHomeCollectionAvailable: item.isHomeCollectionAvailable,
    };
  }
  return out;
}

/**
 * Formats an optional INR lab test price. Never fabricates a default price.
 */
export function formatLabPriceLabel(priceInr?: number): string {
  if (typeof priceInr === 'number' && Number.isFinite(priceInr) && priceInr >= 0) {
    return `₹${Math.round(priceInr).toLocaleString('en-IN')}`;
  }
  return 'Check at lab';
}
