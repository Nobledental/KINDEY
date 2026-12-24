export interface DiagnosticTestEntry {
  id: string;
  name: string;
  category: 'urine' | 'blood';
  normalSummary: string;
  whatItChecks: string;
  whyItMatters: string;
}

export interface ImagingComparisonEntry {
  id: string;
  modality: string;
  radiation: string;
  bestFor: string;
  notes: string;
}

export interface AntibioticClassEntry {
  id: string;
  className: string;
  typicalUse: string;
  examples: string;
  keyNote: string;
  lowerUtiOnly?: boolean;
  renalDoseNote: string;
}

export interface NephrotoxicItem {
  id: string;
  name: string;
  examples: string;
  riskSummary: string;
  saferQuestion: string;
}

export const MEDICATION_SAFETY_DISCLAIMER =
  'Prescribed by a doctor only; doses depend on eGFR. Educational class overview — never start, stop, or adjust medicines without your physician.';

export const EXPANDED_DIAGNOSTIC_TESTS: DiagnosticTestEntry[] = [
  {
    id: 'urine_routine',
    name: 'Urine Routine & Microscopy',
    category: 'urine',
    normalSummary: 'Minimal pus cells (<5/HPF), no RBCs or casts',
    whatItChecks: 'Pus cells (WBCs), red blood cells (RBCs), cellular casts, crystals, protein, and nitrites.',
    whyItMatters:
      'Quickly flags hidden kidney infections, stone bleeding, or glomerular inflammation (RBC casts) under a microscope.',
  },
  {
    id: 'urine_culture',
    name: 'Urine Culture & Sensitivity',
    category: 'urine',
    normalSummary: 'No significant bacterial growth',
    whatItChecks: 'Grows bacteria in the lab and tests which specific antibiotics reliably clear that germ.',
    whyItMatters:
      'Ensures antibiotics are matched precisely to your bacteria, lowering resistance and preventing repeat pyelonephritis.',
  },
  {
    id: 'electrolytes',
    name: 'Electrolytes & Uric Acid',
    category: 'blood',
    normalSummary: 'Na⁺ 135–145 · K⁺ 3.5–5.0 mEq/L · Ca²⁺ 8.5–10.2 mg/dL',
    whatItChecks: 'Potassium (K⁺), Sodium (Na⁺), Calcium (Ca²⁺), and Uric Acid levels.',
    whyItMatters:
      'High potassium affects heart rhythm; elevated uric acid raises gout and uric-acid kidney stone risk.',
  },
  {
    id: 'bun_urea',
    name: 'BUN / Blood Urea',
    category: 'blood',
    normalSummary: 'BUN 7–20 mg/dL · Urea 15–40 mg/dL',
    whatItChecks: 'Tracks leftover protein-breakdown waste filtered by the kidneys.',
    whyItMatters:
      'Interpreted alongside creatinine to tell true kidney filtering decline apart from simple dehydration.',
  },
  {
    id: 'cystatin_c',
    name: 'Cystatin C',
    category: 'blood',
    normalSummary: 'Typically ~0.5–1.0 mg/L (lab-specific)',
    whatItChecks: 'Muscle-independent filtration marker used for sharper eGFR confirmation.',
    whyItMatters:
      'Helpful when muscle mass is very low or very high, where creatinine alone can misestimate kidney function.',
  },
];

export const IMAGING_COMPARISON: ImagingComparisonEntry[] = [
  {
    id: 'usg_kub',
    modality: 'USG KUB (Ultrasound)',
    radiation: 'None',
    bestFor: 'First-line check for kidney size, cysts (PKD), hydronephrosis, and larger stones',
    notes: 'Safe in pregnancy & repeat follow-ups; may miss tiny ureteric stones.',
  },
  {
    id: 'ncct_kub',
    modality: 'NCCT KUB (Non-Contrast CT)',
    radiation: 'Low-dose X-ray',
    bestFor: 'Gold standard to pinpoint even tiny dense kidney & ureter stones with exact size/density',
    notes: 'No contrast dye needed—safe even when creatinine is elevated.',
  },
  {
    id: 'contrast_ct',
    modality: 'Contrast CT (CT Urography)',
    radiation: 'Moderate X-ray + Dye',
    bestFor: 'Detailed tumor staging, vascular anatomy before surgery, and urothelial lining checks',
    notes: 'Doctors review eGFR & hydration first before giving iodinated contrast dye.',
  },
  {
    id: 'dmsa_dtpa',
    modality: 'DMSA / DTPA Nuclear Scan',
    radiation: 'Very low tracer',
    bestFor: 'Measures split function (% left vs right), cortical scarring (DMSA), or UPJ drainage (DTPA)',
    notes: 'Ideal for UPJ obstruction evaluation and deciding whether to preserve or remove a kidney.',
  },
];

export const ANTIBIOTIC_CLASSES: AntibioticClassEntry[] = [
  {
    id: 'cephalosporins',
    className: 'Cephalosporins',
    typicalUse: 'Kidney infections (pyelonephritis) & peri-operative stone surgery prophylaxis',
    examples: 'e.g., Cefixime, Cefuroxime, Ceftriaxone (IV)',
    keyNote: 'Broadly trusted for upper urinary tract coverage; matched to culture results as soon as available.',
    renalDoseNote: 'Doses adjusted when eGFR declines significantly.',
  },
  {
    id: 'fluoroquinolones',
    className: 'Fluoroquinolones',
    typicalUse: 'Selected culture-proven pyelonephritis & complicated UTIs',
    examples: 'e.g., Ciprofloxacin, Levofloxacin',
    keyNote: 'Reaches strong tissue levels in kidney & prostate; reserved when safer targeted options aren’t suitable.',
    renalDoseNote: 'Requires careful renal dose adjustment & tendon/interaction review.',
  },
  {
    id: 'nitrofurantoin',
    className: 'Nitrofurantoin',
    typicalUse: 'Simple lower bladder infections (cystitis) ONLY',
    examples: 'e.g., Nitrofurantoin',
    keyNote: 'Lower UTI ONLY — NOT for kidney infections (pyelonephritis), because it concentrates in urine rather than kidney tissue.',
    lowerUtiOnly: true,
    renalDoseNote: 'Avoided in advanced low eGFR — doctor checks kidney function first.',
  },
  {
    id: 'beta_lactam_combos',
    className: 'Beta-Lactam / Inhibitor Combos',
    typicalUse: 'Resistant urinary bacteria, hospital-treated infections & post-op care',
    examples: 'e.g., Amoxicillin–Clavulanate, Piperacillin–Tazobactam (IV)',
    keyNote: 'Inhibitor shields the antibiotic from beta-lactamase enzymes made by resistant bacteria.',
    renalDoseNote: 'Strictly guided by urine culture sensitivity and adjusted to current eGFR.',
  },
];

export const NEPHROTOXIC_WARNINGS: NephrotoxicItem[] = [
  {
    id: 'nsaids',
    name: 'NSAID Painkillers',
    examples: 'Ibuprofen, Diclofenac, Naproxen, Ketorolac',
    riskSummary:
      'Can pinch blood flow entering the glomerulus, sharply raising creatinine or worsening CKD—especially when dehydrated.',
    saferQuestion: 'Ask your doctor which kidney-safe pain relief fits your eGFR.',
  },
  {
    id: 'aminoglycosides',
    name: 'Aminoglycoside Antibiotics',
    examples: 'Gentamicin, Amikacin',
    riskSummary:
      'Powerful hospital antibiotics that can accumulate inside kidney tubules if used without close trough/eGFR monitoring.',
    saferQuestion: 'Used only when strictly required, with tailored dosing.',
  },
  {
    id: 'contrast_dye',
    name: 'Unnecessary Contrast Dye',
    examples: 'Iodinated CT contrast given without clear clinical need',
    riskSummary:
      'Repeated or unbuffered contrast loads can stress fragile kidneys in advanced CKD (though vital scans are never withheld blindly).',
    saferQuestion: 'Ask whether USG, NCCT, or MRI answers the same question safely.',
  },
  {
    id: 'herbal_supplements',
    name: 'Unregulated Herbal / Heavy-Metal Supplements',
    examples: 'Unlabeled cleanses, high-dose powders, or unverified traditional blends',
    riskSummary:
      'Hidden heavy metals, aristolochic acid, or steroids can silently injure kidney filters within weeks.',
    saferQuestion: 'Bring every supplement bottle to your nephrologist before taking it.',
  },
];

export const KIDNEY_MEDS_AND_DIAGNOSTICS_DATA = {
  disclaimer: MEDICATION_SAFETY_DISCLAIMER,
  expandedDiagnostics: EXPANDED_DIAGNOSTIC_TESTS,
  imagingComparison: IMAGING_COMPARISON,
  antibioticClasses: ANTIBIOTIC_CLASSES,
  cultureNote:
    'Culture-guided selection ensures the exact germ causing infection is matched to the safest effective antibiotic, with renal dose adjustment based on your latest eGFR.',
  nephrotoxicWarnings: NEPHROTOXIC_WARNINGS,
};
