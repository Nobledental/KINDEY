import React from 'react';
import { ChevronDown } from 'lucide-react';
import {
  buildOrganSeoConditions,
  buildOrganSeoFaqs,
  LAB_MARKER_REFERENCE,
} from './buildOrganExplorerJsonLd';
import { KIDNEY_DIET_TIERS } from '../../data/kidneyDietTiers';
import { KIDNEY_ONTOLOGY_REGISTRY } from '../../data/kidneyOntologyRegistry';
import type { OrganExplorerProps } from '../../types/organExplorer';
import type { ModuleId } from '../kidney/types';

interface OrganSeoArticleProps {
  hospital: OrganExplorerProps['hospital'];
  doctors?: OrganExplorerProps['doctors'];
  labServices?: OrganExplorerProps['labServices'];
  reviewMeta: OrganExplorerProps['reviewMeta'];
  onJumpToDisease?: (moduleId: ModuleId) => void;
}

/**
 * Pure server-readable semantic HTML SEO / GEO / E-E-A-T guide rendered below the 3D canvas.
 * Zero WebGL, zero client hooks, safe for Next.js 16 Server Components & AI crawlers.
 */
export const OrganSeoArticle: React.FC<OrganSeoArticleProps> = ({
  hospital,
  doctors = [],
  labServices,
  reviewMeta,
  onJumpToDisease,
}) => {
  const conditionRows = buildOrganSeoConditions(doctors, labServices);
  const faqItems = buildOrganSeoFaqs({ hospital, reviewMeta });

  const grossCount = KIDNEY_ONTOLOGY_REGISTRY.filter((n) => n.scale === 'gross').length;
  const macroCount = KIDNEY_ONTOLOGY_REGISTRY.filter((n) => n.scale === 'macro').length;
  const microCount = KIDNEY_ONTOLOGY_REGISTRY.filter((n) => n.scale === 'micro').length;

  return (
    <article
      id="kidney-seo-guide"
      aria-labelledby="kidney-seo-heading"
      className="mx-auto mt-10 max-w-6xl space-y-10 px-4 pb-12 text-[#0f2138] sm:px-6 lg:px-8"
    >
      {/* 1. Semantic 9-Condition Comparison Table */}
      <section aria-labelledby="kidney-seo-heading" className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <h2
            id="kidney-seo-heading"
            className="text-xl font-semibold tracking-tight text-[#0f2138] sm:text-2xl"
          >
            Plain-language guide to 9 kidney conditions
          </h2>
          <p className="text-sm leading-relaxed text-[#475b75]">
            Readable without 3D graphics. Compare common symptoms, key risk factors, typical care,
            matched specialists at {hospital.name}, and recommended in-house lab tests. Tests without
            a listed fee display <strong className="font-semibold text-[#0f2138]">Check at lab</strong>.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#0f2138]/12 bg-white/92 shadow-sm">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#0f2138]/12 bg-[#f3f8fc] text-[11px] font-semibold uppercase tracking-wide text-[#475b75]">
                <th scope="col" className="px-4 py-3">
                  Condition
                </th>
                <th scope="col" className="px-4 py-3">
                  Symptoms
                </th>
                <th scope="col" className="px-4 py-3">
                  Key Risk Factors
                </th>
                <th scope="col" className="px-4 py-3">
                  Typical Care
                </th>
                <th scope="col" className="px-4 py-3">
                  Matching Specialist
                </th>
                <th scope="col" className="px-4 py-3">
                  In-House Lab Test
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0f2138]/10">
              {conditionRows.map((row) => (
                <tr key={row.moduleId} className="align-top transition-colors hover:bg-[#f8fbfe]">
                  <th scope="row" className="px-4 py-3.5 font-semibold text-[#0f2138]">
                    {onJumpToDisease ? (
                      <button
                        type="button"
                        onClick={() => onJumpToDisease(row.moduleId)}
                        className="text-left text-[#0369a1] hover:underline"
                      >
                        {row.stage}
                      </button>
                    ) : (
                      row.stage
                    )}
                  </th>
                  <td className="px-4 py-3.5 leading-relaxed text-[#243952]">{row.symptoms}</td>
                  <td className="px-4 py-3.5 leading-relaxed text-[#475b75]">{row.riskFactors}</td>
                  <td className="px-4 py-3.5 leading-relaxed text-[#243952]">{row.typicalCare}</td>
                  <td className="px-4 py-3.5 text-[#0f2138]">{row.matchingSpecialist}</td>
                  <td className="px-4 py-3.5">
                    <span className="block font-medium text-[#0f2138]">{row.labTestName}</span>
                    <span
                      className={`mt-0.5 block font-mono text-[11px] tabular-nums ${
                        row.labPriceLabel === 'Check at lab'
                          ? 'text-[#64748b]'
                          : 'font-semibold text-[#0f766e]'
                      }`}
                    >
                      {row.labPriceLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Definition List: Key Clinical Terms & Diet Tiers (GEO / AI Crawler friendly) */}
      <section aria-labelledby="kidney-glossary-heading" className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#0f2138]/12 bg-white/92 p-5 shadow-sm">
          <h3 id="kidney-glossary-heading" className="text-base font-semibold text-[#0f2138]">
            Key lab markers &amp; KDIGO 2024 reference
          </h3>
          <p className="mt-1 text-xs text-[#475b75]">
            3D model atlas covers {grossCount} gross, {macroCount} macro, and {microCount} micro
            structures ({KIDNEY_ONTOLOGY_REGISTRY.length} total mapped meshes).
          </p>
          <dl className="mt-4 divide-y divide-[#0f2138]/10 text-xs">
            {LAB_MARKER_REFERENCE.map((marker) => (
              <div key={marker.id} className="py-2.5">
                <dt className="flex flex-wrap items-baseline justify-between gap-2 font-semibold text-[#0f2138]">
                  <span>{marker.name}</span>
                  <span className="font-mono text-[11px] font-medium text-[#0f766e]">
                    Normal: {marker.normalRange}
                  </span>
                </dt>
                <dd className="mt-1 leading-relaxed text-[#475b75]">
                  Risk threshold: <strong className="text-[#243952]">{marker.riskRange}</strong>.{' '}
                  {marker.kidneyEffect}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-xl border border-[#0f2138]/12 bg-white/92 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-[#0f2138]">
            Indian tiered kidney nutrition summary
          </h3>
          <p className="mt-1 text-xs text-[#475b75]">
            Practical home-cooking tiers aligned with prevention, CKD stage, and post-operative healing.
          </p>
          <dl className="mt-4 divide-y divide-[#0f2138]/10 text-xs">
            {KIDNEY_DIET_TIERS.map((tier) => (
              <div key={tier.id} className="py-2.5">
                <dt className="font-semibold text-[#0f2138]">
                  {tier.badge}: {tier.title}
                </dt>
                <dd className="mt-1 leading-relaxed text-[#475b75]">{tier.dailyRule}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 3. Structured Q&A Accordion */}
      <section id="faq" aria-labelledby="organ-faq-heading" className="space-y-4">
        <div className="max-w-3xl space-y-1.5">
          <h2
            id="organ-faq-heading"
            className="text-xl font-semibold tracking-tight text-[#0f2138] sm:text-2xl"
          >
            Frequently asked questions
          </h2>
          <p className="text-sm text-[#475b75]">
            Covers causes, KDIGO 2024 G-Stage × A-Stage meaning, all 13 surgical &amp; stone
            procedures, post-care, and Indian tiered diet guidance.
          </p>
        </div>

        <div className="divide-y divide-[#0f2138]/12 overflow-hidden rounded-xl border border-[#0f2138]/12 bg-white/94 shadow-sm">
          {faqItems.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0f2138] transition-colors hover:bg-[#f4f8fc]">
                <span>
                  <span className="mr-2 inline-block rounded bg-[#e0f2fe] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0369a1]">
                    {item.category}
                  </span>
                  {item.question}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#475b75] transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="border-t border-[#0f2138]/8 bg-[#fbfdff] px-5 py-4 text-sm leading-relaxed text-[#243952]">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </section>
    </article>
  );
};
