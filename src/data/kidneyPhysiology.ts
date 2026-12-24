export type PhysiologyMechanismId = 'raas' | 'epo' | 'vitamin_d' | 'electrolytes';

export interface PhysiologyStep {
  step: number;
  label: string;
  detail: string;
}

export interface PhysiologyMechanism {
  id: PhysiologyMechanismId;
  title: string;
  shortTitle: string;
  tagline: string;
  accentHex: string;
  zoneLabel: string;
  summary: string;
  steps: PhysiologyStep[];
  clinicalLink: string;
  recommendedMacro?: boolean;
  recommendedOuterShell: 'show' | 'ghost';
  pulseColorHex: string;
}

/**
 * Structured kidney physiology mechanisms explaining core endocrine,
 * blood-pressure, and electrolyte roles synced to subtle 3D pulse cues.
 */
export const KIDNEY_PHYSIOLOGY_MECHANISMS: PhysiologyMechanism[] = [
  {
    id: 'raas',
    title: 'RAAS (Blood Pressure Control)',
    shortTitle: 'RAAS · BP',
    tagline: 'Fine-tunes arterial pressure & salt balance',
    accentHex: '#d97706',
    zoneLabel: 'JG Apparatus & Renal Artery',
    summary:
      'When blood pressure dips or salt delivery drops, specialized kidney sensors trigger a calm chemical chain that restores steady circulation to every organ.',
    steps: [
      {
        step: 1,
        label: 'Low BP Detected',
        detail: 'JG cells sitting along the afferent arteriole sense reduced stretch or low blood flow.',
      },
      {
        step: 2,
        label: 'Renin Released',
        detail: 'The kidney releases Renin into the bloodstream to start the pressure-balance signal.',
      },
      {
        step: 3,
        label: 'Angiotensin II Formed',
        detail: 'Angiotensin II gently narrows small blood vessels to lift circulating pressure.',
      },
      {
        step: 4,
        label: 'Aldosterone Retains Na⁺ & Water',
        detail: 'Signals the collecting duct to hold onto sodium and water so blood pressure rises smoothly.',
      },
    ],
    clinicalLink:
      'Explains why kidney-protective blood pressure medicines (ACE inhibitors / ARBs) relax this pathway and ease filtration pressure.',
    recommendedMacro: true,
    recommendedOuterShell: 'ghost',
    pulseColorHex: '#f59e0b',
  },
  {
    id: 'epo',
    title: 'EPO & Red Blood Cells',
    shortTitle: 'EPO · RBCs',
    tagline: 'Signals bone marrow when oxygen runs low',
    accentHex: '#dc2626',
    zoneLabel: 'Outer Kidney Cortex',
    summary:
      'Your kidneys act as the body’s oxygen sensor, releasing Erythropoietin (EPO) so bone marrow keeps producing healthy red blood cells that carry energy.',
    steps: [
      {
        step: 1,
        label: 'Cortex Senses Low O₂',
        detail: 'Peritubular cells in the outer cortex detect even small dips in oxygen delivery.',
      },
      {
        step: 2,
        label: 'Releases Erythropoietin (EPO)',
        detail: 'The kidney sends EPO hormone out through the renal vein into general circulation.',
      },
      {
        step: 3,
        label: 'Stimulates Bone Marrow',
        detail: 'Bone marrow responds by crafting fresh red blood cells to boost oxygen carrying.',
      },
      {
        step: 4,
        label: 'Energy & Stamina Restored',
        detail: 'Balanced oxygen reaches muscles, heart, and brain for steady everyday energy.',
      },
    ],
    clinicalLink:
      'Explains anemia in CKD: as filtering tissue scars in later stages, EPO production falls, causing fatigue, pale skin, or breathlessness.',
    recommendedOuterShell: 'show',
    pulseColorHex: '#ef4444',
  },
  {
    id: 'vitamin_d',
    title: 'Vitamin D Activation',
    shortTitle: 'Vitamin D',
    tagline: 'Converts inactive Vitamin D into active Calcitriol',
    accentHex: '#eab308',
    zoneLabel: 'Proximal Tubule & Cortex',
    summary:
      'Sunlight and food give you inactive Vitamin D, but your kidneys perform the final chemical step that activates it into Calcitriol for strong bones and calcium balance.',
    steps: [
      {
        step: 1,
        label: 'Inactive Vitamin D Arrives',
        detail: 'Skin sunlight and diet provide starter Vitamin D, processed first by the liver.',
      },
      {
        step: 2,
        label: 'Kidney Activates Calcitriol',
        detail: 'Enzymes inside proximal tubule cells convert it into active Calcitriol (1,25-OH₂-D).',
      },
      {
        step: 3,
        label: 'Gut Absorbs Calcium',
        detail: 'Active Calcitriol unlocks smooth calcium absorption from daily food and dairy.',
      },
      {
        step: 4,
        label: 'Bones Stay Mineralized',
        detail: 'Balanced calcium and phosphorus keep bones strong and steady over decades.',
      },
    ],
    clinicalLink:
      'Explains bone health in CKD: lower Calcitriol plus higher phosphorus can weaken bones and trigger elevated PTH over time.',
    recommendedOuterShell: 'ghost',
    pulseColorHex: '#eab308',
  },
  {
    id: 'electrolytes',
    title: 'Fluid, Electrolyte & Acid-Base Balance',
    shortTitle: 'Fluids & pH',
    tagline: 'Tunes Na⁺, K⁺, Ca²⁺, HCO₃⁻ & H⁺ every minute',
    accentHex: '#0284c7',
    zoneLabel: 'Medulla Pyramids & Collecting Funnel',
    summary:
      'Beyond clearing waste, the tubules continuously recycle essential minerals and buffer blood acidity so nerves, muscles, and heart rhythm stay safe.',
    steps: [
      {
        step: 1,
        label: 'Na⁺ & Water Balance',
        detail: 'Adjusts urine concentration to keep hydration steady without swelling or dehydration.',
      },
      {
        step: 2,
        label: 'K⁺ (Potassium) Control',
        detail: 'Clears excess potassium to protect steady heartbeats and smooth muscle function.',
      },
      {
        step: 3,
        label: 'Ca²⁺ & Mineral Tuning',
        detail: 'Reabsorbs useful calcium while guiding excess phosphorus and uric acid into urine.',
      },
      {
        step: 4,
        label: 'HCO₃⁻ & H⁺ Acid-Base',
        detail: 'Reclaims bicarbonate (HCO₃⁻) and excretes acid (H⁺) to keep blood pH tightly balanced.',
      },
    ],
    clinicalLink:
      'Advanced CKD can raise potassium, lower bicarbonate (metabolic acidosis), and cause fluid retention—tracked closely with regular lab panels.',
    recommendedOuterShell: 'ghost',
    pulseColorHex: '#0ea5e9',
  },
];

export const KIDNEY_PHYSIOLOGY_DATA = {
  mechanisms: KIDNEY_PHYSIOLOGY_MECHANISMS,
  byId: Object.fromEntries(
    KIDNEY_PHYSIOLOGY_MECHANISMS.map((m) => [m.id, m]),
  ) as Record<PhysiologyMechanismId, PhysiologyMechanism>,
};
