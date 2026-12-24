import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingContext,
  detectActiveLabMarker,
  formatLabServiceButtonLabel,
  matchRecommendedDoctor,
  resolveLabService,
} from './specialtyLogic';
import { DEFAULT_LAB_STATE } from './labSimulatorLogic';
import type { HospitalLabService, SpecialtyDoctor } from './types';

const TEST_DOCTORS: SpecialtyDoctor[] = [
  {
    id: 'nephro',
    name: 'Dr. Nephro',
    specialtyTag: 'Nephrologist',
    handledDiseases: ['healthy', 'ckd', 'aki', 'glomerulo'],
    handledProcedures: [],
    handledLabs: ['creatinine', 'egfr', 'urine_acr'],
  },
  {
    id: 'endo',
    name: 'Dr. Endo',
    specialtyTag: 'Urologist & Endourologist',
    handledDiseases: ['stones', 'upj'],
    handledProcedures: ['rirs', 'pcnl', 'eswl'],
    handledLabs: ['usg_kub', 'ct_kub'],
  },
  {
    id: 'onco',
    name: 'Dr. Onco',
    specialtyTag: 'Uro-Oncologist',
    handledDiseases: ['rcc'],
    handledProcedures: ['partial_nephrectomy', 'radical_nephrectomy', 'ablation'],
    handledLabs: ['mri'],
  },
  {
    id: 'tx',
    name: 'Dr. Transplant',
    specialtyTag: 'Transplant Surgeon',
    handledDiseases: [],
    handledProcedures: ['donor_nephrectomy'],
    handledLabs: [],
  },
];

test('matchRecommendedDoctor routes diseases, procedures, and lab markers accurately', () => {
  assert.equal(matchRecommendedDoctor(TEST_DOCTORS, { diseaseId: 'ckd' }).doctor?.id, 'nephro');
  assert.equal(matchRecommendedDoctor(TEST_DOCTORS, { diseaseId: 'stones' }).doctor?.id, 'endo');
  assert.equal(
    matchRecommendedDoctor(TEST_DOCTORS, { diseaseId: 'healthy', procedureId: 'rirs' }).doctor?.id,
    'endo',
  );
  assert.equal(
    matchRecommendedDoctor(TEST_DOCTORS, { diseaseId: 'rcc', procedureId: 'partial_nephrectomy' })
      .doctor?.id,
    'onco',
  );
  assert.equal(
    matchRecommendedDoctor(TEST_DOCTORS, { diseaseId: 'healthy', procedureId: 'donor_nephrectomy' })
      .doctor?.id,
    'tx',
  );
  assert.equal(
    matchRecommendedDoctor(TEST_DOCTORS, { diseaseId: 'stones', labMarkerId: 'creatinine' }).doctor
      ?.id,
    'nephro',
  );
});

test('matchRecommendedDoctor never invents a doctor when list is empty or unmatched', () => {
  assert.equal(matchRecommendedDoctor([], { diseaseId: 'ckd' }).doctor, null);
  assert.equal(matchRecommendedDoctor(undefined, { procedureId: 'rirs' }).doctor, null);
  assert.equal(matchRecommendedDoctor(TEST_DOCTORS, { diseaseId: 'unknown_id' }).doctor, null);
});

test('detectActiveLabMarker identifies modified markers and imaging tags', () => {
  assert.equal(detectActiveLabMarker(DEFAULT_LAB_STATE), null);
  assert.equal(detectActiveLabMarker({ ...DEFAULT_LAB_STATE, creatinine: 2.4 }), 'creatinine');
  assert.equal(detectActiveLabMarker({ ...DEFAULT_LAB_STATE, egfr: 55 }), 'egfr');
  assert.equal(
    detectActiveLabMarker({ ...DEFAULT_LAB_STATE, proteinuria: 'elevated' }),
    'urine_acr',
  );
  assert.equal(
    detectActiveLabMarker({ ...DEFAULT_LAB_STATE, imagingTag: 'ultrasound' }),
    'usg_kub',
  );
  assert.equal(detectActiveLabMarker({ ...DEFAULT_LAB_STATE, imagingTag: 'ct_kub' }), 'ct_kub');
});

test('lab service lookup supports aliases and hides price when priceInr is missing', () => {
  const catalog: Record<string, HospitalLabService> = {
    creatinine: { testName: 'Serum Creatinine', priceInr: 250 },
    egfr: { testName: 'eGFR Panel' },
    usg_kub: { testName: 'Ultrasound KUB', priceInr: 1200 },
    urine_acr: { testName: 'Urine ACR', priceInr: 650 },
  };

  assert.equal(formatLabServiceButtonLabel(catalog.creatinine), 'Book Test (₹250)');
  assert.equal(formatLabServiceButtonLabel(catalog.egfr), 'Book Test at Lab');
  assert.equal(formatLabServiceButtonLabel(catalog.usg_kub), 'Book Test (₹1,200)');

  assert.equal(resolveLabService(catalog, 'ultrasound')?.key, 'usg_kub');
  assert.equal(resolveLabService(catalog, 'proteinuria')?.key, 'urine_acr');
  assert.equal(resolveLabService(catalog, 'ct_kub'), null);
  assert.deepEqual(
    buildBookingContext({ diseaseId: 'stones', procedureId: 'rirs', labMarkerId: 'ct_kub' }),
    { diseaseId: 'stones', procedureId: 'rirs', labMarkerId: 'ct_kub' },
  );
});
