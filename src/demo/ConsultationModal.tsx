import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, FlaskConical, Phone, X } from 'lucide-react';
import {
  EXPLORER_MODULES,
  HospitalLabService,
  ModuleId,
  SpecialtyDoctor,
  validateAppointmentForm,
} from '../components/kidney';
import type { AppointmentFormInput } from '../components/kidney/explorerLogic';
import { ClinicConfig, DEFAULT_CLINIC_CONFIG } from './clearwaterConfig';

interface ConsultationModalProps {
  clinic?: ClinicConfig;
  open: boolean;
  defaultTopic: ModuleId;
  selectedDoctor?: SpecialtyDoctor | null;
  selectedLabService?: { service: HospitalLabService; markerId: string } | null;
  onClose: () => void;
}

interface SavedRequest extends AppointmentFormInput {
  submittedAt: string;
  referenceCode: string;
}

const STORAGE_KEY = 'clearwater_kidney_last_request';

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  clinic = DEFAULT_CLINIC_CONFIG,
  open,
  defaultTopic,
  selectedDoctor = null,
  selectedLabService = null,
  onClose,
}) => {
  const [form, setForm] = useState<AppointmentFormInput>({
    fullName: '',
    phone: '',
    email: '',
    topic: defaultTopic,
    preferredDate: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentFormInput, string>>>({});
  const [confirmation, setConfirmation] = useState<SavedRequest | null>(null);

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        topic: defaultTopic,
        notes: selectedLabService
          ? `Lab booking request: ${selectedLabService.service.testName}`
          : '',
      }));
      setErrors({});
      setConfirmation(null);
    }
  }, [open, defaultTopic, selectedLabService]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateAppointmentForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    const receipt: SavedRequest = {
      ...form,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      notes: form.notes.trim(),
      submittedAt: new Date().toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      referenceCode: `CKC-${Math.floor(1000 + Math.random() * 9000)}`,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(receipt));
    } catch {
      // Ignore private-browsing storage errors
    }

    setErrors({});
    setConfirmation(receipt);
  };

  const selectedModule = EXPLORER_MODULES.find((m) => m.id === form.topic);
  const headingText = selectedLabService
    ? `Book Lab Test: ${selectedLabService.service.testName}`
    : selectedDoctor
      ? `Book with ${selectedDoctor.name}`
      : 'Book Consultation';

  const subtitleText = selectedLabService
    ? [
        selectedLabService.service.sampleType,
        selectedLabService.service.reportTime,
        selectedLabService.service.priceInr
          ? `₹${selectedLabService.service.priceInr.toLocaleString('en-IN')}`
          : 'Pay at lab',
      ]
        .filter(Boolean)
        .join(' · ')
    : selectedDoctor
      ? `${selectedDoctor.specialtyTag}${selectedDoctor.credentials ? ` · ${selectedDoctor.credentials}` : ''}`
      : `${clinic.doctorName} · ${clinic.city}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f2138]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-modal-title"
      data-testid="booking-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-xl border border-[#0f2138]/14 bg-white p-6 shadow-[0_24px_60px_rgba(15,33,56,0.2)] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="consult-modal-title"
              className="flex items-center gap-2 text-xl font-semibold tracking-tight text-[#0f2138]"
            >
              {selectedLabService && <FlaskConical className="h-5 w-5 shrink-0 text-[#0284c7]" />}
              <span>{headingText}</span>
            </h2>
            <p className="mt-1 text-sm text-[#475b75]">{subtitleText}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment form"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#475b75] transition-colors hover:bg-[#f0f6fc] hover:text-[#0f2138]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmation ? (
          <div className="mt-6 rounded-lg border border-[#0284c7]/35 bg-[#f0f8ff] p-5">
            <div className="flex items-center gap-3 text-[#0369a1]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <p className="text-base font-semibold text-[#0f2138]">Request received</p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#243952]">
              Thank you, {confirmation.fullName}. Our {clinic.locality} care desk will call{' '}
              <span className="font-mono text-[#0f2138] tabular-nums">{confirmation.phone}</span> to
              confirm your {selectedLabService ? 'lab test' : 'visit'} near{' '}
              <span className="font-mono text-[#0f2138] tabular-nums">
                {confirmation.preferredDate}
              </span>
              .
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475b75]">
              <span className="font-mono tabular-nums">Ref {confirmation.referenceCode}</span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedLabService
                  ? selectedLabService.service.testName
                  : selectedDoctor
                    ? selectedDoctor.name
                    : selectedModule?.title}
              </span>
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <a
                href={clinic.phoneHref}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#0369a1] hover:text-[#0284c7]"
              >
                <Phone className="h-4 w-4" />
                <span>Call {clinic.phone}</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#0284c7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369a1]"
              >
                Back to 3D Explorer
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="patient-name" className="block text-sm font-medium text-[#243952]">
                Full name
              </label>
              <input
                id="patient-name"
                type="text"
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="Priya Nair"
                className="mt-1.5 w-full rounded-lg border border-[#0f2138]/18 bg-[#f7fafd] px-3.5 py-2.5 text-sm text-[#0f2138] placeholder-[#7a8fa8] focus:border-[#0284c7] focus:bg-white focus:outline-none"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-amber-700">{errors.fullName}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="patient-phone" className="block text-sm font-medium text-[#243952]">
                  Phone number
                </label>
                <input
                  id="patient-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98450 12345"
                  className="mt-1.5 w-full rounded-lg border border-[#0f2138]/18 bg-[#f7fafd] px-3.5 py-2.5 text-sm text-[#0f2138] placeholder-[#7a8fa8] focus:border-[#0284c7] focus:bg-white focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-amber-700">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="patient-email" className="block text-sm font-medium text-[#243952]">
                  Email (optional)
                </label>
                <input
                  id="patient-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="priya@example.in"
                  className="mt-1.5 w-full rounded-lg border border-[#0f2138]/18 bg-[#f7fafd] px-3.5 py-2.5 text-sm text-[#0f2138] placeholder-[#7a8fa8] focus:border-[#0284c7] focus:bg-white focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-amber-700">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="visit-topic" className="block text-sm font-medium text-[#243952]">
                  Topic of visit
                </label>
                <select
                  id="visit-topic"
                  value={form.topic}
                  onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value as ModuleId }))}
                  className="mt-1.5 w-full rounded-lg border border-[#0f2138]/18 bg-[#f7fafd] py-2.5 pl-3.5 pr-8 text-sm text-[#0f2138] focus:border-[#0284c7] focus:bg-white focus:outline-none"
                >
                  {EXPLORER_MODULES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} — {m.startingFee.replace('From ', '')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="preferred-date" className="block text-sm font-medium text-[#243952]">
                  Preferred date
                </label>
                <input
                  id="preferred-date"
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) => setForm((p) => ({ ...p, preferredDate: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-[#0f2138]/18 bg-[#f7fafd] px-3.5 py-2.5 text-sm text-[#0f2138] focus:border-[#0284c7] focus:bg-white focus:outline-none"
                />
                {errors.preferredDate && (
                  <p className="mt-1 text-xs font-medium text-amber-700">{errors.preferredDate}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="visit-notes" className="block text-sm font-medium text-[#243952]">
                Short note (optional)
              </label>
              <textarea
                id="visit-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Recent lab results, side discomfort, or questions..."
                className="mt-1.5 w-full resize-none rounded-lg border border-[#0f2138]/18 bg-[#f7fafd] px-3.5 py-2.5 text-sm text-[#0f2138] placeholder-[#7a8fa8] focus:border-[#0284c7] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-xs text-[#475b75]">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <span>No payment required today</span>
              </p>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#0284c7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369a1] sm:w-auto"
              >
                {selectedLabService ? 'Confirm Lab Request' : 'Request Appointment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
