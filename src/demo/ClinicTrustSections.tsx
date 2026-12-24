import React from 'react';
import {
  Activity,
  BadgeCheck,
  Building2,
  ChevronDown,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import type { ModuleId, ProcedureId } from '../components/kidney';
import { ClinicConfig, DEFAULT_CLINIC_CONFIG } from './clearwaterConfig';
import { buildDynamicComparisonData, buildDynamicFaqItems } from './oneCerebroLogic';

interface ClinicTrustSectionsProps {
  clinic?: ClinicConfig;
  onSelectTopic: (moduleId: ModuleId) => void;
  onSelectProcedure?: (procedureId: ProcedureId) => void;
  onOpenBooking: (moduleId?: ModuleId) => void;
}

export const ClinicTrustSections: React.FC<ClinicTrustSectionsProps> = ({
  clinic = DEFAULT_CLINIC_CONFIG,
  onSelectTopic,
  onSelectProcedure,
  onOpenBooking,
}) => {
  const { diseases, labMarkers, procedures } = buildDynamicComparisonData();
  const faqItems = buildDynamicFaqItems(clinic);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <section
        id="visit"
        aria-labelledby="clinic-trust-heading"
        className="border-t border-[#0f2138]/12 py-14 sm:py-16"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            {clinic.isVerified ? (
              <>
                <div
                  data-testid="verified-doctor-badge"
                  className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#0369a1]"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Medically reviewed guide · Updated {clinic.lastReviewedDate}</span>
                  <span className="inline-flex items-center gap-1 rounded bg-[#e0f2fe] px-1.5 py-0.5 text-[11px] font-semibold text-[#0369a1]">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                </div>
                <h2
                  id="clinic-trust-heading"
                  className="mt-3 text-2xl font-semibold tracking-tight text-[#0f2138] sm:text-3xl"
                  style={{ textWrap: 'balance' }}
                >
                  Calm, plain-English kidney care led by {clinic.doctorName}
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#475b75]">
                  Every 3D model, stage explanation, lab simulator range, and starting fee estimate
                  on this page is reviewed directly by our lead physician so you can understand your
                  options before stepping into the hospital.
                </p>
                <p className="mt-4 text-sm text-[#243952]">
                  {clinic.doctorCredentials}
                  <span className="mx-2 text-[#8ba0b8]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-xs text-[#475b75] tabular-nums">
                    {clinic.registrationNumber}
                  </span>
                </p>
              </>
            ) : (
              <div
                data-testid="one-cerebro-claim-card"
                className="rounded-xl border border-[#0284c7]/25 bg-white/75 p-6 shadow-[0_10px_30px_rgba(30,58,95,0.06)] backdrop-blur-md"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0369a1]">
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>One Cerebro Preview Mode</span>
                </div>
                <h2
                  id="clinic-trust-heading"
                  className="mt-2.5 text-2xl font-semibold tracking-tight text-[#0f2138] sm:text-3xl"
                  style={{ textWrap: 'balance' }}
                >
                  Own this hospital? Claim your 3D-powered profile on One Cerebro
                </h2>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#475b75] sm:text-base">
                  Verify your lead nephrologist credentials, medical registration number, clinic
                  address, and transparent INR fee schedules to unlock the verified physician badge
                  and Schema.org search visibility.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenBooking('healthy')}
                  className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#0f2138] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0284c7] sm:text-sm"
                >
                  Claim Hospital Profile
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-xl border border-[#0f2138]/12 bg-white p-6 shadow-[0_10px_30px_rgba(30,58,95,0.06)] lg:col-span-5">
            <h3 className="text-base font-semibold text-[#0f2138]">
              {clinic.hospitalName} · {clinic.city}
            </h3>
            <ul className="space-y-3 text-sm text-[#243952]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
                <span>{clinic.address}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
                <span>{clinic.hours}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#0284c7]" />
                <a
                  href={clinic.phoneHref}
                  className="font-mono text-[#0f2138] transition-colors hover:text-[#0369a1] tabular-nums"
                >
                  {clinic.phone}
                </a>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => onOpenBooking('healthy')}
              className="mt-2 w-full rounded-lg bg-[#0284c7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369a1]"
            >
              Schedule a Visit
            </button>
          </div>
        </div>
      </section>

      <section
        id="compare"
        aria-labelledby="compare-heading"
        className="border-t border-[#0f2138]/12 py-14 sm:py-16"
      >
        <div className="max-w-3xl">
          <h2
            id="compare-heading"
            className="text-2xl font-semibold tracking-tight text-[#0f2138] sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            Complete kidney guide: {diseases.length} conditions, {labMarkers.length} lab markers &amp;{' '}
            {procedures.length} procedures
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475b75] sm:text-base">
            Transparent INR starting estimates before insurance coverage. Everything below is plain
            HTML readable without 3D graphics; select any condition or procedure to launch its
            interactive 3D walkthrough.
          </p>
        </div>

        <h3 className="mt-9 text-base font-semibold text-[#0f2138]">
          9 Kidney Conditions &amp; Stages
        </h3>
        <div className="mt-3 hidden overflow-hidden rounded-xl border border-[#0f2138]/12 bg-white shadow-[0_10px_30px_rgba(30,58,95,0.06)] md:block">
          <table className="w-full border-collapse text-left text-sm" data-testid="table-diseases">
            <thead>
              <tr className="border-b border-[#0f2138]/12 bg-[#f3f8fd] text-xs font-medium text-[#475b75]">
                <th scope="col" className="px-5 py-3.5">Condition / Stage</th>
                <th scope="col" className="px-5 py-3.5">Common Symptoms</th>
                <th scope="col" className="px-5 py-3.5">Typical Care</th>
                <th scope="col" className="px-5 py-3.5 text-right">Starting Fee</th>
              </tr>
            </thead>
            <tbody>
              {diseases.map((row) => (
                <tr
                  key={row.moduleId}
                  className="border-b border-[#0f2138]/10 last:border-b-0 transition-colors hover:bg-[#f7fbff]"
                >
                  <td className="px-5 py-4 align-top">
                    <button
                      type="button"
                      onClick={() => onSelectTopic(row.moduleId)}
                      className="text-left font-semibold text-[#0f2138] underline-offset-4 transition-colors hover:text-[#0369a1] hover:underline"
                    >
                      {row.stage}
                    </button>
                  </td>
                  <td className="px-5 py-4 align-top text-[#334862]">{row.symptoms}</td>
                  <td className="px-5 py-4 align-top text-[#334862]">{row.treatment}</td>
                  <td className="px-5 py-4 text-right align-top font-mono text-sm font-medium text-[#0f2138] whitespace-nowrap tabular-nums">
                    {row.startingFee}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 grid gap-3 md:hidden">
          {diseases.map((row) => (
            <article
              key={row.moduleId}
              className="rounded-xl border border-[#0f2138]/12 bg-white p-4 shadow-[0_6px_20px_rgba(30,58,95,0.05)]"
            >
              <div className="flex items-baseline justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectTopic(row.moduleId)}
                  className="text-left text-base font-semibold text-[#0f2138] hover:text-[#0369a1]"
                >
                  {row.stage}
                </button>
                <span className="shrink-0 font-mono text-sm font-medium text-[#0369a1] tabular-nums">
                  {row.startingFee}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475b75]">
                <strong className="font-medium text-[#0f2138]">Symptoms:</strong> {row.symptoms}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475b75]">
                <strong className="font-medium text-[#0f2138]">Care:</strong> {row.treatment}
              </p>
            </article>
          ))}
        </div>

        <h3 className="mt-12 flex items-center gap-2 text-base font-semibold text-[#0f2138]">
          <Activity className="h-4 w-4 text-[#0284c7]" />
          <span>5 Key Lab Markers &amp; Kidney Effects</span>
        </h3>
        <div className="mt-3 hidden overflow-hidden rounded-xl border border-[#0f2138]/12 bg-white shadow-[0_10px_30px_rgba(30,58,95,0.06)] md:block">
          <table className="w-full border-collapse text-left text-sm" data-testid="table-lab-markers">
            <thead>
              <tr className="border-b border-[#0f2138]/12 bg-[#f3f8fd] text-xs font-medium text-[#475b75]">
                <th scope="col" className="px-5 py-3.5">Lab Marker</th>
                <th scope="col" className="px-5 py-3.5">Normal Range</th>
                <th scope="col" className="px-5 py-3.5">Risk Threshold</th>
                <th scope="col" className="px-5 py-3.5">What It Shows on the Kidney</th>
              </tr>
            </thead>
            <tbody>
              {labMarkers.map((marker) => (
                <tr
                  key={marker.id}
                  className="border-b border-[#0f2138]/10 last:border-b-0 transition-colors hover:bg-[#f7fbff]"
                >
                  <td className="px-5 py-3.5 align-top font-semibold text-[#0f2138]">
                    {marker.name}
                  </td>
                  <td className="px-5 py-3.5 align-top font-mono text-xs text-emerald-700 whitespace-nowrap">
                    {marker.normalRange}
                  </td>
                  <td className="px-5 py-3.5 align-top font-mono text-xs text-amber-700 whitespace-nowrap">
                    {marker.riskRange}
                  </td>
                  <td className="px-5 py-3.5 align-top text-[#334862]">{marker.kidneyEffect}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 grid gap-3 md:hidden">
          {labMarkers.map((marker) => (
            <article
              key={marker.id}
              className="rounded-xl border border-[#0f2138]/12 bg-white p-4 shadow-[0_6px_20px_rgba(30,58,95,0.05)]"
            >
              <p className="text-sm font-semibold text-[#0f2138]">{marker.name}</p>
              <p className="mt-1.5 text-xs text-[#475b75]">
                <strong className="text-emerald-700">Normal:</strong> {marker.normalRange}
                <span className="mx-1.5 text-[#8ba0b8]">·</span>
                <strong className="text-amber-700">Risk:</strong> {marker.riskRange}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#334862]">{marker.kidneyEffect}</p>
            </article>
          ))}
        </div>

        <h3 className="mt-12 flex items-center gap-2 text-base font-semibold text-[#0f2138]">
          <Stethoscope className="h-4 w-4 text-[#0284c7]" />
          <span>13 Kidney Treatments &amp; Procedures</span>
        </h3>
        <div className="mt-3 hidden overflow-hidden rounded-xl border border-[#0f2138]/12 bg-white shadow-[0_10px_30px_rgba(30,58,95,0.06)] md:block">
          <table className="w-full border-collapse text-left text-sm" data-testid="table-procedures">
            <thead>
              <tr className="border-b border-[#0f2138]/12 bg-[#f3f8fd] text-xs font-medium text-[#475b75]">
                <th scope="col" className="px-5 py-3.5">Procedure</th>
                <th scope="col" className="px-5 py-3.5">Category</th>
                <th scope="col" className="px-5 py-3.5">Step-by-Step Overview</th>
                <th scope="col" className="px-5 py-3.5 text-right">Starting Fee</th>
              </tr>
            </thead>
            <tbody>
              {procedures.map((proc) => (
                <tr
                  key={proc.id}
                  className="border-b border-[#0f2138]/10 last:border-b-0 transition-colors hover:bg-[#f7fbff]"
                >
                  <td className="px-5 py-3.5 align-top">
                    <button
                      type="button"
                      onClick={() => onSelectProcedure?.(proc.id)}
                      className="text-left font-semibold text-[#0f2138] underline-offset-4 transition-colors hover:text-[#0369a1] hover:underline"
                    >
                      {proc.title}
                    </button>
                    <p className="mt-0.5 text-xs text-[#5a6f8a]">{proc.subtitle}</p>
                  </td>
                  <td className="px-5 py-3.5 align-top text-xs font-medium text-[#475b75] whitespace-nowrap">
                    {proc.tabLabel}
                  </td>
                  <td className="px-5 py-3.5 align-top text-xs leading-relaxed text-[#334862]">
                    {proc.summary}
                  </td>
                  <td className="px-5 py-3.5 text-right align-top font-mono text-sm font-medium text-[#0f2138] whitespace-nowrap tabular-nums">
                    {proc.startingFee}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 grid gap-3 md:hidden">
          {procedures.map((proc) => (
            <article
              key={proc.id}
              className="rounded-xl border border-[#0f2138]/12 bg-white p-4 shadow-[0_6px_20px_rgba(30,58,95,0.05)]"
            >
              <div className="flex items-baseline justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectProcedure?.(proc.id)}
                  className="text-left text-sm font-semibold text-[#0f2138] hover:text-[#0369a1]"
                >
                  {proc.title}
                </button>
                <span className="shrink-0 font-mono text-xs font-medium text-[#0369a1] tabular-nums">
                  {proc.startingFee}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#5a6f8a]">{proc.tabLabel}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#334862]">{proc.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-t border-[#0f2138]/12 py-14 sm:py-16"
      >
        <div className="max-w-2xl">
          <h2
            id="faq-heading"
            className="text-2xl font-semibold tracking-tight text-[#0f2138] sm:text-3xl"
          >
            Common patient questions
          </h2>
          <p className="mt-2 text-sm text-[#475b75] sm:text-base">
            Clear, plain-English answers covering all 9 kidney conditions, 5 lab markers, and 13
            treatment options.
          </p>
        </div>

        <div
          data-testid="faq-accordion"
          className="mt-8 divide-y divide-[#0f2138]/12 rounded-xl border border-[#0f2138]/12 bg-white shadow-[0_10px_30px_rgba(30,58,95,0.06)]"
        >
          {faqItems.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0f2138] transition-colors hover:bg-[#f7fbff] sm:text-base">
                <span>{item.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#475b75] transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="px-5 pb-5 pr-10 text-sm leading-relaxed text-[#334862]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
