export type MacroLayerId = 'arterial' | 'venous' | 'nerves' | 'lymphatics' | 'fascia';

export interface MacroHotspot {
  id: string;
  layerId: MacroLayerId;
  name: string;
  shortNote: string;
  detail: string;
  clinicalRelevance: string;
  position: [number, number, number];
  side: 'left' | 'right';
}

export interface MacroAnatomyLayer {
  id: MacroLayerId;
  title: string;
  shortTitle: string;
  colorHex: string;
  pathway: string;
  summary: string;
  keyFacts: string[];
  surgicalRelevance?: string;
}

export interface MacroSubLayerVisibility {
  arterial: boolean;
  venous: boolean;
  nerves: boolean;
  lymphatics: boolean;
  fascia: boolean;
  referredPainMap: boolean;
}

export const DEFAULT_MACRO_SUBLAYERS: MacroSubLayerVisibility = {
  arterial: true,
  venous: true,
  nerves: true,
  lymphatics: true,
  fascia: true,
  referredPainMap: true,
};

/**
 * Structured macro-anatomical reference covering blood supply, innervation,
 * lymphatics, and protective fascia around the kidney for 3D overlays,
 * patient education, AI agents, and JSON-LD generation.
 */
export const MACRO_ANATOMY_LAYERS: Record<MacroLayerId, MacroAnatomyLayer> = {
  arterial: {
    id: 'arterial',
    title: 'Arterial Tree',
    shortTitle: 'Arteries',
    colorHex: '#d12c3e',
    pathway:
      'Abdominal Aorta → Renal Artery (right longer, behind IVC; left shorter) → Segmental → Interlobar → Arcuate → Interlobular arteries',
    summary:
      'Carries roughly 20–25% of your heart’s blood output directly into both kidneys for continuous cleaning every single minute.',
    keyFacts: [
      'The right renal artery is longer because the abdominal aorta sits slightly left of midline, so it travels behind the Inferior Vena Cava (IVC).',
      'The left renal artery takes a shorter, direct path straight from the aorta into the left kidney hilum.',
      'Inside the kidney, vessels branch smoothly into segmental, interlobar, arcuate (arching over pyramids), and interlobular arteries feeding millions of nephrons.',
    ],
    surgicalRelevance:
      'Mapping every segmental branch helps surgeons temporarily clamp only the feeding branch during Partial Nephrectomy, protecting healthy tissue.',
  },
  venous: {
    id: 'venous',
    title: 'Venous Drainage',
    shortTitle: 'Veins & IVC',
    colorHex: '#1565c0',
    pathway: 'Interlobular → Arcuate → Interlobar → Renal Veins → Inferior Vena Cava (IVC)',
    summary:
      'Returns freshly filtered, clean blood gently back into the body’s largest lower vein (IVC) heading toward the heart.',
    keyFacts: [
      'The left renal vein is notably longer than the right and visibly crosses right in front of the abdominal aorta on its way to the IVC.',
      'Because of this crossing, the left renal vein also collects gonadal and left adrenal drainage before emptying into the IVC.',
      'Clear venous outflow prevents congestion and keeps delicate filtration pressures balanced.',
    ],
    surgicalRelevance:
      'The longer left renal vein is often preferred for living-donor kidney transplant because it gives transplant surgeons extra vessel length for safe reconnection.',
  },
  nerves: {
    id: 'nerves',
    title: 'Nerve Supply (Renal Plexus)',
    shortTitle: 'Nerves & Pain Map',
    colorHex: '#d97706',
    pathway:
      'Sympathetic T10–L1 splanchnic fibers + Parasympathetic vagal fibers hugging the renal artery',
    summary:
      'Delicate gold-amber filaments wrap around the renal artery to regulate vessel tone and send stretch or spasm pain signals.',
    keyFacts: [
      'Sympathetic fibers (T10–L1 splanchnic nerves) tighten or relax renal blood vessels and signal the JG apparatus during low blood pressure.',
      'Parasympathetic vagal fibers weave into the same plexus to support balanced autonomic signaling.',
      'Referred Pain Map: Because T10–L1 nerves share spinal pathways with the flank and groin, sudden kidney stone stretching radiates sharply from the side/back down toward the lower belly or groin.',
    ],
  },
  lymphatics: {
    id: 'lymphatics',
    title: 'Lymphatic Drainage',
    shortTitle: 'Lymph Nodes',
    colorHex: '#10b981',
    pathway: 'Renal cortex & hilum lymphatics → Lateral aortic (para-aortic) lymph nodes',
    summary:
      'A gentle immune drainage network around the hilum and great vessels that clears excess tissue fluid and helps monitor inflammation or tumors.',
    keyFacts: [
      'Most kidney lymph vessels converge at the hilum and drain directly into lateral aortic (para-aortic) lymph nodes flanking the aorta and IVC.',
      'During infections or kidney tumors, doctors inspect these nearby nodes on CT or MRI scans.',
    ],
    surgicalRelevance:
      'Checked carefully during staging scans and selected kidney cancer operations to confirm disease has not spread beyond the kidney.',
  },
  fascia: {
    id: 'fascia',
    title: 'Protective Fascia & Fat',
    shortTitle: "Gerota's Fascia",
    colorHex: '#eab308',
    pathway:
      'Renal Capsule (inner skin) → Perirenal Fat → Gerota’s Fascia (renal fascia) → Pararenal Fat',
    summary:
      'Four cushioned layers wrap and anchor the kidney safely against the back muscles, acting like natural shock absorbers and containment envelopes.',
    keyFacts: [
      'Renal Capsule: Smooth, tough fibrous skin touching kidney tissue directly.',
      'Perirenal Fat: Soft golden fat cushion immediately surrounding the capsule.',
      'Gerota’s Fascia (Renal Fascia): Thin fibrous envelope enclosing the kidney, adrenal gland, and perirenal fat.',
      'Pararenal Fat: Outer supportive padding sitting outside Gerota’s fascia.',
    ],
    surgicalRelevance:
      'Radical Nephrectomy removes the kidney together with its perirenal fat inside the intact Gerota’s fascia envelope for clean oncologic margins.',
  },
};

export const MACRO_ANATOMY_LIST: MacroAnatomyLayer[] = [
  MACRO_ANATOMY_LAYERS.arterial,
  MACRO_ANATOMY_LAYERS.venous,
  MACRO_ANATOMY_LAYERS.nerves,
  MACRO_ANATOMY_LAYERS.lymphatics,
  MACRO_ANATOMY_LAYERS.fascia,
];

export const MACRO_HOTSPOTS: MacroHotspot[] = [
  {
    id: 'macro_aorta',
    layerId: 'arterial',
    name: 'Abdominal Aorta',
    shortNote: 'Main arterial trunk',
    detail:
      'The body’s largest lower artery supplies high-pressure, oxygen-rich blood directly to both renal arteries. Notice the longer right artery passes behind the IVC while the left artery takes a shorter path.',
    clinicalRelevance: 'Blood pressure & donor vessel mapping',
    position: [2.16, 1.02, -0.18],
    side: 'right',
  },
  {
    id: 'macro_ivc',
    layerId: 'venous',
    name: 'Inferior Vena Cava (IVC)',
    shortNote: 'Main venous return',
    detail:
      'Receives clean, filtered blood from both renal veins. The longer left renal vein visibly crosses in front of the abdominal aorta to join the IVC safely.',
    clinicalRelevance: 'Left vein preferred in living donor transplant',
    position: [1.74, 0.86, 0.14],
    side: 'right',
  },
  {
    id: 'macro_left_vein',
    layerId: 'venous',
    name: 'Left Renal Vein Crossing',
    shortNote: 'Crosses anterior to aorta',
    detail:
      'Longer venous bridge traveling smoothly across the front of the aorta into the IVC, allowing easy monitoring and generous vessel length during kidney donation.',
    clinicalRelevance: 'Longer length aids transplant anastomosis',
    position: [2.04, -0.02, 0.24],
    side: 'right',
  },
  {
    id: 'macro_renal_plexus',
    layerId: 'nerves',
    name: 'Renal Plexus (T10–L1)',
    shortNote: 'Sympathetic & vagal fibers',
    detail:
      'Delicate gold filaments hug the renal artery combining T10–L1 sympathetic splanchnic nerves and parasympathetic vagal fibers to regulate vessel tone and pain signaling.',
    clinicalRelevance: 'Explains referred stone pain to flank & groin',
    position: [1.08, 0.16, 0.16],
    side: 'right',
  },
  {
    id: 'macro_pain_arc',
    layerId: 'nerves',
    name: 'Referred Pain Pathway',
    shortNote: 'Flank → groin radiation',
    detail:
      'When a stone stretches the ureter or pelvis, signals travel along shared T10–L1 spinal nerves so pain is often felt radiating diagonally from the flank down toward the groin.',
    clinicalRelevance: 'Classic acute renal colic symptom map',
    position: [0.95, -1.05, 0.22],
    side: 'left',
  },
  {
    id: 'macro_lymph_nodes',
    layerId: 'lymphatics',
    name: 'Para-Aortic Lymph Nodes',
    shortNote: 'Lateral aortic drainage',
    detail:
      'Clusters of immune filter nodes flanking the renal hilum and abdominal aorta receive lymphatic fluid from the kidney cortex and pelvis.',
    clinicalRelevance: 'Evaluated on CT/MRI for infection or tumor staging',
    position: [1.54, -0.48, -0.14],
    side: 'right',
  },
  {
    id: 'macro_gerota',
    layerId: 'fascia',
    name: "Gerota's Fascia & Fat",
    shortNote: 'Protective envelope',
    detail:
      'Encloses the kidney, adrenal gland, and golden perirenal fat cushion. Pararenal fat rests outside this envelope as outer back-wall padding.',
    clinicalRelevance: 'Defines Radical Nephrectomy boundary',
    position: [-1.18, 0.56, 0.18],
    side: 'left',
  },
];

export const MACRO_ANATOMY_DATA = {
  layers: MACRO_ANATOMY_LAYERS,
  layerList: MACRO_ANATOMY_LIST,
  hotspots: MACRO_HOTSPOTS,
  defaultVisibility: DEFAULT_MACRO_SUBLAYERS,
};
