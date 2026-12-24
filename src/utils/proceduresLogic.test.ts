import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getProcedureById,
  getProceduresByTab,
  PROCEDURE_TABS,
  PROCEDURES,
} from '../components/kidney';

test('Treatments & Procedures contains exactly 3 tabs and 13 procedures (5 + 5 + 3)', () => {
  assert.equal(PROCEDURE_TABS.length, 3);
  assert.equal(PROCEDURES.length, 13);
  assert.equal(getProceduresByTab('stones').length, 5);
  assert.equal(getProceduresByTab('nephrectomy').length, 5);
  assert.equal(getProceduresByTab('ablation_recon').length, 3);
});

test('every procedure has 4 plain-English 2-sentence steps and INR ₹ starting fee', () => {
  for (const proc of PROCEDURES) {
    assert.equal(proc.steps.length, 4);
    assert.ok(proc.startingFee.includes('₹'), `${proc.id} fee should use INR ₹`);
    for (const step of proc.steps) {
      const sentences = step.explanation.split(/[.!?]+/).filter((s) => s.trim().length > 0);
      assert.equal(
        sentences.length,
        2,
        `${proc.id} step ${step.step} should have exactly 2 sentences`,
      );
    }
  }
});

test('getProcedureById resolves specific procedures across all 3 tabs accurately', () => {
  assert.equal(getProcedureById('rirs').tab, 'stones');
  assert.equal(getProcedureById('eswl').tab, 'stones');
  assert.equal(getProcedureById('partial_nephrectomy').baseModuleId, 'rcc');
  assert.equal(getProcedureById('donor_nephrectomy').tab, 'nephrectomy');
  assert.equal(getProcedureById('ablation').baseModuleId, 'rcc');
  assert.equal(getProcedureById('pyeloplasty').baseModuleId, 'upj');
});
