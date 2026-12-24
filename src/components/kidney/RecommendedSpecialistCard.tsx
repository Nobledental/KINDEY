"use client";

import React from 'react';
import { Calendar, Clock, Stethoscope, UserRound } from 'lucide-react';
import { SpecialtyDoctor } from './types';

interface RecommendedSpecialistCardProps {
  doctor: SpecialtyDoctor | null;
  matchedBy: 'procedure' | 'disease' | 'lab' | null;
  onBookDoctor?: () => void;
  /** Render style: sleek floating card on desktop stage, compact bar below stage on mobile. */
  variant?: 'floating' | 'compact';
  /** Extra top offset when another right-edge pill (e.g. Cryo/RFA switch) occupies top-16. */
  shiftDown?: boolean;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^dr\.?\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const RecommendedSpecialistCard: React.FC<RecommendedSpecialistCardProps> = ({
  doctor,
  matchedBy,
  onBookDoctor,
  variant = 'floating',
  shiftDown = false,
}) => {
  const matchLabel =
    matchedBy === 'procedure'
      ? 'Recommended for procedure'
      : matchedBy === 'lab'
        ? 'Recommended for lab result'
        : 'Recommended specialist';

  if (variant === 'compact') {
    if (!doctor) {
      return (
        <div
          data-testid="recommended-specialist-card-mobile"
          className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#0f2138]/12 bg-white/95 px-3.5 py-2.5 shadow-sm sm:hidden"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eef4fa] text-[#475b75]">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#0f2138]">Consult a Specialist</p>
              <p className="truncate text-[11px] text-[#5a6f8a]">
                Speak with a kidney doctor for personal advice
              </p>
            </div>
          </div>
          {onBookDoctor && (
            <button
              type="button"
              onClick={onBookDoctor}
              className="shrink-0 rounded-lg bg-[var(--kidney-theme,#0284c7)] px-3 py-1.5 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              Consult
            </button>
          )}
        </div>
      );
    }

    return (
      <div
        data-testid="recommended-specialist-card-mobile"
        className="mt-2 flex items-center justify-between gap-2.5 rounded-xl border border-[#0f2138]/14 bg-white/95 px-3 py-2.5 shadow-sm sm:hidden"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {doctor.photoUrl ? (
            <img
              src={doctor.photoUrl}
              alt={doctor.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#0f2138]/12"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef5fb] text-xs font-semibold text-[var(--kidney-theme,#0284c7)] ring-1 ring-[#0f2138]/10">
              {getInitials(doctor.name)}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-[var(--kidney-theme,#0284c7)]">
              {doctor.specialtyTag}
            </p>
            <p className="truncate text-xs font-semibold text-[#0f2138]">{doctor.name}</p>
            {doctor.opdTimings && (
              <p className="truncate text-[10px] text-[#5a6f8a]">{doctor.opdTimings}</p>
            )}
          </div>
        </div>
        {onBookDoctor && (
          <button
            type="button"
            onClick={onBookDoctor}
            className="shrink-0 rounded-lg bg-[var(--kidney-theme,#0284c7)] px-3 py-1.5 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            Book
          </button>
        )}
      </div>
    );
  }

  // Desktop floating glass card inside 3D viewer
  const positionClass = shiftDown ? 'top-[106px]' : 'top-16';

  if (!doctor) {
    return (
      <aside
        aria-label="Specialist consultation"
        data-testid="recommended-specialist-card"
        className={`pointer-events-auto absolute right-4 ${positionClass} z-20 hidden w-[236px] rounded-xl border border-[#0f2138]/14 bg-white/92 p-3 shadow-[0_12px_28px_rgba(15,33,56,0.1)] backdrop-blur-md sm:block`}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eef4fa] text-[#475b75]">
            <UserRound className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0f2138]">Consult a Specialist</p>
            <p className="text-[11px] leading-tight text-[#5a6f8a]">
              Get tailored kidney advice
            </p>
          </div>
        </div>
        {onBookDoctor && (
          <button
            type="button"
            onClick={onBookDoctor}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--kidney-theme,#0284c7)] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Consult a Specialist</span>
          </button>
        )}
      </aside>
    );
  }

  return (
    <aside
      aria-label="Recommended Specialist"
      data-testid="recommended-specialist-card"
      data-doctor-id={doctor.id}
      className={`pointer-events-auto absolute right-4 ${positionClass} z-20 hidden w-[248px] rounded-xl border border-[#0f2138]/14 bg-white/92 p-3 shadow-[0_14px_34px_rgba(15,33,56,0.12)] backdrop-blur-md sm:block`}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--kidney-theme,#0284c7)]">
        {matchLabel}
      </p>

      <div className="mt-1.5 flex items-start gap-2.5">
        {doctor.photoUrl ? (
          <img
            src={doctor.photoUrl}
            alt={doctor.name}
            className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-[#0f2138]/12"
          />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef5fb] text-xs font-semibold text-[var(--kidney-theme,#0284c7)] ring-1 ring-[#0f2138]/10">
            {getInitials(doctor.name)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold leading-snug text-[#0f2138]">
            {doctor.name}
          </p>
          <p className="truncate text-[11px] font-medium text-[#243952]">{doctor.specialtyTag}</p>
          {doctor.credentials && (
            <p className="truncate text-[10px] text-[#5a6f8a]">{doctor.credentials}</p>
          )}
        </div>
      </div>

      {(doctor.opdTimings || doctor.registrationNumber) && (
        <div className="mt-2 space-y-0.5 border-t border-[#0f2138]/10 pt-1.5 text-[10px] text-[#475b75]">
          {doctor.opdTimings && (
            <p className="flex items-center gap-1 truncate">
              <Clock className="h-3 w-3 shrink-0 text-[var(--kidney-theme,#0284c7)]" />
              <span className="truncate">{doctor.opdTimings}</span>
            </p>
          )}
          {doctor.registrationNumber && (
            <p className="truncate font-mono text-[10px] text-[#5a6f8a]">
              {doctor.registrationNumber}
            </p>
          )}
        </div>
      )}

      {onBookDoctor && (
        <button
          type="button"
          onClick={onBookDoctor}
          data-testid="book-recommended-doctor-btn"
          className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--kidney-theme,#0284c7)] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>Book Consultation</span>
        </button>
      )}
    </aside>
  );
};
