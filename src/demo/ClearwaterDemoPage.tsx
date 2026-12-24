import React, { useCallback, useMemo, useState } from 'react';
import {
  BookingContext,
  HospitalLabService,
  ModuleId,
  parseDeepLinkParams,
  SpecialtyDoctor,
} from '../components/kidney';
import { OrganExplorer } from '../components/organ';
import type {
  KidneyExplorerSnapshot,
  OrganExplorerMode,
  OrganHospitalInfo,
  OrganLabServiceItem,
  OrganReviewMeta,
  PrefilledLabs,
} from '../types/organExplorer';
import {
  CLEARWATER_DOCTORS,
  CLEARWATER_LAB_SERVICES,
  ClinicConfig,
  resolveClinicConfig,
} from './clearwaterConfig';
import { ConsultationModal } from './ConsultationModal';

export interface ClearwaterDemoPageProps {
  clinic?: Partial<ClinicConfig>;
  hospitalName?: string;
  city?: string;
  doctorName?: string;
  doctorCredentials?: string;
  registrationNumber?: string;
  lastReviewedDate?: string;
  isVerified?: boolean;
  doctors?: SpecialtyDoctor[];
  labServices?: Record<string, HospitalLabService>;
  themeColor?: string;
}

export const ClearwaterDemoPage: React.FC<ClearwaterDemoPageProps> = ({
  clinic: clinicOverrides,
  hospitalName,
  city,
  doctorName,
  doctorCredentials,
  registrationNumber,
  lastReviewedDate,
  isVerified,
  doctors = CLEARWATER_DOCTORS,
  labServices = CLEARWATER_LAB_SERVICES,
  themeColor = '#0284c7',
}) => {
  const initialDeepLink = useMemo(() => {
    if (typeof window === 'undefined') return {};
    return parseDeepLinkParams(window.location.search);
  }, []);

  const activeMode: OrganExplorerMode = useMemo(() => {
    if (typeof window === 'undefined') return 'listing';
    const raw = new URLSearchParams(window.location.search).get('mode')?.toLowerCase();
    if (raw === 'emr' || raw === 'patient' || raw === 'student') return raw;
    return 'listing';
  }, []);

  const [lastSavedSnapshot, setLastSavedSnapshot] = useState<KidneyExplorerSnapshot | null>(null);
  const handleSaveSnapshot = useCallback((snapshot: KidneyExplorerSnapshot) => {
    setLastSavedSnapshot(snapshot);
  }, []);

  const demoPrefilledLabs: PrefilledLabs | undefined = useMemo(() => {
    if (activeMode !== 'patient') return undefined;
    return {
      creatinine: 1.9,
      egfr: 48,
      urineAcr: 85,
      hba1c: 7.4,
      systolicBp: 142,
      diastolicBp: 88,
    };
  }, [activeMode]);

  const clinic = useMemo(() => {
    const merged: Partial<ClinicConfig> = { ...clinicOverrides };
    if (hospitalName !== undefined) merged.hospitalName = hospitalName;
    if (city !== undefined) merged.city = city;
    if (doctorName !== undefined) merged.doctorName = doctorName;
    if (doctorCredentials !== undefined) merged.doctorCredentials = doctorCredentials;
    if (registrationNumber !== undefined) merged.registrationNumber = registrationNumber;
    if (lastReviewedDate !== undefined) merged.lastReviewedDate = lastReviewedDate;
    if (isVerified !== undefined) {
      merged.isVerified = isVerified;
    } else if (initialDeepLink.isVerifiedOverride !== undefined) {
      merged.isVerified = initialDeepLink.isVerifiedOverride;
    }
    return resolveClinicConfig(merged);
  }, [
    clinicOverrides,
    hospitalName,
    city,
    doctorName,
    doctorCredentials,
    registrationNumber,
    lastReviewedDate,
    isVerified,
    initialDeepLink.isVerifiedOverride,
  ]);

  const hospitalInfo: OrganHospitalInfo = useMemo(
    () => ({
      name: clinic.hospitalName,
      slug: 'clearwater-kidney-care',
      city: clinic.city,
      address: clinic.address,
      phone: clinic.phone,
      isVerified: clinic.isVerified,
      claimUrl: `${clinic.siteUrl}/claim/clearwater-kidney-care`,
      hours: clinic.hours,
      streetAddress: clinic.streetAddress,
      locality: clinic.locality,
      region: clinic.region,
      postalCode: clinic.postalCode,
      country: clinic.country,
    }),
    [clinic],
  );

  const reviewMeta: OrganReviewMeta = useMemo(
    () => ({
      reviewedByDoctor: clinic.doctorName,
      credentials: clinic.doctorCredentials,
      registrationNumber: clinic.registrationNumber,
      lastReviewedDate: clinic.lastReviewedDate,
      lastReviewedIso: clinic.lastReviewedIso,
    }),
    [clinic],
  );

  const labServicesArray: OrganLabServiceItem[] = useMemo(
    () =>
      Object.entries(labServices).map(([markerKey, item]) => ({
        id: item.id,
        markerKey,
        testName: item.testName,
        ...(typeof item.priceInr === 'number' ? { priceInr: item.priceInr } : {}),
        sampleType: item.sampleType ?? 'Blood',
        reportTime: item.reportTime ?? 'Same day',
        isHomeCollectionAvailable: Boolean(item.isHomeCollectionAvailable),
      })),
    [labServices],
  );

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingTopic, setBookingTopic] = useState<ModuleId>('healthy');
  const [bookingDoctor, setBookingDoctor] = useState<SpecialtyDoctor | null>(null);
  const [bookingLab, setBookingLab] = useState<{
    service: HospitalLabService;
    markerId: string;
  } | null>(null);

  const handleOpenBooking = useCallback((topic?: ModuleId) => {
    setBookingDoctor(null);
    setBookingLab(null);
    setBookingTopic(topic ?? 'healthy');
    setBookingOpen(true);
  }, []);

  const handleBookDoctor = useCallback(
    (doctor: SpecialtyDoctor | null, context: BookingContext) => {
      setBookingDoctor(doctor);
      setBookingLab(null);
      setBookingTopic((context.diseaseId as ModuleId) || 'healthy');
      setBookingOpen(true);
    },
    [],
  );

  const handleBookLabTest = useCallback((labService: HospitalLabService, markerId: string) => {
    setBookingDoctor(null);
    setBookingLab({ service: labService, markerId });
    setBookingTopic('ckd');
    setBookingOpen(true);
  }, []);

  return (
    <div className="min-h-screen text-[#0f2138]">
      {/* Demo Hospital Header */}
      <header className="sticky top-0 z-40 border-b border-[#0f2138]/12 bg-white/92 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
          <a
            href="#explorer"
            className="whitespace-nowrap shrink-0 text-base font-semibold tracking-tight text-[#0f2138] sm:text-lg"
          >
            {clinic.hospitalName}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-[#475b75] md:flex"
          >
            <a
              href="#explorer"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0f2138] hover:underline underline-offset-4"
            >
              3D Explorer
            </a>
            <a
              href="#kidney-seo-guide"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0f2138] hover:underline underline-offset-4"
            >
              Conditions &amp; Labs
            </a>
            <a
              href="#faq"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0f2138] hover:underline underline-offset-4"
            >
              FAQ
            </a>
          </nav>

          <button
            type="button"
            onClick={() => handleOpenBooking()}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#0284c7] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0369a1] sm:px-5 sm:text-sm"
          >
            Book Consultation
          </button>
        </div>
      </header>

      <main>
        <OrganExplorer
          organId="kidney"
          mode={activeMode}
          hospital={hospitalInfo}
          doctors={doctors}
          labServices={labServicesArray}
          reviewMeta={reviewMeta}
          emitJsonLd
          enableUrlSync
          siteUrl={clinic.siteUrl}
          themeColor={themeColor}
          onBookDoctor={handleBookDoctor}
          onBookLabTest={handleBookLabTest}
          onSaveSnapshot={activeMode === 'emr' ? handleSaveSnapshot : undefined}
          initialSnapshot={activeMode === 'emr' && lastSavedSnapshot ? undefined : undefined}
          prefilledLabs={demoPrefilledLabs}
        />
      </main>

      {activeMode !== 'emr' && (
        <footer className="border-t border-[#0f2138]/12 bg-[#e6eef7]">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-[#475b75] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#0f2138]">{clinic.hospitalName}</p>
              <p>
                {clinic.address}
                <span className="mx-2 text-[#8ba0b8]" aria-hidden="true">
                  ·
                </span>
                {clinic.phone}
              </p>
            </div>
            <p className="max-w-md leading-relaxed sm:text-right">
              Educational guide reviewed by {clinic.doctorName} ({clinic.registrationNumber}). Does
              not replace an in-person medical evaluation. © 2026 {clinic.hospitalName}.
            </p>
          </div>
        </footer>
      )}

      <ConsultationModal
        clinic={clinic}
        open={bookingOpen}
        defaultTopic={bookingTopic}
        selectedDoctor={bookingDoctor}
        selectedLabService={bookingLab}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
};

export default ClearwaterDemoPage;
