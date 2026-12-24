import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAutoPeelLayers } from './autoPeelLogic';
import {
  DISEASE_CLINICAL_GUIDES,
  GUIDELINE_CITATION_FOOTER,
  PROCEDURE_CLINICAL_GUIDES,
} from './clinicalGuideData';
import {
  classifyAlbuminuriaFromAcr,
  classifyBloodPressure,
  classifyHbA1cFromPercent,
  computeKdigoGxAStage,
  DEFAULT_LAB_STATE,
} from './labSimulatorLogic';
import { EXPLORER_MODULES } from './kidneyData';
import { PROCEDURES } from './proceduresData';
import { NEPHRON_LABELS } from './nephronData';

test('auto-peel layers map diseases, procedures, and high creatinine accurately', () => {
  const healthy = resolveAutoPeelLayers({
    moduleId: 'healthy',
    step: 1,
    procedureId: null,
    labState: DEFAULT_LAB_STATE,
  });
  assert.equal(healthy.layers.outerShell, 'show');

  const ckd = resolveAutoPeelLayers({
    moduleId: 'ckd',
    step: 2,
    procedureId: null,
    labState: DEFAULT_LAB_STATE,
  });
  assert.equal(ckd.layers.outerShell, 'ghost');
  assert.equal(ckd.layers.filteringTissue, 'show');

  const highCr = resolveAutoPeelLayers({
    moduleId: 'healthy',
    step: 1,
    procedureId: null,
    labState: { ...DEFAULT_LAB_STATE, creatinine: 2.5 },
  });
  assert.equal(highCr.layers.outerShell, 'ghost');

  const rirs = resolveAutoPeelLayers({
    moduleId: 'stones',
    step: 3,
    procedureId: 'rirs',
    labState: DEFAULT_LAB_STATE,
  });
  assert.equal(rirs.layers.urineFunnel, 'show');
  assert.equal(rirs.layers.filteringTissue, 'ghost');
  assert.ok(rirs.cameraHint);

  const donor = resolveAutoPeelLayers({
    moduleId: 'healthy',
    step: 2,
    procedureId: 'donor_nephrectomy',
    labState: DEFAULT_LAB_STATE,
  });
  assert.equal(donor.layers.bloodVessels, 'show');
  assert.equal(donor.layers.outerShell, 'ghost');

  const partial = resolveAutoPeelLayers({
    moduleId: 'rcc',
    step: 1,
    procedureId: 'partial_nephrectomy',
    labState: DEFAULT_LAB_STATE,
  });
  assert.equal(partial.layers.outerShell, 'show');
});

test('clinical guides cover all 9 diseases and 13 procedures with KDIGO 2024 and AUA 2026 guidance', () => {
  for (const mod of EXPLORER_MODULES) {
    const g = DISEASE_CLINICAL_GUIDES[mod.id];
    assert.ok(g, `Missing guide for ${mod.id}`);
    assert.ok(g.causes.length >= 2);
    assert.ok(g.postCare.points.length >= 3);
  }
  for (const proc of PROCEDURES) {
    const g = PROCEDURE_CLINICAL_GUIDES[proc.id];
    assert.ok(g, `Missing guide for ${proc.id}`);
    assert.ok(g.causes.length >= 2);
    assert.ok(g.postCare.points.length >= 3);
  }
  assert.ok(GUIDELINE_CITATION_FOOTER.includes('KDIGO 2024'));
  assert.ok(GUIDELINE_CITATION_FOOTER.includes('AUA 2026'));
});

test('KDIGO GxA staging and numeric KFT classifiers behave accurately', () => {
  assert.equal(classifyAlbuminuriaFromAcr(15).code, 'A1');
  assert.equal(classifyAlbuminuriaFromAcr(30).code, 'A2');
  assert.equal(classifyAlbuminuriaFromAcr(300).code, 'A2');
  assert.equal(classifyAlbuminuriaFromAcr(301).code, 'A3');

  assert.equal(classifyHbA1cFromPercent(5.4), 'normal');
  assert.equal(classifyHbA1cFromPercent(6.0), 'prediabetes');
  assert.equal(classifyHbA1cFromPercent(7.2), 'diabetes');

  assert.equal(classifyBloodPressure(118, 76), 'normal');
  assert.equal(classifyBloodPressure(132, 82), 'elevated');
  assert.equal(classifyBloodPressure(144, 92), 'high');

  const g3bA2 = computeKdigoGxAStage(38, 120);
  assert.equal(g3bA2.combinedCode, 'G3b A2');
  assert.equal(g3bA2.riskTier, 'very_high');
  assert.ok(g3bA2.combinedSummary.includes('Moderate Albuminuria'));
});

test('micro-anatomy nephron labels include all key parts with analogies and lab markers', () => {
  const ids = new Set(NEPHRON_LABELS.map((l) => l.id));
  [
    'afferent_arteriole',
    'efferent_arteriole',
    'glomerulus_capillaries',
    'bowmans_capsule',
    'podocyte_slit_barrier',
    'juxtaglomerular_apparatus',
    'pct',
    'loop_of_henle',
    'dct',
    'collecting_duct',
    'peritubular_capillaries',
  ].forEach((required) => assert.ok(ids.has(required as never), `Missing ${required}`));
  assert.ok(NEPHRON_LABELS.every((l) => l.analogy.length > 0 && l.testedBy.length > 0));
});
