import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MACRO_SUBLAYERS,
  MACRO_ANATOMY_LIST,
  MACRO_HOTSPOTS,
} from '../data/macroAnatomy';
import { KIDNEY_PHYSIOLOGY_MECHANISMS } from '../data/kidneyPhysiology';
import {
  ANTIBIOTIC_CLASSES,
  EXPANDED_DIAGNOSTIC_TESTS,
  IMAGING_COMPARISON,
  MEDICATION_SAFETY_DISCLAIMER,
  NEPHROTOXIC_WARNINGS,
} from '../data/kidneyMedsAndDiagnostics';
import { KIDNEY_DIET_TIERS } from '../data/kidneyDietTiers';

test('macroAnatomy dataset includes all 5 anatomical layers and valid 3D hotspots', () => {
  assert.equal(MACRO_ANATOMY_LIST.length, 5);
  assert.deepEqual(
    MACRO_ANATOMY_LIST.map((l) => l.id),
    ['arterial', 'venous', 'nerves', 'lymphatics', 'fascia'],
  );
  assert.equal(DEFAULT_MACRO_SUBLAYERS.referredPainMap, true);
  assert.ok(MACRO_HOTSPOTS.length >= 6);
  for (const hs of MACRO_HOTSPOTS) {
    assert.equal(hs.position.length, 3);
    assert.ok(hs.clinicalRelevance.length > 5);
  }
});

test('kidneyPhysiology covers RAAS, EPO, Vitamin D, and Fluid/Electrolyte/Acid-Base with 4 steps each', () => {
  assert.equal(KIDNEY_PHYSIOLOGY_MECHANISMS.length, 4);
  assert.deepEqual(
    KIDNEY_PHYSIOLOGY_MECHANISMS.map((m) => m.id),
    ['raas', 'epo', 'vitamin_d', 'electrolytes'],
  );
  for (const m of KIDNEY_PHYSIOLOGY_MECHANISMS) {
    assert.equal(m.steps.length, 4);
    assert.ok(m.clinicalLink.length > 10);
  }
});

test('kidneyMedsAndDiagnostics includes disclaimer, nitrofurantoin lower-UTI caveat, imaging matrix, and nephrotoxic warnings', () => {
  assert.ok(MEDICATION_SAFETY_DISCLAIMER.includes('Prescribed by a doctor only'));
  assert.ok(MEDICATION_SAFETY_DISCLAIMER.includes('eGFR'));
  assert.equal(EXPANDED_DIAGNOSTIC_TESTS.length, 5);
  assert.equal(IMAGING_COMPARISON.length, 4);
  const nitro = ANTIBIOTIC_CLASSES.find((a) => a.id === 'nitrofurantoin');
  assert.ok(nitro);
  assert.equal(nitro.lowerUtiOnly, true);
  assert.ok(nitro.keyNote.toLowerCase().includes('lower uti only'));
  assert.ok(NEPHROTOXIC_WARNINGS.some((w) => w.id === 'nsaids'));
  assert.ok(NEPHROTOXIC_WARNINGS.some((w) => w.id === 'herbal_supplements'));
});

test('kidneyDietTiers includes 4 selectable tiers with Indian everyday food examples and Tier 4 red flags', () => {
  assert.equal(KIDNEY_DIET_TIERS.length, 4);
  const combined = JSON.stringify(KIDNEY_DIET_TIERS).toLowerCase();
  assert.ok(combined.includes('dal'));
  assert.ok(combined.includes('paneer'));
  assert.ok(combined.includes('curd'));
  assert.ok(combined.includes('lemon'));
  assert.ok(combined.includes('leach'));
  const tier4 = KIDNEY_DIET_TIERS.find((t) => t.id === 'tier4');
  assert.ok(tier4?.redFlags && tier4.redFlags.length >= 3);
});
