import {
  AnatomyLabel,
  ComparisonRow,
  ExplorerModule,
  FaqItem,
  LayerKey,
  LayerState,
  ViewPresetId,
} from "./types";

export type {
  AnatomyLabel,
  ComparisonRow,
  ExplorerModule,
  FaqItem,
  LayerKey,
  LayerState,
  LayerVisibility,
  ModuleId,
  StoryStep,
  ViewPresetId,
} from "./types";

export const LAYER_LABELS: Record<LayerKey, { name: string; note: string }> = {
  outerShell: { name: 'Outer Shell', note: 'Protective capsule' },
  filteringTissue: { name: 'Filtering Tissue', note: 'Cortex & pyramids' },
  urineFunnel: { name: 'Urine Funnel', note: 'Pelvis & ureter' },
  bloodVessels: { name: 'Blood Vessels', note: 'Artery & vein' },
};

export const VIEW_PRESETS: Record<
  ViewPresetId,
  { label: string; shortNote: string; layers: LayerState }
> = {
  full: {
    label: 'Full View',
    shortNote: 'Complete kidney shell',
    layers: {
      outerShell: 'show',
      filteringTissue: 'show',
      urineFunnel: 'show',
      bloodVessels: 'show',
    },
  },
  inside: {
    label: 'See Inside',
    shortNote: 'Open cross-section',
    layers: {
      outerShell: 'ghost',
      filteringTissue: 'show',
      urineFunnel: 'show',
      bloodVessels: 'show',
    },
  },
  blood: {
    label: 'Blood Flow Only',
    shortNote: 'Artery & vein paths',
    layers: {
      outerShell: 'hide',
      filteringTissue: 'ghost',
      urineFunnel: 'ghost',
      bloodVessels: 'show',
    },
  },
};

export const EXPLORER_MODULES: ExplorerModule[] = [
  {
    id: 'healthy',
    title: 'Healthy Kidney',
    shortLabel: 'Healthy',
    subtitle: 'How your filter works',
    startingFee: 'From ₹800',
    feeNote: 'OPD consult',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'Outer protective shell',
        explanation:
          'Your kidney is about the size of a closed fist and sits safely under a smooth protective layer. Inside, roughly one million tiny filters quietly clean your blood all day and night.',
        recommendedPreset: 'full',
        cameraOffset: [0.32, 0.08, 7.6],
        cameraTarget: [0.15, -0.22, 0],
      },
      {
        step: 2,
        title: 'Inside the filter',
        explanation:
          'Opening the front shell reveals deep red cone-shaped sections called pyramids that pull out extra water and waste. The softer outer rim holds healthy blood flow that keeps these filters steady.',
        recommendedPreset: 'inside',
        cameraOffset: [0.28, 0.08, 7.2],
        cameraTarget: [0.15, -0.2, 0],
      },
      {
        step: 3,
        title: 'Collecting funnel',
        explanation:
          'Freshly made urine drips from each pyramid tip into warm funnel branches called the renal pelvis. From there, a narrow muscular tube called the ureter carries it gently down to your bladder.',
        recommendedPreset: 'inside',
        cameraOffset: [0.65, -0.25, 6.8],
        cameraTarget: [0.28, -0.42, 0],
      },
      {
        step: 4,
        title: 'Clean blood return',
        explanation:
          'Unfiltered blood enters steadily through the red renal artery and branches across every part of the kidney. Once cleaned, balanced blood returns to your body through the blue renal vein.',
        recommendedPreset: 'blood',
        cameraOffset: [0.55, 0.15, 7.1],
        cameraTarget: [0.2, -0.18, 0],
      },
    ],
  },
  {
    id: 'ckd',
    title: 'Chronic Kidney Disease',
    shortLabel: 'CKD',
    subtitle: 'Slowing gradual scarring',
    startingFee: 'From ₹1,200',
    feeNote: 'Screening & plan',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Healthy filtering baseline',
        explanation:
          'In a healthy kidney, the outer tissue looks rich, full, and smooth with brisk blood flow through every vessel. Routine blood pressure and urine checks help keep it strong for decades.',
        recommendedPreset: 'inside',
        cameraOffset: [0.3, 0.08, 7.2],
        cameraTarget: [0.15, -0.2, 0],
      },
      {
        step: 2,
        title: 'Mild early strain',
        explanation:
          'Long-term high blood pressure or blood sugar gently strains the kidney, causing mild thinning along the outer edge. Most people feel completely fine, so simple lab tests catch it early.',
        recommendedPreset: 'inside',
        cameraOffset: [0.3, 0.08, 7.1],
        cameraTarget: [0.15, -0.2, 0],
      },
      {
        step: 3,
        title: 'Scarred tissue & slower flow',
        explanation:
          'Over time, scarred areas turn paler and slightly smaller, dimming how fast blood moves through tiny filters. Protective medicines, low-salt meals, and regular follow-up preserve remaining function.',
        recommendedPreset: 'inside',
        cameraOffset: [0.3, 0.06, 7.0],
        cameraTarget: [0.15, -0.2, 0],
      },
      {
        step: 4,
        title: 'Dialysis & transplant care',
        explanation:
          'When natural filtering drops very low, dialysis cycles gently clean blood outside the body to restore balance. Our team also guides home dialysis options and kidney transplant planning with family support.',
        recommendedPreset: 'inside',
        cameraOffset: [0.78, 0.1, 7.9],
        cameraTarget: [0.55, -0.18, 0],
      },
    ],
  },
  {
    id: 'stones',
    title: 'Kidney Stones',
    shortLabel: 'Stones',
    subtitle: 'Pelvis crystals & blockage',
    startingFee: 'From ₹1,500',
    feeNote: 'Scan & consult',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Crystal cluster forms',
        explanation:
          'When urine is concentrated, minerals like calcium stick together into a jagged crystal cluster inside the renal pelvis. At this early stage, drinking plenty of water helps flush tiny specks out naturally.',
        recommendedPreset: 'inside',
        cameraOffset: [0.28, -0.05, 6.8],
        cameraTarget: [0.12, -0.25, 0],
      },
      {
        step: 2,
        title: 'Growing jagged stone',
        explanation:
          'Extra mineral layers slowly build into a rough, multi-faceted stone resting inside the collecting funnel. You may notice a dull ache in your lower back or flank whenever it shifts position.',
        recommendedPreset: 'inside',
        cameraOffset: [0.35, -0.08, 6.7],
        cameraTarget: [0.15, -0.25, 0],
      },
      {
        step: 3,
        title: 'Obstructing ureter stone',
        explanation:
          'When a larger stone slips into the narrow ureter tube, urine backs up and builds uncomfortable pressure. Sharp waves of side pain, nausea, or pink-tinted urine are clear signs to seek prompt care.',
        recommendedPreset: 'inside',
        cameraOffset: [0.75, -0.45, 6.9],
        cameraTarget: [0.35, -0.58, 0],
      },
      {
        step: 4,
        title: 'Gentle laser dusting',
        explanation:
          'A flexible camera fiber slides cleanly through natural urinary pathways with zero skin cuts or stitches. Soft laser pulses turn the stone into fine sand-like dust so urine flows freely again.',
        recommendedPreset: 'inside',
        cameraOffset: [0.7, -0.32, 6.6],
        cameraTarget: [0.32, -0.48, 0],
      },
    ],
  },
  {
    id: 'infection',
    title: 'Kidney Infection',
    shortLabel: 'Infection',
    subtitle: 'Pyelonephritis care',
    startingFee: 'From ₹1,000',
    feeNote: 'Urgent consult',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Ascending ureter pathway',
        explanation:
          'Most kidney infections begin when bacteria travel upward from the bladder along the narrow ureter tube. Mild burning or frequent urination often appears before the kidney itself becomes sore.',
        recommendedPreset: 'inside',
        cameraOffset: [0.75, -0.48, 6.9],
        cameraTarget: [0.36, -0.62, 0],
      },
      {
        step: 2,
        title: 'Pelvis lining irritation',
        explanation:
          'Once germs reach the renal pelvis, the warm inner lining turns red, tender, and mildly swollen. Patients may begin feeling chills, body fatigue, or a steady ache along one side.',
        recommendedPreset: 'inside',
        cameraOffset: [0.46, -0.15, 6.6],
        cameraTarget: [0.22, -0.25, 0],
      },
      {
        step: 3,
        title: 'Inflamed cortex patches',
        explanation:
          'Untreated infection spreads into wedge-shaped reddish patches inside the outer kidney tissue. Fever, nausea, and noticeable flank tenderness mean you should see a specialist right away.',
        recommendedPreset: 'inside',
        cameraOffset: [0.16, 0.08, 6.9],
        cameraTarget: [0.02, -0.14, 0],
      },
      {
        step: 4,
        title: 'Targeted antibiotic recovery',
        explanation:
          'Urine culture testing pinpoints the exact antibiotic needed to calm inflammation and protect healthy tissue. With rest and good hydration, fever and redness usually settle steadily over several days.',
        recommendedPreset: 'inside',
        cameraOffset: [0.32, 0.06, 7.2],
        cameraTarget: [0.15, -0.2, 0],
      },
    ],
  },
  {
    id: 'pkd',
    title: 'Polycystic Kidney (PKD)',
    shortLabel: 'PKD',
    subtitle: 'Fluid-filled cyst growth',
    startingFee: 'From ₹2,000',
    feeNote: 'Genetics & scan',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'Small fluid bubbles appear',
        explanation:
          'In polycystic kidney disease, tiny translucent sacs filled with clear fluid begin forming along the outer kidney wall. Early on, your kidney stays nearly normal in size and most people feel no discomfort.',
        recommendedPreset: 'full',
        cameraOffset: [0.28, 0.14, 7.6],
        cameraTarget: [0.08, -0.14, 0],
      },
      {
        step: 2,
        title: 'Growing outer cysts',
        explanation:
          'Over the years, these fluid-filled cysts slowly widen and cluster across the surface, giving the kidney a bumpy contour. Regular blood pressure checks and ultrasound scans track their size calmly.',
        recommendedPreset: 'full',
        cameraOffset: [0.18, 0.12, 7.9],
        cameraTarget: [0.05, -0.16, 0],
      },
      {
        step: 3,
        title: 'Enlarged kidney cross-section',
        explanation:
          'As cysts multiply deeper inside the tissue, the kidney gradually enlarges and crowds nearby filtering cones. Some people notice fullness in the abdomen, back soreness, or rising blood pressure.',
        recommendedPreset: 'inside',
        cameraOffset: [0.24, 0.1, 7.9],
        cameraTarget: [0.08, -0.16, 0],
      },
      {
        step: 4,
        title: 'Long-term cyst management',
        explanation:
          'Modern kidney-protective medicines, steady hydration, and gentle salt limits help slow down new cyst growth. Family screening and scheduled visits keep both kidneys supported for many healthy years.',
        recommendedPreset: 'inside',
        cameraOffset: [0.32, 0.08, 8.1],
        cameraTarget: [0.12, -0.18, 0],
      },
    ],
  },
  {
    id: 'glomerulo',
    title: 'Glomerulonephritis',
    shortLabel: 'Glomerulonephritis',
    subtitle: 'Inflamed filter boundary',
    startingFee: 'From ₹1,200',
    feeNote: 'Urine & immune check',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Delicate filter boundary',
        explanation:
          'Between the pale outer cortex and deep red pyramids sits the dense zone packed with microscopic blood filters. Normally, this ring lets water and waste pass while keeping protein and blood cells inside.',
        recommendedPreset: 'inside',
        cameraOffset: [0.14, 0.08, 6.8],
        cameraTarget: [-0.04, -0.12, 0],
      },
      {
        step: 2,
        title: 'Amber-glow immune swelling',
        explanation:
          'When the immune system irritates these tiny filters, the cortex-medulla boundary swells with gentle inflammation. Urine may turn slightly foamy from leaked protein or take on a faint tea-like tint.',
        recommendedPreset: 'inside',
        cameraOffset: [0.08, 0.06, 6.4],
        cameraTarget: [-0.08, -0.1, 0],
      },
      {
        step: 3,
        title: 'Swelling & pressure buildup',
        explanation:
          'Tight, inflamed filter walls hold back extra salt and water, which can cause mild ankle or eye puffiness. Blood pressure may climb noticeably even if you do not feel sharp back pain.',
        recommendedPreset: 'inside',
        cameraOffset: [0.16, 0.06, 6.8],
        cameraTarget: [-0.02, -0.12, 0],
      },
      {
        step: 4,
        title: 'Calming the inflammation',
        explanation:
          'Simple blood tests, urine checks, and occasionally a tiny guided biopsy help match the right calming treatment. Most patients respond steadily to blood pressure control and targeted immune care.',
        recommendedPreset: 'inside',
        cameraOffset: [0.28, 0.08, 7.1],
        cameraTarget: [0.1, -0.18, 0],
      },
    ],
  },
  {
    id: 'aki',
    title: 'Acute Kidney Injury',
    shortLabel: 'AKI',
    subtitle: 'Sudden reduced blood flow',
    startingFee: 'From ₹1,800',
    feeNote: 'Rapid lab review',
    defaultPreset: 'blood',
    steps: [
      {
        step: 1,
        title: 'Healthy blood flow pace',
        explanation:
          'Every minute, your heart pumps roughly a quarter of its blood output directly into your two kidneys. Strong crimson artery inflow keeps filtering pressure crisp and steady around the clock.',
        recommendedPreset: 'blood',
        cameraOffset: [0.58, 0.14, 7.0],
        cameraTarget: [0.22, -0.18, 0],
      },
      {
        step: 2,
        title: 'Sudden pressure drop',
        explanation:
          'Severe dehydration, major illness, or certain pain medicines can suddenly narrow incoming blood vessels. Oxygen-rich flow darkens and slows down quickly inside the kidney’s main branches.',
        recommendedPreset: 'blood',
        cameraOffset: [0.52, 0.12, 6.7],
        cameraTarget: [0.18, -0.16, 0],
      },
      {
        step: 3,
        title: 'Dimmed artery & vein pulse',
        explanation:
          'With sluggish flow through both the red artery and blue vein, daily waste clearance drops over hours or days. Urine output often shrinks sharply, calling for prompt hospital lab monitoring.',
        recommendedPreset: 'blood',
        cameraOffset: [0.46, 0.1, 6.8],
        cameraTarget: [0.15, -0.16, 0],
      },
      {
        step: 4,
        title: 'Restoring steady flow',
        explanation:
          'Unlike long-term scarring, acute kidney injury often improves quickly once fluids, blood pressure, and medicines are balanced. Early specialist care gives your filtering tissue the best chance to bounce back.',
        recommendedPreset: 'inside',
        cameraOffset: [0.32, 0.08, 7.2],
        cameraTarget: [0.15, -0.2, 0],
      },
    ],
  },
  {
    id: 'rcc',
    title: 'Renal Cell Carcinoma',
    shortLabel: 'Kidney Tumor',
    subtitle: 'Upper-pole mass care',
    startingFee: 'From ₹3,500',
    feeNote: 'Specialist review',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'Normal upper kidney pole',
        explanation:
          'The rounded top pole of a healthy kidney looks smooth and sits quietly beneath the golden adrenal cap. Most small kidney growths are discovered early during routine belly scans for another reason.',
        recommendedPreset: 'full',
        cameraOffset: [0.16, 0.35, 7.6],
        cameraTarget: [0.02, 0.05, 0],
      },
      {
        step: 2,
        title: 'Upper-pole lobulated mass',
        explanation:
          'Renal cell carcinoma forms a distinct bumpy mass rising gently off the upper edge of the kidney. Early masses rarely cause pain, though blood in urine or a flank ache should always be checked.',
        recommendedPreset: 'full',
        cameraOffset: [0.08, 0.42, 7.5],
        cameraTarget: [-0.04, 0.08, 0],
      },
      {
        step: 3,
        title: 'Extra feeding blood vessels',
        explanation:
          'Growing masses recruit their own tiny network of irregular crimson surface vessels to draw nourishment. Detailed CT or MRI scans map these exact vessels cleanly before planning safe treatment.',
        recommendedPreset: 'inside',
        cameraOffset: [0.14, 0.4, 7.5],
        cameraTarget: [-0.04, 0.08, 0],
      },
      {
        step: 4,
        title: 'Kidney-sparing removal',
        explanation:
          'When found early, modern robotic or laparoscopic surgery often removes just the mass while saving the rest of the kidney. Most patients recover smoothly and protect strong long-term filtering function.',
        recommendedPreset: 'inside',
        cameraOffset: [0.24, 0.28, 7.6],
        cameraTarget: [0.04, 0.0, 0],
      },
    ],
  },
  {
    id: 'upj',
    title: 'UPJ Obstruction',
    shortLabel: 'UPJ Blockage',
    subtitle: 'Swollen pelvis drainage',
    startingFee: 'From ₹2,200',
    feeNote: 'Drainage scan',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Pinched pelvis-to-ureter neck',
        explanation:
          'The ureteropelvic junction is the funnel doorway where the renal pelvis narrows into the ureter tube. In UPJ obstruction, a tight kink, fold, or crossing vessel pinches this doorway narrow.',
        recommendedPreset: 'inside',
        cameraOffset: [0.68, -0.34, 6.5],
        cameraTarget: [0.28, -0.38, 0],
      },
      {
        step: 2,
        title: 'Swollen central funnel',
        explanation:
          'Because urine drains too slowly through the tight neck, the warm pelvis pocket swells outward like a soft balloon. Doctors call this gentle fluid stretching hydronephrosis on an ultrasound scan.',
        recommendedPreset: 'inside',
        cameraOffset: [0.46, -0.1, 6.4],
        cameraTarget: [0.16, -0.18, 0],
      },
      {
        step: 3,
        title: 'Dilated calyces & pressure',
        explanation:
          'Over time, trapped urine widens every minor calyx branch pressing gently against the inner kidney pyramids. Dull side discomfort after drinking lots of fluids is a classic clue for patients.',
        recommendedPreset: 'inside',
        cameraOffset: [0.24, -0.02, 6.8],
        cameraTarget: [0.08, -0.14, 0],
      },
      {
        step: 4,
        title: 'Gentle opening repair',
        explanation:
          'A short keyhole procedure called pyeloplasty removes the tight ring and reconnects a wide smooth doorway. Once opened, swelling settles and urine flows easily down to the bladder again.',
        recommendedPreset: 'inside',
        cameraOffset: [0.58, -0.22, 6.9],
        cameraTarget: [0.24, -0.28, 0],
      },
    ],
  },
];

export const ANATOMY_LABELS: AnatomyLabel[] = [
  {
    id: 'capsule',
    name: 'Outer Capsule',
    shortNote: 'Smooth protective skin',
    detail:
      'A tough, glossy outer membrane that wraps around the kidney to shield delicate filtering tissue from bumps and pressure.',
    position: [-0.74, 0.84, 0.44],
    side: 'left',
    modules: ['healthy', 'ckd', 'pkd'],
  },
  {
    id: 'adrenal',
    name: 'Adrenal Gland',
    shortNote: 'Helpful hormone cap',
    detail:
      'A small golden gland resting gently on top of the kidney that helps regulate stress response and steady blood pressure.',
    position: [-0.08, 1.66, 0.05],
    side: 'left',
    modules: ['healthy'],
    maxStep: 2,
  },
  {
    id: 'cortex',
    name: 'Kidney Cortex',
    shortNote: 'Outer filtering ring',
    detail:
      'The rich reddish outer zone packed with microscopic filtering units that sift waste out of your bloodstream around the clock.',
    position: [-0.96, 0.2, 0.06],
    side: 'left',
    modules: ['healthy', 'ckd', 'stones', 'infection', 'glomerulo'],
    minStep: 2,
  },
  {
    id: 'pyramid',
    name: 'Medulla Pyramid',
    shortNote: 'Balances water levels',
    detail:
      'Cone-shaped inner lobes that carefully fine-tune how much water and salt stay in your body before guiding urine inward.',
    position: [-0.56, -0.24, 0.12],
    side: 'left',
    modules: ['healthy', 'ckd', 'upj'],
    minStep: 2,
  },
  {
    id: 'artery',
    name: 'Renal Artery',
    shortNote: 'Carries blood in',
    detail:
      'Brings fresh, oxygen-rich blood directly from your heart into the kidney so waste and extra fluid can be cleaned away.',
    position: [1.06, -0.09, 0.08],
    side: 'right',
    modules: ['healthy', 'ckd', 'aki'],
  },
  {
    id: 'vein',
    name: 'Renal Vein',
    shortNote: 'Returns clean blood',
    detail:
      'Carries newly filtered, balanced blood smoothly back out of the kidney to circulate through the rest of your body.',
    position: [1.04, 0.2, 0.18],
    side: 'right',
    modules: ['healthy', 'ckd', 'aki'],
  },
  {
    id: 'pelvis',
    name: 'Renal Pelvis',
    shortNote: 'Warm urine funnel',
    detail:
      'The funnel-shaped pocket near the center of the kidney where droplets gather before moving down into the ureter.',
    position: [0.22, -0.32, 0.1],
    side: 'right',
    modules: ['healthy', 'stones', 'infection'],
    minStep: 2,
  },
  {
    id: 'ureter',
    name: 'Ureter Tube',
    shortNote: 'Drains to bladder',
    detail:
      'A gentle muscular channel that uses tiny wave-like squeezes to move urine steadily downward to the bladder.',
    position: [0.58, -1.32, 0.06],
    side: 'right',
    modules: ['healthy', 'stones', 'infection', 'upj'],
  },
  {
    id: 'stone',
    name: 'Kidney Stone',
    shortNote: 'Hard mineral buildup',
    detail:
      'A rough crystal mass formed from urine minerals. Small stones may pass with fluids; stuck stones clear gently with laser dusting.',
    position: [0.22, -0.26, 0.18],
    side: 'right',
    modules: ['stones'],
    minStep: 1,
    maxStep: 3,
  },
  {
    id: 'scope',
    name: 'Flexible Scope',
    shortNote: 'No-cut camera fiber',
    detail:
      'A thin bendable optical tube passed gently through the natural urinary path so the doctor sees inside with zero incisions.',
    position: [0.54, -0.96, 0.16],
    side: 'right',
    modules: ['stones'],
    minStep: 4,
  },
  {
    id: 'dialysis',
    name: 'Dialysis Loop',
    shortNote: 'Gentle blood support',
    detail:
      'An external filtering circuit that steps in calmly to clean extra fluid and waste when the kidney needs long-term support.',
    position: [1.96, 0.16, 0.08],
    side: 'right',
    modules: ['ckd'],
    minStep: 4,
  },
  {
    id: 'infection_patch',
    name: 'Inflamed Patch',
    shortNote: 'Red irritated tissue',
    detail:
      'Wedge-shaped area of swollen kidney tissue responding to bacteria travelling upward from the urinary tract.',
    position: [-0.72, 0.56, 0.14],
    side: 'left',
    modules: ['infection'],
    minStep: 2,
  },
  {
    id: 'pkd_cysts',
    name: 'Fluid-Filled Cysts',
    shortNote: 'Clear expanding sacs',
    detail:
      'Rounded translucent pouches containing fluid that gradually enlarge the kidney over years and benefit from steady blood pressure care.',
    position: [-0.88, 0.32, 0.42],
    side: 'left',
    modules: ['pkd'],
  },
  {
    id: 'filter_ring',
    name: 'Filter Boundary',
    shortNote: 'Swollen amber zone',
    detail:
      'The delicate rim between cortex and pyramids where microscopic blood filters sit and swell during immune irritation.',
    position: [-0.42, 0.18, 0.14],
    side: 'left',
    modules: ['glomerulo'],
  },
  {
    id: 'aki_flow',
    name: 'Reduced Flow',
    shortNote: 'Darkened slow pulse',
    detail:
      'Slower, darker blood delivery through renal vessels cuts daily waste removal until hydration and pressure are restored.',
    position: [0.52, 0.02, 0.14],
    side: 'right',
    modules: ['aki'],
    minStep: 2,
  },
  {
    id: 'tumor_mass',
    name: 'Kidney Tumor',
    shortNote: 'Upper-pole growth',
    detail:
      'A distinct lobulated vascular mass on the upper pole of the kidney. Early detection allows kidney-sparing keyhole removal.',
    position: [-0.42, 1.18, 0.28],
    side: 'left',
    modules: ['rcc'],
    minStep: 2,
  },
  {
    id: 'upj_pinch',
    name: 'Pinched Junction',
    shortNote: 'Tight ureter doorway',
    detail:
      'Narrowing where the renal pelvis meets the ureter slows urine exit and causes upstream fluid backup.',
    position: [0.36, -0.34, 0.16],
    side: 'right',
    modules: ['upj'],
  },
  {
    id: 'upj_swollen',
    name: 'Swollen Pelvis',
    shortNote: 'Fluid backup pocket',
    detail:
      'Gradual ballooning of the collecting funnel and calyces (hydronephrosis) as urine waits behind the narrow junction.',
    position: [0.06, 0.02, 0.16],
    side: 'right',
    modules: ['upj'],
    minStep: 2,
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    moduleId: 'healthy',
    stage: 'Healthy Kidney Check',
    symptoms: 'Usually no symptoms; ideal for prevention & family history',
    treatment: 'Lab panel, blood pressure review, hydration plan',
    startingFee: 'From ₹800',
  },
  {
    moduleId: 'ckd',
    stage: 'Chronic Kidney Disease (CKD)',
    symptoms: 'Often silent early; later fatigue, ankle swelling, foamy urine',
    treatment: 'Protective medicines, nutrition guidance, dialysis prep',
    startingFee: 'From ₹1,200',
  },
  {
    moduleId: 'stones',
    stage: 'Kidney Stones (Nephrolithiasis)',
    symptoms: 'Side or back ache, sharp waves of pain, pink urine, nausea',
    treatment: 'Ultrasound/CT check, fluids, gentle laser dusting (RIRS)',
    startingFee: 'From ₹1,500',
  },
  {
    moduleId: 'infection',
    stage: 'Kidney Infection (Pyelonephritis)',
    symptoms: 'Fever, chills, flank soreness, burning urination, nausea',
    treatment: 'Urine culture, targeted antibiotics, hydration monitoring',
    startingFee: 'From ₹1,000',
  },
  {
    moduleId: 'pkd',
    stage: 'Polycystic Kidney Disease (PKD)',
    symptoms: 'Fullness in side, high blood pressure, recurring dull ache',
    treatment: 'Ultrasound tracking, cyst-slowing therapy, BP control',
    startingFee: 'From ₹2,000',
  },
  {
    moduleId: 'glomerulo',
    stage: 'Glomerulonephritis',
    symptoms: 'Foamy urine, puffiness around eyes/ankles, tea-tinted urine',
    treatment: 'Urine protein test, immune-calming care, BP control',
    startingFee: 'From ₹1,200',
  },
  {
    moduleId: 'aki',
    stage: 'Acute Kidney Injury (AKI)',
    symptoms: 'Sharp drop in urine output, drowsiness, swelling, nausea',
    treatment: 'Urgent fluid balance, vessel support, lab monitoring',
    startingFee: 'From ₹1,800',
  },
  {
    moduleId: 'rcc',
    stage: 'Renal Cell Carcinoma (Tumor)',
    symptoms: 'Often silent early; blood in urine, flank lump, tiredness',
    treatment: 'Contrast CT/MRI staging, kidney-sparing surgery',
    startingFee: 'From ₹3,500',
  },
  {
    moduleId: 'upj',
    stage: 'UPJ Obstruction (Hydronephrosis)',
    symptoms: 'Dull side ache after fluids, urinary infections, stone risk',
    treatment: 'Drainage scan, gentle keyhole pyeloplasty repair',
    startingFee: 'From ₹2,200',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does laser kidney stone removal (RIRS) hurt or leave scars?',
    answer:
      'No skin incisions or stitches are used because the flexible scope travels through your natural urinary pathway while you are comfortably asleep. Most patients go home the same day with only mild temporary soreness.',
  },
  {
    question: 'How do I know if I should see a kidney doctor right away?',
    answer:
      'Seek prompt care for severe side or back pain, fever or chills with urinary discomfort, trouble passing urine, or visible blood in your urine. For milder symptoms or high blood pressure checks, a routine office visit is a great first step.',
  },
  {
    question: 'What are the upfront starting fees shown in INR (₹)?',
    answer:
      'Every fee listed is a transparent starting OPD consultation or screening estimate before cashless insurance or package coverage. We share a clear written estimate ahead of any scan, lab panel, or procedure.',
  },
  {
    question: 'Can early Chronic Kidney Disease (CKD) be slowed down?',
    answer:
      'Yes, catching CKD early makes a major difference. Steady blood pressure control, modern kidney-protective medicines, lower-sodium meal habits, and routine lab checkups help preserve your healthy filtering tissue.',
  },
  {
    question: 'How are cysts, tumors, and UPJ blockages told apart?',
    answer:
      'A gentle ultrasound gives a clear first look at fluid-filled cysts, swollen funnels, or solid masses. When more detail is needed, a contrast CT or MRI scan helps our specialist plan safe, kidney-sparing care.',
  },
  {
    question: 'What should I bring to my first kidney specialist visit?',
    answer:
      'Please bring a list of your current medications, recent blood creatinine or urine test reports, and any prior ultrasound or CT scans. Family members and written questions are always welcome.',
  },
];
