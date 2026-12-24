import {
  KIDNEY_ONTOLOGY_REGISTRY,
  KidneyOntologyNode,
  OntologyScale,
} from './kidneyOntologyRegistry';
import type { LabSimulatorState, ModuleId, ProcedureId } from '../components/kidney/types';

export interface AnatomyStudyFact {
  bloodSupply: string;
  nerveSupply: string;
  highYieldPearl: string;
}

export interface QuizQuestion {
  targetNode: KidneyOntologyNode;
  options: KidneyOntologyNode[];
  correctMeshId: string;
  bloodSupply: string;
  nerveSupply: string;
  highYieldPearl: string;
}

export interface ClinicalVignette {
  id: string;
  title: string;
  subtitle: string;
  caseText: string;
  initialScale: OntologyScale;
  initialDisease: ModuleId;
  initialProcedure: ProcedureId | null;
  initialLabs: Partial<LabSimulatorState>;
  targetMeshIds: string[];
  targetHint: string;
  questionPrompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
  takeawayPearls: string[];
}

/**
 * Curated blood/nerve supply & high-yield exam pearls keyed by ontology meshId.
 * Kept strictly in `kidneyStudentQuiz.ts` so listing/emr/patient bundles stay lean.
 */
export const ANATOMY_STUDY_FACTS: Record<string, AnatomyStudyFact> = {
  capsule_front: {
    bloodSupply: 'Perforating branches of capsular & renal arteries',
    nerveSupply: 'T10–L1 renal plexus (pain-sensitive when stretched)',
    highYieldPearl: 'Sudden swelling stretches the fibrous capsule, causing dull flank ache.',
  },
  capsule_back: {
    bloodSupply: 'Posterior segmental capsular twigs',
    nerveSupply: 'T10–L1 visceral afferents + adjacent subcostal nerves',
    highYieldPearl: 'Standard PCNL accesses the kidney posteriorly along Brodel’s avascular line.',
  },
  adrenal: {
    bloodSupply: 'Superior, middle, and inferior suprarenal arteries',
    nerveSupply: 'Direct preganglionic sympathetic fibers (T8–L1) to medulla',
    highYieldPearl: 'Sits inside Gerota’s fascia separated from the kidney by a thin septum.',
  },
  cortex: {
    bloodSupply: 'Interlobular arteries → afferent arterioles (~90% of renal blood flow)',
    nerveSupply: 'Sympathetic vasoconstrictor fibers regulating GFR & renin release',
    highYieldPearl: 'Houses renal corpuscles (glomeruli), PCT, and DCT.',
  },
  pyramid: {
    bloodSupply: 'Vasa recta descending from juxtamedullary efferent arterioles',
    nerveSupply: 'Minimal direct innervation; governed largely by ADH & medullary osmolarity',
    highYieldPearl: 'Relatively hypoxic zone vulnerable to papillary necrosis (NSAIDs, diabetes, sickle cell).',
  },
  pelvis: {
    bloodSupply: 'Ureteric twigs from renal artery & segmental branches',
    nerveSupply: 'T11–L2 sympathetic fibers (mediates colicky stretch pain)',
    highYieldPearl: 'Funnel where major calyces converge; commonest site for staghorn calculi.',
  },
  ureter: {
    bloodSupply: 'Renal, gonadal, abdominal aorta, common iliac & vesical branches',
    nerveSupply: 'T11–L2 (flank-to-groin referred pain via genitofemoral pathway)',
    highYieldPearl: '3 physiologic narrowings trap stones: UPJ, iliac crossing, and UVJ.',
  },
  artery: {
    bloodSupply: 'Direct lateral branch of abdominal aorta at L1–L2',
    nerveSupply: 'Dense peri-arterial renal plexus (T10–L1 sympathetic fibers)',
    highYieldPearl: 'Right renal artery is longer and courses posterior to the IVC.',
  },
  vein: {
    bloodSupply: 'Drains renal capillary beds directly into the IVC',
    nerveSupply: 'Thin adventitial autonomic plexus',
    highYieldPearl: 'Left renal vein is longer, crosses anterior to the aorta, and can be compressed (Nutcracker syndrome).',
  },
  stone: {
    bloodSupply: 'Avascular crystalline calculus inside urine collecting space',
    nerveSupply: 'No intrinsic nerves; colic arises from upstream smooth muscle spasm & distension',
    highYieldPearl: 'NCCT KUB (non-contrast) is the gold standard for stone size & Hounsfield density.',
  },
  tumor_mass: {
    bloodSupply: 'Richly hypervascular neo-angiogenesis (VEGF-driven)',
    nerveSupply: 'Lacks organized capsule innervation; painless until invasion/bleeding',
    highYieldPearl: 'Classic triad (hematuria, flank pain, mass) occurs in <15%; most are incidental.',
  },
  abdominal_aorta: {
    bloodSupply: 'Main systemic conduit giving paired renal arteries at L1–L2',
    nerveSupply: 'Aorticorenal & celiac autonomic plexuses',
    highYieldPearl: 'Lies immediately left of the IVC; anterior to lumbar vertebral bodies.',
  },
  inferior_vena_cava: {
    bloodSupply: 'Receives bilateral renal veins and drains to right atrium',
    nerveSupply: 'Minimal adventitial nerve fibers',
    highYieldPearl: 'RCC can extend as a tumor thrombus into the renal vein and IVC.',
  },
  left_renal_vein_crossing: {
    bloodSupply: 'Drains left kidney, left gonadal vein & left adrenal vein into IVC',
    nerveSupply: 'Renal autonomic fibers hugging vessel wall',
    highYieldPearl: 'Crosses anterior to the abdominal aorta underneath the SMA (Nutcracker window).',
  },
  right_renal_artery_posterior: {
    bloodSupply: 'Direct branch of aorta travelling behind the IVC',
    nerveSupply: 'Sympathetic T10–L1 renal plexus',
    highYieldPearl: 'Passes posterior to the IVC to enter the right renal hilum.',
  },
  afferent_arteriole: {
    bloodSupply: 'Branch of interlobular (cortical radiate) artery',
    nerveSupply: 'Sympathetic fibers & baroreceptor JG cells triggering renin',
    highYieldPearl: 'NSAIDs block prostaglandins → afferent constriction → sudden GFR drop.',
  },
  efferent_arteriole: {
    bloodSupply: 'Drains glomerular capillaries into peritubular capillaries / vasa recta',
    nerveSupply: 'Sympathetic fibers & Angiotensin II sensitivity',
    highYieldPearl: 'ACEi/ARBs dilate the efferent arteriole, lowering intraglomerular pressure & proteinuria.',
  },
  glomerulus_capillaries: {
    bloodSupply: 'High-pressure fenestrated capillary tuft between two arterioles',
    nerveSupply: 'No intrinsic neural input; regulated by tubuloglomerular feedback',
    highYieldPearl: 'Site of primary plasma ultrafiltration (~125 mL/min healthy GFR).',
  },
  bowmans_capsule: {
    bloodSupply: 'Supplied indirectly via adjacent peritubular capillary network',
    nerveSupply: 'None directly',
    highYieldPearl: 'Collects protein-free ultrafiltrate before routing it into the PCT.',
  },
  podocyte_slit_barrier: {
    bloodSupply: 'Nourished across GBM by glomerular capillary plasma',
    nerveSupply: 'None directly',
    highYieldPearl: 'Negative charge + slit diaphragm block albumin; effacement causes nephrotic proteinuria.',
  },
  juxtaglomerular_apparatus: {
    bloodSupply: 'Adjacent to afferent arteriole & macula densa contact zone',
    nerveSupply: 'Rich β1-adrenergic sympathetic innervation triggering renin release',
    highYieldPearl: 'Senses NaCl delivery at macula densa to govern RAAS & blood pressure.',
  },
  pct: {
    bloodSupply: 'Cortical peritubular capillary bed',
    nerveSupply: 'Sympathetic fibers enhancing Na⁺/H₂O reabsorption',
    highYieldPearl: 'Reabsorbs ~65% of filtered water/Na⁺ and 100% of glucose & amino acids (SGLT2 site).',
  },
  loop_of_henle: {
    bloodSupply: 'Vasa recta countercurrent exchange',
    nerveSupply: 'None directly',
    highYieldPearl: 'Establishes the medullary osmotic gradient; TAL hosts the NKCC2 loop diuretic target.',
  },
  dct: {
    bloodSupply: 'Peritubular capillaries',
    nerveSupply: 'Minimal; aldosterone & PTH sensitive',
    highYieldPearl: 'Loops directly back to touch the afferent arteriole at the macula densa.',
  },
  collecting_duct: {
    bloodSupply: 'Vasa recta & peritubular network',
    nerveSupply: 'None directly; principal cells respond to ADH & aldosterone',
    highYieldPearl: 'Final site of urine concentration and K⁺ / H⁺ fine-tuning.',
  },
};

const DEFAULT_STUDY_FACT_BY_SCALE: Record<OntologyScale, AnatomyStudyFact> = {
  gross: {
    bloodSupply: 'Branch of the renal arterial & venous system originating from abdominal aorta/IVC',
    nerveSupply: 'Sympathetic T10–L1 renal plexus accompanying the renal vessels',
    highYieldPearl: 'Correlate gross cutaway landmarks with ultrasound or non-contrast CT KUB views.',
  },
  macro: {
    bloodSupply: 'Great retroperitoneal vessel, segmental branch, or perirenal lymphatic channel',
    nerveSupply: 'T10–L1 splanchnic sympathetic fibers & vagal parasympathetic filaments',
    highYieldPearl: 'Left renal vein crosses anterior to aorta; right renal artery runs posterior to IVC.',
  },
  micro: {
    bloodSupply: 'Glomerular tuft, peritubular capillaries, or medullary vasa recta',
    nerveSupply: 'Tubuloglomerular feedback + β1-sympathetic signaling at the JGA',
    highYieldPearl: 'Microscopic injury drives rising creatinine, dropping eGFR, and albuminuria (A1–A3).',
  },
};

export function getStudyFactForNode(node: KidneyOntologyNode): AnatomyStudyFact {
  return ANATOMY_STUDY_FACTS[node.meshId] ?? DEFAULT_STUDY_FACT_BY_SCALE[node.scale];
}

/**
 * Generates a deterministic 4-option multiple-choice question directly from `kidneyOntologyRegistry.ts`.
 */
export function buildQuizQuestionForMesh(meshId: string): QuizQuestion | null {
  const normalized = meshId.trim().toLowerCase();
  const targetNode =
    KIDNEY_ONTOLOGY_REGISTRY.find((n) => n.meshId.toLowerCase() === normalized) ??
    KIDNEY_ONTOLOGY_REGISTRY.find((n) => normalized.includes(n.meshId.toLowerCase())) ??
    null;

  if (!targetNode) return null;

  const sameScalePool = KIDNEY_ONTOLOGY_REGISTRY.filter(
    (n) =>
      n.scale === targetNode.scale &&
      n.meshId !== targetNode.meshId &&
      n.parentMeshId !== null &&
      !n.meshId.endsWith('_group') &&
      !n.meshId.endsWith('_root') &&
      !n.meshId.endsWith('_overlay'),
  );

  const fallbackPool = KIDNEY_ONTOLOGY_REGISTRY.filter(
    (n) => n.meshId !== targetNode.meshId && n.displayName !== targetNode.displayName,
  );
  const pool = sameScalePool.length >= 3 ? sameScalePool : fallbackPool;

  // Deterministic pseudo-shuffle anchored on meshId so distractors stay stable on re-render
  let seed = 0;
  for (let i = 0; i < targetNode.meshId.length; i += 1) {
    seed = (seed * 31 + targetNode.meshId.charCodeAt(i)) % 1000003;
  }

  const distractors: KidneyOntologyNode[] = [];
  const usedNames = new Set<string>([targetNode.displayName]);
  let cursor = seed % pool.length;
  let guard = 0;
  while (distractors.length < 3 && guard < pool.length * 2) {
    const candidate = pool[cursor % pool.length];
    if (!usedNames.has(candidate.displayName)) {
      usedNames.add(candidate.displayName);
      distractors.push(candidate);
    }
    cursor = (cursor + 7) % pool.length;
    guard += 1;
  }

  const options = [targetNode, ...distractors];
  // Rotate option order deterministically based on seed
  const shift = seed % options.length;
  const rotated = options.map((_, idx) => options[(idx + shift) % options.length]);
  const fact = getStudyFactForNode(targetNode);

  return {
    targetNode,
    options: rotated,
    correctMeshId: targetNode.meshId,
    bloodSupply: fact.bloodSupply,
    nerveSupply: fact.nerveSupply,
    highYieldPearl: fact.highYieldPearl,
  };
}

/**
 * 3 built-in mini clinical vignettes for medical & dental students.
 */
export const CLINICAL_VIGNETTES: ClinicalVignette[] = [
  {
    id: 'diabetic_ckd_a2',
    title: 'Diabetic + Elevated Creatinine + A2 ACR',
    subtitle: 'Case 1 · Nephrology & Systemic Care',
    caseText:
      'A 56-year-old woman with 12 years of poorly controlled type 2 diabetes (HbA1c 8.1%, BP 148/92 mmHg) has Serum Creatinine 2.4 mg/dL, eGFR 38 mL/min/1.73m², and Urine ACR 145 mg/g. She asks why sugar affects her kidneys.',
    initialScale: 'micro',
    initialDisease: 'ckd',
    initialProcedure: null,
    initialLabs: {
      creatinine: 2.4,
      egfr: 38,
      hba1c: 'diabetes',
      hba1cPercent: 8.1,
      bloodPressure: 'high',
      bpSystolic: 148,
      bpDiastolic: 92,
      proteinuria: 'elevated',
      urineAcr: 145,
    },
    targetMeshIds: [
      'glomerulus_capillaries',
      'podocyte_slit_barrier',
      'gbm_ring',
      'bowmans_capsule',
      'cortex',
      'afferent_arteriole',
      'efferent_arteriole',
    ],
    targetHint: 'Click the damaged glomerular filtration tuft / podocyte barrier (or cortex).',
    questionPrompt: 'Which KDIGO 2024 G×A classification matches this patient’s labs?',
    options: [
      { id: 'g2_a1', label: 'G2 A1 — Mildly decreased, normal albuminuria' },
      { id: 'g3b_a2', label: 'G3b A2 — Moderately to severely decreased, moderately increased ACR' },
      { id: 'g4_a3', label: 'G4 A3 — Severely decreased, severely increased ACR' },
      { id: 'g1_a2', label: 'G1 A2 — Normal eGFR, microalbuminuria' },
    ],
    correctOptionId: 'g3b_a2',
    explanation:
      'eGFR 38 falls in G3b (30–44 mL/min/1.73m²), and Urine ACR 145 mg/g falls in A2 (30–300 mg/g). Chronic hyperglycemia thickens the GBM and injures podocytes, causing albumin leakage.',
    takeawayPearls: [
      'First-line kidney protection typically includes BP control, ACEi/ARB, and SGLT2 inhibitor review.',
      'Avoid routine NSAID painkillers (especially in dental/ortho patients with G3b CKD).',
    ],
  },
  {
    id: 'stone_colic_hydro',
    title: 'Flank-to-Groin Colic with Hydronephrosis',
    subtitle: 'Case 2 · Endourology & Acute Care',
    caseText:
      'A 34-year-old man presents with sudden wave-like right flank pain radiating to the groin, nausea, and pink urine. NCCT KUB shows a 9 mm dense stone lodged near the upper ureter/pelvis with mild hydronephrosis.',
    initialScale: 'gross',
    initialDisease: 'stones',
    initialProcedure: null,
    initialLabs: {
      creatinine: 1.2,
      egfr: 78,
      imagingTag: 'ct_kub',
    },
    targetMeshIds: ['stone', 'pelvis', 'ureter', 'upj_swollen', 'upj_pinch'],
    targetHint: 'Click the obstructing stone, renal pelvis, or ureter drainage tube on the 3D kidney.',
    questionPrompt: 'Which minimally invasive endoscopic procedure dusts an intrarenal/upper-ureter stone without a skin incision?',
    options: [
      { id: 'rirs', label: 'RIRS (Flexible Ureteroscopy with Holmium/Thulium Laser)' },
      { id: 'radical', label: 'Radical Nephrectomy' },
      { id: 'pyeloplasty', label: 'Pyeloplasty Reconstruction' },
      { id: 'donor', label: 'Living Donor Nephrectomy' },
    ],
    correctOptionId: 'rirs',
    explanation:
      'RIRS advances a slender flexible ureteroscope up the natural urinary tract into the renal pelvis/calyces to dust stones with laser energy—zero external incision and quick discharge.',
    takeawayPearls: [
      'Flank-to-groin pain follows T11–L2 visceral afferents / genitofemoral nerve referral.',
      'Fever + obstructing stone is a urological emergency requiring urgent decompression.',
    ],
  },
  {
    id: 'hematuria_upper_pole_mass',
    title: 'Painless Hematuria + Upper Pole Mass',
    subtitle: 'Case 3 · Uro-Oncology & Nephron Sparing',
    caseText:
      'A 62-year-old smoker undergoes ultrasound for painless visible blood in urine. Contrast CT shows a well-circumscribed 3.2 cm enhancing mass restricted to the upper pole cortex (no renal vein or IVC thrombus).',
    initialScale: 'gross',
    initialDisease: 'rcc',
    initialProcedure: null,
    initialLabs: {
      creatinine: 1.1,
      egfr: 74,
      imagingTag: 'ct_kub',
    },
    targetMeshIds: ['tumor_mass', 'cortex', 'capsule_front', 'adrenal'],
    targetHint: 'Click the cortical tumor mass (or upper pole cortex) on the 3D kidney.',
    questionPrompt: 'For a localized T1a (<4 cm) cortical mass, which surgical option best preserves long-term kidney function?',
    options: [
      { id: 'eswl', label: 'ESWL Shock Wave Lithotripsy' },
      { id: 'partial_nephrectomy', label: 'Partial Nephrectomy (Nephron-Sparing Resection)' },
      { id: 'cyst_ablation', label: 'Simple Cyst Aspiration & Sclerotherapy' },
      { id: 'ureteroscopy_stent', label: 'Diagnostic Ureteroscopy & JJ Stent' },
    ],
    correctOptionId: 'partial_nephrectomy',
    explanation:
      'Partial nephrectomy removes the enhancing tumor with a clean rim while keeping the majority of healthy filtering nephrons intact, cutting future CKD and cardiovascular risk.',
    takeawayPearls: [
      'Always evaluate the left/right renal veins and IVC on staging CT for tumor thrombus.',
      'Avoid unnecessary nephrotoxins before and after renal surgery.',
    ],
  },
];

export const STUDENT_QUIZ_BUNDLE = {
  studyFacts: ANATOMY_STUDY_FACTS,
  vignettes: CLINICAL_VIGNETTES,
  buildQuizQuestionForMesh,
  getStudyFactForNode,
};
