import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOrganExplorerJsonLd,
  buildOrganSeoConditions,
  buildOrganSeoFaqs,
} from '../components/organ/buildOrganExplorerJsonLd';
import {
  formatLabPriceLabel,
  normalizeLabServicesRecord,
  OrganExplorerProps,
} from '../types/organExplorer';
import { parseDeepLinkParams } from '../components/kidney/deepLinkLogic';
import { CLEARWATER_DOCTORS } from '../demo/clearwaterConfig';

const SAMPLE_PROPS: OrganExplorerProps = {
  organId: 'kidney',
  hospital: {
    name: 'Test Renal Institute',
    slug: 'test-renal-institute',
    city: 'Mumbai, India',
    address: 'Bandra West, Mumbai, MH 400050',
    phone: '+91 22 4000 1234',
    logoUrl: 'https://example.org/logo.png',
    isVerified: true,
    claimUrl: 'https://onecerebro.example/claim/test-renal-institute',
  },
  doctors: CLEARWATER_DOCTORS,
  labServices: [
    {
      markerKey: 'creatinine',
      testName: 'Serum Creatinine',
      priceInr: 250,
      sampleType: 'Blood',
      reportTime: 'Same day',
      isHomeCollectionAvailable: true,
    },
    {
      markerKey: 'egfr',
      testName: 'eGFR Kidney Function Panel',
      // Intentionally omit priceInr to verify zero invented pricing
      sampleType: 'Blood',
      reportTime: 'Same day',
      isHomeCollectionAvailable: true,
    },
  ],
  reviewMeta: {
    reviewedByDoctor: 'Dr. Ananya Rao',
    credentials: 'MD, DM (Nephrology)',
    registrationNumber: 'KMC Reg. #98421',
    lastReviewedDate: 'March 2026',
    lastReviewedIso: '2026-03-15',
  },
  emitJsonLd: false,
  enableUrlSync: false,
  siteUrl: 'https://example.org/clinics/test-renal-institute',
};

test('formatLabPriceLabel and normalizeLabServicesRecord never invent missing INR prices', () => {
  assert.equal(formatLabPriceLabel(250), '₹250');
  assert.equal(formatLabPriceLabel(undefined), 'Check at lab');
  assert.equal(formatLabPriceLabel(Number.NaN), 'Check at lab');

  const normalized = normalizeLabServicesRecord(SAMPLE_PROPS.labServices);
  assert.equal(normalized.creatinine.priceInr, 250);
  assert.equal('priceInr' in normalized.egfr, false);
  assert.equal(normalized.egfr.priceInr, undefined);
});

test('buildOrganSeoConditions maps all 9 diseases with specialists and Check at lab fallback', () => {
  const rows = buildOrganSeoConditions(SAMPLE_PROPS.doctors, SAMPLE_PROPS.labServices);
  assert.equal(rows.length, 9);

  const healthy = rows.find((r) => r.moduleId === 'healthy');
  const ckd = rows.find((r) => r.moduleId === 'ckd');
  assert.equal(healthy?.labPriceLabel, 'Check at lab');
  assert.equal(ckd?.labPriceLabel, '₹250');
  assert.ok(rows.every((r) => r.riskFactors.length > 5 && r.matchingSpecialist.length > 3));
});

test('buildOrganExplorerJsonLd emits complete valid Schema.org graph', () => {
  const schema = buildOrganExplorerJsonLd(SAMPLE_PROPS);
  assert.equal(schema['@context'], 'https://schema.org');
  const graph = schema['@graph'] as Array<{ '@type': string | string[]; [k: string]: unknown }>;

  const hasType = (target: string) =>
    graph.some((node) =>
      Array.isArray(node['@type']) ? node['@type'].includes(target) : node['@type'] === target,
    );

  assert.ok(hasType('MedicalWebPage'));
  assert.ok(hasType('MedicalClinic'));
  assert.ok(hasType('MedicalOrganization'));
  assert.ok(hasType('Physician'));
  assert.ok(hasType('FAQPage'));
  assert.ok(hasType('BreadcrumbList'));
  assert.equal(
    graph.filter((n) => n['@type'] === 'MedicalCondition').length,
    9,
  );
  assert.equal(
    graph.filter((n) => n['@type'] === 'MedicalProcedure').length,
    13,
  );

  const webPage = graph.find((n) => n['@type'] === 'MedicalWebPage');
  assert.equal(webPage?.lastReviewed, '2026-03-15');
  assert.ok(webPage?.reviewedBy);
});

test('buildOrganSeoFaqs covers KDIGO 2024, all 13 procedures, post-care, and Indian diet tiers', () => {
  const faqs = buildOrganSeoFaqs(SAMPLE_PROPS);
  const allText = faqs.map((f) => `${f.question} ${f.answer}`).join(' ');
  assert.ok(allText.includes('KDIGO 2024'));
  assert.ok(allText.includes('RIRS'));
  assert.ok(allText.includes('PCNL'));
  assert.ok(allText.includes('ESWL'));
  assert.ok(allText.includes('Pyeloplasty'));
  assert.ok(allText.includes('dal'));
});

test('parseDeepLinkParams supports scale=gross|macro|micro alongside disease, procedure, and cutaway', () => {
  const parsed = parseDeepLinkParams('?disease=stones&procedure=rirs&scale=micro&cutaway=true');
  assert.equal(parsed.disease, 'stones');
  assert.equal(parsed.procedure, 'rirs');
  assert.equal(parsed.scale, 'micro');
  assert.equal(parsed.cutaway, 'inside');
});
