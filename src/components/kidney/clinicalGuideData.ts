import { ModuleId, ProcedureId } from './types';

export interface ClinicalGuideEntry {
  heading: string;
  guidelineTag: string;
  causes: string[];
  postCare: {
    summary: string;
    points: string[];
    redFlags?: string[];
  };
}

const CKD_GUIDELINE_POST_CARE = {
  summary:
    'Daily kidney-protection steps aligned with the KDIGO 2024 CKD clinical guideline.',
  points: [
    'Keep dietary sodium under 2 g/day (less than 5 g of salt per day) to ease kidney workload and swelling.',
    'Aim for a standardized systolic blood pressure target below 120 mmHg when tolerated and approved by your doctor.',
    'Choose balanced, moderate protein meals and avoid unnecessary NSAID painkillers (like ibuprofen or diclofenac).',
    'Confirm chronic changes by repeating eGFR and Urine ACR over 3 months or longer rather than reacting to one single reading.',
    'Review kidney-protective medicines (such as ACE/ARB blockers or SGLT2 inhibitors) and blood sugar targets with your nephrologist.',
  ],
  redFlags: [
    'Sudden severe swelling in legs, ankles, or around the eyes',
    'Shortness of breath, chest tightness, or persistent nausea',
    'Very little urine output over 12–24 hours or sudden confusion',
  ],
};

const STONE_SURGERY_POST_CARE = {
  summary:
    'Recovery guidance aligned with the AUA 2026 kidney stone management guidelines.',
  points: [
    'Drink steady fluids to keep urine pale yellow (typically targeting 2.5+ litres of urine per day unless fluid-restricted).',
    'If a temporary JJ stent is placed, mild bladder urgency, flank tug when passing urine, or light pink urine are expected and usually ease once removed.',
    'Take prescribed pain relief and alpha-blocker or antibiotic medicines exactly as directed; avoid unprescribed herbal cleanses.',
    'Complete follow-up imaging (Ultrasound KUB or low-dose CT) to confirm stone-free status and check for residual fragments or hydronephrosis.',
    'Ask about simple stone-prevention labs (24-hour urine or metabolic screen) and moderate salt/oxalate intake once healed.',
  ],
  redFlags: [
    'Fever (≥ 38°C / 100.4°F) or shaking chills',
    'Severe side or back pain that medicines do not calm',
    'Inability to pass urine, heavy bright-red bleeding with clots, or repeated vomiting',
  ],
};

const NEPHRECTOMY_POST_CARE = {
  summary:
    'Thoughtful surgical recovery and long-term single-kidney protection habits.',
  points: [
    'Take short, gentle walks daily to support circulation and bowel recovery, while avoiding heavy lifting for 4–6 weeks.',
    'Keep incision sites clean and dry, and follow your surgical team’s guidance on showering and suture checks.',
    'Protect remaining kidney function by staying hydrated, keeping salt low (<2 g/day sodium), avoiding unnecessary NSAIDs, and checking BP regularly.',
    'Attend scheduled follow-up scans, pathology review, and repeat eGFR / Urine ACR blood and urine checks.',
  ],
  redFlags: [
    'Fever, chills, or redness/warmth spreading around an incision',
    'Worsening belly/flank pain, heavy bleeding, or persistent nausea',
    'Sudden drop in urine output or shortness of breath',
  ],
};

export const DISEASE_CLINICAL_GUIDES: Record<ModuleId, ClinicalGuideEntry> = {
  healthy: {
    heading: 'Healthy Kidney Wellness',
    guidelineTag: 'KDIGO 2024 Kidney Protection',
    causes: [
      'Everyday kidney stress most often builds quietly from uncontrolled high blood pressure, high blood sugar, dehydration, or high salt diets.',
      'Frequent use of over-the-counter NSAID painkillers and smoking can slowly narrow tiny filtering capillaries over years.',
      'Family history of kidney disease, stones, or diabetes increases the value of yearly blood and urine screening.',
    ],
    postCare: CKD_GUIDELINE_POST_CARE,
  },
  ckd: {
    heading: 'Chronic Kidney Disease (CKD)',
    guidelineTag: 'KDIGO 2024 CKD Guidelines',
    causes: [
      'Long-standing diabetes and elevated blood pressure account for the majority of gradual kidney scarring worldwide.',
      'Repeated kidney infections, autoimmune inflammation (glomerulonephritis), blockages, or inherited cysts can reduce filtering capacity over time.',
      'Regular use of nephrotoxic painkillers or unmonitored herbal supplements can accelerate filter loss.',
    ],
    postCare: CKD_GUIDELINE_POST_CARE,
  },
  stones: {
    heading: 'Kidney Stones (Nephrolithiasis)',
    guidelineTag: 'AUA 2026 Stone Guidelines',
    causes: [
      'Concentrated urine from low fluid intake allows minerals like calcium, oxalate, and uric acid to clump into hard crystals.',
      'High salt (sodium), excess animal protein, sugary drinks, and oxalate-rich foods raise stone risk in sensitive kidneys.',
      'Warm climates, prior stones, gout, certain gut conditions, or family history make recurrence more likely.',
    ],
    postCare: STONE_SURGERY_POST_CARE,
  },
  infection: {
    heading: 'Kidney Infection (Pyelonephritis)',
    guidelineTag: 'Clinical Infection Care',
    causes: [
      'Bacteria usually travel upward from the bladder through the ureter tube into the renal pelvis and cortex tissue.',
      'Stagnant urine from kidney stones, an enlarged prostate, pregnancy, or narrow drainage pathways raises infection risk.',
      'Diabetes or weakened immunity can make urinary infections spread faster to the kidneys.',
    ],
    postCare: {
      summary: 'Complete antibiotic recovery and steps to prevent repeat kidney infections.',
      points: [
        'Finish the full antibiotic course prescribed by your doctor, even once fever and discomfort clear up early.',
        'Drink plenty of water daily to help flush bacteria steadily through the urinary tract.',
        'Repeat urine culture if symptoms linger, and evaluate underlying triggers like stones or reflux on ultrasound.',
      ],
      redFlags: [
        'Returning high fever, chills, or worsening flank tenderness',
        'Persistent vomiting preventing you from keeping antibiotics or fluids down',
        'Dizziness, rapid heartbeat, or sudden drop in urine output',
      ],
    },
  },
  pkd: {
    heading: 'Polycystic Kidney Disease (PKD)',
    guidelineTag: 'KDIGO 2024 CKD Guidelines',
    causes: [
      'PKD is usually inherited through a genetic change passed from a parent, causing fluid-filled sacs (cysts) to form inside both kidneys.',
      'Over decades, growing cysts slowly press against surrounding healthy filtering tissue and enlarge overall kidney size.',
      'High blood pressure often develops early and speeds up cyst growth if left untreated.',
    ],
    postCare: {
      ...CKD_GUIDELINE_POST_CARE,
      summary:
        'Blood pressure control, steady hydration, and monitoring aligned with KDIGO 2024 CKD principles.',
    },
  },
  glomerulo: {
    heading: 'Glomerulonephritis',
    guidelineTag: 'KDIGO 2024 Glomerular & CKD Care',
    causes: [
      'Occurs when the immune system accidentally inflames the kidney’s microscopic filtering loops (glomeruli).',
      'Can be triggered after certain throat or skin infections, autoimmune conditions (like lupus), or specific IgA antibody deposits.',
      'Inflamed filters leak tiny protein molecules (causing foamy urine) and sometimes red blood cells into the urine.',
    ],
    postCare: CKD_GUIDELINE_POST_CARE,
  },
  aki: {
    heading: 'Acute Kidney Injury (AKI)',
    guidelineTag: 'KDIGO 2024 AKI & Recovery Care',
    causes: [
      'A sudden drop in kidney blood flow from severe dehydration, bleeding, low blood pressure, or major infection.',
      'Temporary blockage stopping urine from leaving the kidneys (stones, clots, or urinary retention).',
      'Sudden medication reactions, high-dose NSAIDs, certain antibiotics, or contrast dye stress.',
    ],
    postCare: {
      summary: 'Close recovery checks help kidneys bounce back safely after a sudden setback.',
      points: [
        'Follow your doctor’s fluid guidance and temporarily pause offending medicines until labs recover.',
        'Repeat serum creatinine, eGFR, and Urine ACR over the next 3 months to confirm full recovery vs. lasting CKD risk.',
        'Limit dietary salt (<2 g/day sodium) and avoid NSAID painkillers going forward.',
      ],
      redFlags: [
        'Very low urine volume, ankle swelling, or shortness of breath',
        'Severe drowsiness, confusion, nausea, or chest discomfort',
      ],
    },
  },
  rcc: {
    heading: 'Renal Cell Carcinoma (Kidney Tumor)',
    guidelineTag: 'Uro-Oncology Care Principles',
    causes: [
      'Arises from abnormal cell growth in the tiny tubules of the kidney cortex; many small masses are discovered incidentally on routine scans.',
      'Smoking, long-standing high blood pressure, obesity, and workplace chemical exposures increase risk.',
      'A small percentage are linked to inherited family syndromes, which benefit from earlier imaging follow-up.',
    ],
    postCare: NEPHRECTOMY_POST_CARE,
  },
  upj: {
    heading: 'UPJ Obstruction (Hydronephrosis)',
    guidelineTag: 'Reconstructive Urology Care',
    causes: [
      'Most commonly caused by a natural narrowing at the funnel-to-ureter junction present since early development.',
      'A nearby small blood vessel crossing over the junction can gently compress the tube as it drains.',
      'Scar tissue from prior stones, inflammation, or earlier surgery can also tighten the outlet over time.',
    ],
    postCare: {
      summary: 'Ensuring smooth drainage and preserving long-term kidney thickness.',
      points: [
        'Attend follow-up ultrasound or nuclear renogram scans to verify swelling (hydronephrosis) has settled.',
        'Keep steady fluid intake and watch for flank discomfort after heavy drinking or high urine flow.',
        'Track periodic creatinine and blood pressure to confirm the kidney stays healthy.',
      ],
      redFlags: [
        'Fever or chills with side pain (risk of trapped infection)',
        'Severe cramping flank pain or inability to pass urine',
      ],
    },
  },
};

export const PROCEDURE_CLINICAL_GUIDES: Record<ProcedureId, ClinicalGuideEntry> = {
  rirs: {
    heading: 'RIRS (Flexible Laser Stone Dusting)',
    guidelineTag: 'AUA 2026 Stone Guidelines',
    causes: [
      'Ideal for small-to-medium kidney stones (often up to 2 cm) or stones located deep inside hard-to-reach calyces.',
      'Often chosen when external shock waves are unlikely to break a dense stone cleanly or when blood thinners prevent flank incisions.',
    ],
    postCare: STONE_SURGERY_POST_CARE,
  },
  ureteroscopy_stent: {
    heading: 'Ureteroscopy & JJ Stent Placement',
    guidelineTag: 'AUA 2026 Stone Guidelines',
    causes: [
      'Recommended when a stone gets stuck in the ureter tube causing colic pain, swelling, or slow drainage.',
      'A thin temporary JJ stent keeps urine flowing freely while minor swelling inside the ureter settles.',
    ],
    postCare: STONE_SURGERY_POST_CARE,
  },
  eswl: {
    heading: 'ESWL (Shock Wave Lithotripsy)',
    guidelineTag: 'AUA 2026 Stone Guidelines',
    causes: [
      'Non-invasive choice for soft-to-moderate kidney stones visible on X-ray or ultrasound with a clear path to flush out.',
      'Best suited for stones typically under 1–2 cm sitting in favorable upper or middle kidney pockets.',
    ],
    postCare: STONE_SURGERY_POST_CARE,
  },
  pcnl: {
    heading: 'PCNL (Keyhole Flank Stone Removal)',
    guidelineTag: 'AUA 2026 Stone Guidelines',
    causes: [
      'Preferred for large stones (>2 cm), complex staghorn stones, or dense lower-pole stones that resist dusting from below.',
      'Creates a narrow, direct back-to-kidney channel so larger fragments clear thoroughly in fewer sessions.',
    ],
    postCare: STONE_SURGERY_POST_CARE,
  },
  open_stone: {
    heading: 'Open Stone Surgery',
    guidelineTag: 'AUA 2026 Stone Guidelines',
    causes: [
      'Reserved today for rare, unusually large or anatomically complex stones where keyhole or laser methods cannot safely clear the burden.',
      'May be combined with surgical repair of a structural blockage at the same sitting.',
    ],
    postCare: {
      ...STONE_SURGERY_POST_CARE,
      summary: 'Combined stone-free follow-up and incision recovery aligned with AUA 2026 principles.',
    },
  },
  partial_nephrectomy: {
    heading: 'Partial Nephrectomy (Kidney-Sparing)',
    guidelineTag: 'Uro-Oncology & KDIGO 2024 Protection',
    causes: [
      'First-choice surgical approach for most small kidney tumors, removing the mass with a clean safety rim while saving healthy filtering tissue.',
      'Preserving extra nephrons helps lower long-term CKD and blood pressure risks.',
    ],
    postCare: NEPHRECTOMY_POST_CARE,
  },
  radical_nephrectomy: {
    heading: 'Radical Nephrectomy',
    guidelineTag: 'Uro-Oncology & KDIGO 2024 Protection',
    causes: [
      'Recommended when a larger tumor sits close to major central vessels or involves surrounding tissue layers where partial removal is not safe.',
      'Most patients live healthy, active lives with one well-protected remaining kidney.',
    ],
    postCare: NEPHRECTOMY_POST_CARE,
  },
  simple_nephrectomy: {
    heading: 'Simple Nephrectomy',
    guidelineTag: 'Benign Kidney Surgery Care',
    causes: [
      'Used for non-cancerous, non-functioning kidneys causing repeated infections, severe pain, stubborn stones, or uncontrolled blood pressure.',
      'Removes only the kidney itself while leaving surrounding healthy tissue intact.',
    ],
    postCare: NEPHRECTOMY_POST_CARE,
  },
  nephroureterectomy: {
    heading: 'Nephroureterectomy',
    guidelineTag: 'Upper-Tract Urothelial Care',
    causes: [
      'Performed when tissue growths arise inside the lining of the renal pelvis or ureter tube (rather than the outer kidney cortex).',
      'Removes the kidney, full ureter, and a small bladder cuff together to prevent recurrence along the drainage tract.',
    ],
    postCare: {
      ...NEPHRECTOMY_POST_CARE,
      points: [
        ...NEPHRECTOMY_POST_CARE.points,
        'Keep regular bladder-scope (cystoscopy) and urine checkups as scheduled by your uro-oncologist.',
      ],
    },
  },
  donor_nephrectomy: {
    heading: 'Living Donor Nephrectomy',
    guidelineTag: 'Transplant Donor Safety Care',
    causes: [
      'A healthy volunteer donates one kidney to help a family member or recipient with Stage 5 kidney failure live dialysis-free.',
      'Extensive screening ensures the donor keeps strong long-term kidney function on one healthy kidney.',
    ],
    postCare: {
      ...NEPHRECTOMY_POST_CARE,
      summary: 'Lifetime donor wellness focusing on hydration, normal blood pressure, and yearly kidney checks.',
    },
  },
  ablation: {
    heading: 'Cryoablation / Radiofrequency Ablation',
    guidelineTag: 'Minimally Invasive Tumor Care',
    causes: [
      'Gentle needle-guided alternative for small cortical masses in patients who prefer avoiding major surgery or need maximum tissue preservation.',
      'Cryoablation freezes the target with icy-blue precision, while RFA seals it with controlled warm-amber heat.',
    ],
    postCare: {
      ...NEPHRECTOMY_POST_CARE,
      points: [
        'Mild soreness at the needle entry site typically settles in a few days; avoid heavy lifting briefly.',
        'Attend repeat CT or MRI imaging scans over the next 6–12 months to verify complete treatment of the treated spot.',
        'Maintain low-salt habits (<2 g/day sodium), steady BP, and avoid unnecessary NSAIDs to protect remaining nephrons.',
      ],
    },
  },
  cyst_ablation: {
    heading: 'Cyst Ablation / Unroofing',
    guidelineTag: 'Benign Renal Cyst Care',
    causes: [
      'Considered when a large benign kidney cyst presses on surrounding tissue causing persistent flank ache, fullness, or blocked drainage.',
      'Simple small symptom-free cysts usually need only reassurance and occasional ultrasound checks.',
    ],
    postCare: {
      summary: 'Fast comfort recovery and ultrasound check-in to confirm the cyst stays deflated.',
      points: [
        'Resume light walking right away and keep the small entry bandage clean and dry for several days.',
        'Stay steadily hydrated and avoid strenuous bending for 1–2 weeks.',
        'Attend your follow-up ultrasound to ensure the drained pocket does not refill.',
      ],
      redFlags: [
        'Fever, chills, or increasing pain at the side entry point',
        'Heavy blood in urine or sudden trouble passing urine',
      ],
    },
  },
  pyeloplasty: {
    heading: 'Pyeloplasty (UPJ Reconstruction)',
    guidelineTag: 'Reconstructive Urology Care',
    causes: [
      'Performed to widen a tight narrowing where the renal pelvis connects to the ureter so urine stops backing up into the kidney.',
      'Relieves aching flank pain, prevents repeated infections, and protects long-term kidney thickness.',
    ],
    postCare: {
      ...STONE_SURGERY_POST_CARE,
      summary: 'Temporary stent comfort and follow-up imaging to verify wide, free drainage.',
    },
  },
};

export const GUIDELINE_CITATION_FOOTER =
  'Guideline-Aligned Educational Info (KDIGO 2024 / AUA 2026) — Not a Diagnosis';
