import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareablePatientUrl,
  buildSnapshotFromState,
  convertPrefilledLabsToLabState,
  hasAnyPrefilledLab,
  resolveDietTierForState,
  resolveFollowUpLabForState,
  resolvePostCareIdForState,
} from '../components/organ/modeLogic';
import { DEFAULT_LAB_STATE } from '../components/kidney/labSimulatorLogic';
import {
  buildQuizQuestionForMesh,
  CLINICAL_VIGNETTES,
} from '../data/kidneyStudentQuiz';
import { KIDNEY_ONTOLOGY_REGISTRY } from '../data/kidneyOntologyRegistry';

test('convertPrefilledLabsToLabState maps Smart Scanner values accurately and clamps bounds', () => {
  const patch = convertPrefilledLabsToLabState({
    creatinine: 2.345,
    egfr: 42,
    urineAcr: 120,
    hba1c: 7.4,
    systolicBp: 146,
    diastolicBp: 92,
  });

  assert.equal(patch.creatinine, 2.35);
  assert.equal(patch.egfr, 42);
  assert.equal(patch.urineAcr, 120);
  assert.equal(patch.proteinuria, 'elevated');
  assert.equal(patch.hba1cPercent, 7.4);
  assert.equal(patch.hba1c, 'diabetes');
  assert.equal(patch.bpSystolic, 146);
  assert.equal(patch.bpDiastolic, 92);
  assert.equal(patch.bloodPressure, 'high');
  assert.equal(hasAnyPrefilledLab({ creatinine: 1.4 }), true);
  assert.equal(hasAnyPrefilledLab({}), false);
});

test('buildSnapshotFromState emits complete KidneyExplorerSnapshot contract', () => {
  const snapshot = buildSnapshotFromState({
    organId: 'kidney',
    scale: 'macro',
    diseaseId: 'ckd',
    procedureId: null,
    labValues: { ...DEFAULT_LAB_STATE, creatinine: 2.8, egfr: 36, urineAcr: 145, proteinuria: 'elevated' },
    layers: {
      outerShell: 'ghost',
      filteringTissue: 'show',
      urineFunnel: 'show',
      bloodVessels: 'show',
    },
    cameraTarget: [0.1234, -0.2234, 0],
    timestamp: '2026-12-24T07:00:00.000Z',
  });

  assert.equal(snapshot.organId, 'kidney');
  assert.equal(snapshot.scale, 'macro');
  assert.equal(snapshot.diseaseId, 'ckd');
  assert.equal(snapshot.procedureId, null);
  assert.equal(snapshot.cutawayState.preset, 'inside');
  assert.deepEqual(snapshot.cameraTarget, [0.123, -0.223, 0]);
  assert.equal(snapshot.attachedDietTier, 'tier3');
  assert.equal(snapshot.attachedPostCareId, 'disease:ckd');
  assert.equal(snapshot.timestamp, '2026-12-24T07:00:00.000Z');
});

test('resolveDietTierForState and resolvePostCareIdForState handle procedures and labs', () => {
  assert.equal(resolveDietTierForState('stones', 'rirs', DEFAULT_LAB_STATE), 'tier4');
  assert.equal(resolvePostCareIdForState('stones', 'rirs'), 'procedure:rirs');
  assert.equal(
    resolveDietTierForState('healthy', null, { ...DEFAULT_LAB_STATE, egfr: 98, creatinine: 0.9 }),
    'tier1',
  );
  assert.equal(
    resolveDietTierForState('ckd', null, { ...DEFAULT_LAB_STATE, egfr: 55, creatinine: 1.5 }),
    'tier2',
  );
});

test('resolveFollowUpLabForState keeps optional priceInr undefined without inventing ₹ values', () => {
  const result = resolveFollowUpLabForState(
    {
      egfr: {
        testName: 'eGFR Panel',
        sampleType: 'Blood',
        reportTime: 'Same day',
        isHomeCollectionAvailable: true,
      },
    },
    'ckd',
    { ...DEFAULT_LAB_STATE, egfr: 48 },
  );

  assert.equal(result.markerId, 'egfr');
  assert.equal(result.service.priceInr, undefined);
});

test('buildShareablePatientUrl preserves disease, procedure, scale, and lab params', () => {
  const url = buildShareablePatientUrl('https://example.org/kidney?mode=patient', {
    disease: 'stones',
    procedure: 'rirs',
    scale: 'gross',
    cutaway: 'inside',
    labState: { ...DEFAULT_LAB_STATE, creatinine: 1.4, egfr: 68 },
  });
  assert.match(url, /disease=stones/);
  assert.match(url, /procedure=rirs/);
  assert.match(url, /scale=gross/);
  assert.match(url, /cutaway=inside/);
  assert.match(url, /creatinine=1\.4/);
  assert.match(url, /egfr=68/);
});

test('kidneyStudentQuiz generates 4-option MCQs from ontology registry and defines 3 valid vignettes', () => {
  const grossQ = buildQuizQuestionForMesh('pelvis');
  assert.ok(grossQ);
  assert.equal(grossQ.options.length, 4);
  assert.equal(new Set(grossQ.options.map((o) => o.meshId)).size, 4);
  assert.ok(grossQ.options.some((o) => o.meshId === 'pelvis'));
  assert.ok(grossQ.bloodSupply.length > 5);
  assert.ok(grossQ.nerveSupply.length > 5);

  const macroQ = buildQuizQuestionForMesh('left_renal_vein_crossing');
  assert.ok(macroQ);
  assert.equal(macroQ.targetNode.scale, 'macro');
  assert.equal(macroQ.options.length, 4);

  const microQ = buildQuizQuestionForMesh('glomerulus_capillaries');
  assert.ok(microQ);
  assert.equal(microQ.targetNode.scale, 'micro');
  assert.equal(microQ.options.length, 4);

  assert.equal(CLINICAL_VIGNETTES.length, 3);
  const registryIds = new Set(KIDNEY_ONTOLOGY_REGISTRY.map((n) => n.meshId));
  for (const v of CLINICAL_VIGNETTES) {
    assert.equal(v.options.length, 4);
    assert.ok(v.options.some((o) => o.id === v.correctOptionId));
    assert.ok(v.targetMeshIds.some((id) => registryIds.has(id)));
  }
});
