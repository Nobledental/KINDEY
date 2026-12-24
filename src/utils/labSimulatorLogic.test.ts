import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLabVisualModifiers,
  DEFAULT_LAB_STATE,
  getCkdStageFromEgfr,
  IMAGING_TAGS,
  isLabStateModified,
  LAB_PRESETS,
} from '../components/kidney';

test('eGFR accurately maps to CKD Stage 1 through Stage 5 badges', () => {
  assert.equal(getCkdStageFromEgfr(120).stage, 1);
  assert.equal(getCkdStageFromEgfr(90).stage, 1);
  assert.equal(getCkdStageFromEgfr(89).stage, 2);
  assert.equal(getCkdStageFromEgfr(60).stage, 2);
  assert.equal(getCkdStageFromEgfr(59).stage, 3);
  assert.equal(getCkdStageFromEgfr(30).stage, 3);
  assert.equal(getCkdStageFromEgfr(29).stage, 4);
  assert.equal(getCkdStageFromEgfr(15).stage, 4);
  assert.equal(getCkdStageFromEgfr(14).stage, 5);
  assert.equal(getCkdStageFromEgfr(10).stage, 5);
});

test('creatinine threshold starts dimming and shifting filter tone above 1.3 mg/dL', () => {
  const normal = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, creatinine: 1.0 });
  assert.equal(normal.creatinineSeverity, 0);
  assert.equal(normal.flowDimFactor, 1);

  const borderline = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, creatinine: 1.3 });
  assert.equal(borderline.creatinineSeverity, 0);

  const elevated = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, creatinine: 3.65 });
  assert.ok(elevated.creatinineSeverity > 0.45 && elevated.creatinineSeverity < 0.55);
  assert.ok(elevated.flowDimFactor < 0.75);
  assert.ok(elevated.filterShiftFactor > 0.35);

  const severe = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, creatinine: 6.0 });
  assert.equal(severe.creatinineSeverity, 1);
  assert.ok(severe.flowDimFactor < 0.4);
});

test('HbA1c, blood pressure, and proteinuria update corresponding 3D modifiers', () => {
  const pre = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, hba1c: 'prediabetes' });
  const diab = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, hba1c: 'diabetes' });
  assert.ok(pre.microStressIntensity > 0 && pre.microStressIntensity < diab.microStressIntensity);
  assert.equal(diab.microStressIntensity, 1);

  const bpNormal = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, bloodPressure: 'normal' });
  const bpHigh = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, bloodPressure: 'high' });
  assert.ok(bpHigh.arteryPulseSpeed > bpNormal.arteryPulseSpeed);
  assert.ok(bpHigh.arteryTensionScale > bpNormal.arteryTensionScale);

  const prot = computeLabVisualModifiers({ ...DEFAULT_LAB_STATE, proteinuria: 'elevated' });
  assert.equal(prot.proteinLeakActive, true);
  assert.equal(computeLabVisualModifiers(DEFAULT_LAB_STATE).proteinLeakActive, false);
});

test('all 3 presets and 4 imaging tags are defined with valid ranges', () => {
  assert.equal(LAB_PRESETS.length, 3);
  assert.equal(IMAGING_TAGS.length, 4);
  assert.equal(isLabStateModified(DEFAULT_LAB_STATE), false);

  for (const preset of LAB_PRESETS) {
    assert.ok(preset.state.creatinine >= 0.6 && preset.state.creatinine <= 6.0);
    assert.ok(preset.state.egfr >= 10 && preset.state.egfr <= 120);
  }
  const diabeticPreset = LAB_PRESETS.find((p) => p.id === 'diabetic_risk');
  assert.ok(diabeticPreset);
  assert.equal(isLabStateModified(diabeticPreset.state), true);
  assert.equal(getCkdStageFromEgfr(diabeticPreset.state.egfr).stage, 3);
});
