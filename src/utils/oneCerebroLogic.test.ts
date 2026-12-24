import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveClinicConfig } from '../demo/clearwaterConfig';
import {
  buildDynamicComparisonData,
  buildDynamicFaqItems,
  buildOneCerebroJsonLd,
  LAB_MARKER_REFERENCE,
} from '../demo/oneCerebroLogic';
import {
  parseDeepLinkParams,
  resolveAnatomyLabelMatch,
} from '../components/kidney';

test('dynamic comparison data covers all 9 diseases, 5 lab markers, and 13 procedures', () => {
  const data = buildDynamicComparisonData();
  assert.equal(data.diseases.length, 9);
  assert.equal(data.labMarkers.length, 5);
  assert.equal(data.procedures.length, 13);
  assert.ok(data.diseases.every((d) => d.numericFeeInr > 0));
  assert.ok(data.procedures.every((p) => p.numericFeeInr > 0 && p.summary.includes('→')));
  assert.deepEqual(
    LAB_MARKER_REFERENCE.map((m) => m.id),
    ['creatinine', 'egfr', 'hba1c', 'bloodPressure', 'proteinuria'],
  );
});

test('dynamic JSON-LD contains MedicalWebPage, 9 MedicalCondition, 13 MedicalProcedure, and FAQPage tied to clinic props', () => {
  const customClinic = resolveClinicConfig({
    hospitalName: 'Apex Renal Institute',
    doctorName: 'Dr. Vikram Mehta, MD, DM',
    registrationNumber: 'MMC Reg. #55102',
    siteUrl: 'https://apexrenal.example',
    isVerified: true,
  });
  const jsonLd = buildOneCerebroJsonLd(customClinic);
  const graph = jsonLd['@graph'] as Array<Record<string, unknown>>;

  const webPages = graph.filter((n) => n['@type'] === 'MedicalWebPage');
  const conditions = graph.filter((n) => n['@type'] === 'MedicalCondition');
  const procedures = graph.filter((n) => n['@type'] === 'MedicalProcedure');
  const faqs = graph.filter((n) => n['@type'] === 'FAQPage');

  assert.equal(webPages.length, 1);
  assert.equal(conditions.length, 9);
  assert.equal(procedures.length, 13);
  assert.equal(faqs.length, 1);
  assert.ok(String(webPages[0].name).includes('Apex Renal Institute'));
  assert.equal((webPages[0].reviewedBy as Record<string, string>).name, 'Dr. Vikram Mehta, MD, DM');
  assert.equal((webPages[0].reviewedBy as Record<string, string>).identifier, 'MMC Reg. #55102');

  const demoClinic = resolveClinicConfig({ isVerified: false });
  const demoGraph = buildOneCerebroJsonLd(demoClinic)['@graph'] as Array<Record<string, unknown>>;
  const demoWebPage = demoGraph.find((n) => n['@type'] === 'MedicalWebPage')!;
  assert.equal(demoWebPage.reviewedBy, undefined);

  const faqItems = buildDynamicFaqItems(customClinic);
  assert.ok(faqItems.length >= 11);
  assert.ok(faqItems.some((f) => f.question.includes('Dr. Vikram Mehta, MD, DM')));
});

test('parseDeepLinkParams supports disease, procedure, step, ablation, cutaway, lab values, and demo mode safely', () => {
  const parsed = parseDeepLinkParams(
    '?disease=stones&procedure=rirs&step=3&cutaway=inside&creatinine=2.6&egfr=42&hba1c=diabetes&bp=high&protein=elevated&imaging=ct_kub&demo=1',
  );
  assert.equal(parsed.disease, 'stones');
  assert.equal(parsed.procedure, 'rirs');
  assert.equal(parsed.step, 3);
  assert.equal(parsed.cutaway, 'inside');
  assert.equal(parsed.isVerifiedOverride, false);
  assert.deepEqual(parsed.labPatch, {
    creatinine: 2.6,
    egfr: 42,
    hba1c: 'diabetes',
    bloodPressure: 'high',
    proteinuria: 'elevated',
    imagingTag: 'ct_kub',
  });

  const invalid = parseDeepLinkParams('?disease=nope&procedure=fake&step=99&creatinine=999');
  assert.equal(invalid.disease, undefined);
  assert.equal(invalid.procedure, undefined);
  assert.equal(invalid.step, undefined);
  assert.equal(invalid.labPatch?.creatinine, 6.0);

  const tumor = resolveAnatomyLabelMatch('tumor_mass');
  assert.ok(tumor);
  assert.equal(tumor?.id, 'tumor_mass');
  assert.ok(tumor?.modules.includes('rcc'));
});
