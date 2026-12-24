import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPARISON_ROWS,
  EXPLORER_MODULES,
  FAQ_ITEMS,
  advanceStoryStep,
  computeLeaderLabelLayout,
  detectActivePreset,
  formatLayerOpacity,
  getPresetLayers,
  getVisibleLabelsForState,
  setSingleLayerVisibility,
  validateAppointmentForm,
} from '../components/kidney';
import {
  DEFAULT_CLINIC_CONFIG,
  resolveClinicConfig,
  SEO_META,
} from '../demo/clearwaterConfig';

test('SEO title and meta description meet strict snippet length guidelines', () => {
  assert.ok(
    SEO_META.title.length >= 30 && SEO_META.title.length <= 60,
    `Title length ${SEO_META.title.length} outside 30-60 range`,
  );
  assert.ok(
    SEO_META.description.length >= 120 && SEO_META.description.length <= 160,
    `Description length ${SEO_META.description.length} outside 120-160 range`,
  );
});

test('all 9 modules contain 4 plain-English 2-sentence steps, INR fees, and FAQ has 6 questions', () => {
  assert.equal(EXPLORER_MODULES.length, 9);
  assert.equal(COMPARISON_ROWS.length, 9);
  for (const mod of EXPLORER_MODULES) {
    assert.equal(mod.steps.length, 4);
    assert.ok(mod.startingFee.includes('₹'), `${mod.id} fee should use INR ₹ symbol`);
    for (const step of mod.steps) {
      const sentences = step.explanation.split(/[.!?]+/).filter((s) => s.trim().length > 0);
      assert.equal(
        sentences.length,
        2,
        `${mod.id} step ${step.step} should have exactly 2 sentences`,
      );
    }
  }
  for (const row of COMPARISON_ROWS) {
    assert.ok(row.startingFee.includes('₹'), `${row.moduleId} comparison row should use INR ₹`);
  }
  assert.equal(FAQ_ITEMS.length, 6);
});

test('white-label clinic config includes Indian defaults and merges overrides cleanly', () => {
  assert.equal(DEFAULT_CLINIC_CONFIG.currencySymbol, '₹');
  assert.equal(DEFAULT_CLINIC_CONFIG.isVerified, true);
  assert.ok(DEFAULT_CLINIC_CONFIG.hospitalName.length > 0);
  assert.ok(DEFAULT_CLINIC_CONFIG.city.includes('India'));
  assert.ok(DEFAULT_CLINIC_CONFIG.doctorName.length > 0);
  assert.ok(DEFAULT_CLINIC_CONFIG.doctorCredentials.length > 0);
  assert.ok(DEFAULT_CLINIC_CONFIG.registrationNumber.length > 0);
  assert.ok(DEFAULT_CLINIC_CONFIG.lastReviewedDate.length > 0);

  const custom = resolveClinicConfig({
    hospitalName: 'Deccan Renal Institute',
    city: 'Hyderabad, India',
    isVerified: true,
  });
  assert.equal(custom.hospitalName, 'Deccan Renal Institute');
  assert.equal(custom.city, 'Hyderabad, India');
  assert.equal(custom.doctorName, DEFAULT_CLINIC_CONFIG.doctorName);
});

test('layer preset detection and individual overrides behave accurately', () => {
  const inside = getPresetLayers('inside');
  assert.equal(inside.outerShell, 'ghost');
  assert.equal(detectActivePreset(inside), 'inside');

  const blood = getPresetLayers('blood');
  assert.equal(blood.outerShell, 'hide');
  assert.equal(detectActivePreset(blood), 'blood');

  const custom = setSingleLayerVisibility(inside, 'urineFunnel', 'hide');
  assert.equal(custom.urineFunnel, 'hide');
  assert.equal(detectActivePreset(custom), null);

  assert.equal(formatLayerOpacity('show'), 1);
  assert.equal(formatLayerOpacity('ghost'), 0.25);
  assert.equal(formatLayerOpacity('hide'), 0);
});

test('story step advances from 1 through 4 and wraps cleanly to 1', () => {
  assert.equal(advanceStoryStep(1), 2);
  assert.equal(advanceStoryStep(2), 3);
  assert.equal(advanceStoryStep(3), 4);
  assert.equal(advanceStoryStep(4), 1);
});

test('module labels filter dynamically by module and step range', () => {
  const healthyLabels = getVisibleLabelsForState('healthy', 1);
  assert.ok(healthyLabels.some((l) => l.id === 'capsule'));
  assert.ok(!healthyLabels.some((l) => l.id === 'stone'));

  const stoneStep3 = getVisibleLabelsForState('stones', 3);
  assert.ok(stoneStep3.some((l) => l.id === 'stone'));
  assert.ok(!stoneStep3.some((l) => l.id === 'scope'));

  const stoneStep4 = getVisibleLabelsForState('stones', 4);
  assert.ok(stoneStep4.some((l) => l.id === 'scope'));
  assert.ok(!stoneStep4.some((l) => l.id === 'stone'));

  const ckdStep4 = getVisibleLabelsForState('ckd', 4);
  assert.ok(ckdStep4.some((l) => l.id === 'dialysis'));

  const rccStep2 = getVisibleLabelsForState('rcc', 2);
  assert.ok(rccStep2.some((l) => l.id === 'tumor_mass'));

  const pkdStep2 = getVisibleLabelsForState('pkd', 2);
  assert.ok(pkdStep2.some((l) => l.id === 'pkd_cysts'));

  const upjStep2 = getVisibleLabelsForState('upj', 2);
  assert.ok(upjStep2.some((l) => l.id === 'upj_pinch'));

  const akiStep2 = getVisibleLabelsForState('aki', 2);
  assert.ok(akiStep2.some((l) => l.id === 'aki_flow'));
});

test('leader label layout stays safely within viewport bounds on desktop and mobile', () => {
  const desktopRight = computeLeaderLabelLayout({
    anchorX: 900,
    anchorY: 320,
    side: 'right',
    viewportWidth: 1440,
    viewportHeight: 900,
  });
  assert.ok(desktopRight.cardX >= 14);
  assert.ok(desktopRight.cardX + 168 <= 1426);

  const mobileEdge = computeLeaderLabelLayout({
    anchorX: 360,
    anchorY: 180,
    side: 'right',
    viewportWidth: 390,
    viewportHeight: 740,
  });
  assert.ok(mobileEdge.cardX >= 14);
  assert.ok(mobileEdge.cardX + 168 <= 376);
  assert.ok(mobileEdge.cardY >= 70);
});

test('appointment form validation catches empty/invalid fields and accepts valid entries', () => {
  const empty = validateAppointmentForm({
    fullName: '',
    phone: '123',
    email: 'not-an-email',
    topic: 'stones',
    preferredDate: '',
    notes: '',
  });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.fullName);
  assert.ok(empty.errors.phone);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.preferredDate);

  const valid = validateAppointmentForm({
    fullName: 'Samira Nguyen',
    phone: '(512) 555-0148',
    email: 'samira@example.com',
    topic: 'healthy',
    preferredDate: '2026-04-12',
    notes: 'Annual kidney checkup',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
