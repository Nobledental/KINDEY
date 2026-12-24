import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANATOMICAL_AUDIT_REPORT,
  KIDNEY_ONTOLOGY_DATA,
  KIDNEY_ONTOLOGY_REGISTRY,
} from '../data/kidneyOntologyRegistry';
import { EXPLORER_MODULES } from '../components/kidney/kidneyData';
import { PROCEDURES } from '../components/kidney/proceduresData';

test('kidneyOntologyRegistry covers gross, macro, and micro meshes with unique IDs and valid parent links', () => {
  assert.ok(KIDNEY_ONTOLOGY_REGISTRY.length >= 80, 'Expected exhaustive gross/macro/micro mesh map');

  const ids = new Set<string>();
  const scaleCounts = { gross: 0, macro: 0, micro: 0 };

  for (const node of KIDNEY_ONTOLOGY_REGISTRY) {
    assert.ok(!ids.has(node.meshId), `Duplicate meshId: ${node.meshId}`);
    ids.add(node.meshId);
    scaleCounts[node.scale] += 1;

    assert.ok(node.displayName.length > 0);
    assert.ok(node.plainLanguageSummary.length > 12);
    assert.ok(Array.isArray(node.relatedDiseases));
    assert.ok(Array.isArray(node.relatedLabs));
    assert.ok(Array.isArray(node.relatedProcedures));
    assert.ok(node.specialistRole.length > 0);
  }

  assert.ok(scaleCounts.gross >= 20, `Expected >=20 gross nodes, got ${scaleCounts.gross}`);
  assert.ok(scaleCounts.macro >= 25, `Expected >=25 macro nodes, got ${scaleCounts.macro}`);
  assert.ok(scaleCounts.micro >= 20, `Expected >=20 micro nodes, got ${scaleCounts.micro}`);

  for (const node of KIDNEY_ONTOLOGY_REGISTRY) {
    if (node.parentMeshId !== null) {
      assert.ok(
        ids.has(node.parentMeshId),
        `Invalid parentMeshId "${node.parentMeshId}" on node "${node.meshId}"`,
      );
    }
  }
});

test('kidneyOntologyRegistry references only valid disease and procedure IDs', () => {
  const validDiseases = new Set<string>(EXPLORER_MODULES.map((m) => m.id));
  const validProcedures = new Set<string>(PROCEDURES.map((p) => p.id));

  for (const node of KIDNEY_ONTOLOGY_REGISTRY) {
    for (const d of node.relatedDiseases) {
      assert.ok(validDiseases.has(d), `Invalid disease "${d}" on node "${node.meshId}"`);
    }
    for (const p of node.relatedProcedures) {
      assert.ok(validProcedures.has(p), `Invalid procedure "${p}" on node "${node.meshId}"`);
    }
  }

  // Ensure key audited macro & micro meshes exist
  const mustHave = [
    'abdominal_aorta',
    'inferior_vena_cava',
    'left_renal_vein_crossing',
    'left_renal_artery_short',
    'right_renal_artery_posterior',
    'afferent_arteriole',
    'macula_densa_0',
    'juxtaglomerular_apparatus',
    'loop_of_henle_thick',
    'dct',
    'tumor_mass',
    'gerotas_fascia',
  ];
  const ids = new Set(KIDNEY_ONTOLOGY_REGISTRY.map((n) => n.meshId));
  for (const id of mustHave) {
    assert.ok(ids.has(id), `Missing required meshId: ${id}`);
  }
});

test('anatomical audit report records both macro vessel and micro JGA verifications', () => {
  assert.equal(ANATOMICAL_AUDIT_REPORT.length, 3);
  assert.equal(KIDNEY_ONTOLOGY_DATA.nodes.length, KIDNEY_ONTOLOGY_REGISTRY.length);
  const ids = ANATOMICAL_AUDIT_REPORT.map((a) => a.id);
  assert.ok(ids.includes('left_renal_vein_anterior_to_aorta'));
  assert.ok(ids.includes('right_renal_artery_posterior_to_ivc'));
  assert.ok(ids.includes('dct_touches_afferent_at_macula_densa'));
});
