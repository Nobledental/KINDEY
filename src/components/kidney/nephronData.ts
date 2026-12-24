import { NephronLabel } from './types';

export const NEPHRON_LABELS: NephronLabel[] = [
  {
    id: 'afferent_arteriole',
    name: 'Afferent Arteriole',
    analogy: 'Supply hose',
    testedBy: 'Blood Pressure · eGFR',
    description:
      'Brings oxygen-rich blood under steady pressure directly into the glomerulus. Tightens or relaxes automatically to keep filtering smooth.',
    position: [-2.18, 1.18, 0.14],
    side: 'left',
  },
  {
    id: 'efferent_arteriole',
    name: 'Efferent Arteriole',
    analogy: 'Narrow outlet valve',
    testedBy: 'Blood Pressure · eGFR',
    description:
      'Slightly narrower vessel exiting the glomerulus. That gentle squeeze keeps just enough pressure inside the filter tuft to push waste out.',
    position: [-1.52, 0.42, 0.2],
    side: 'left',
  },
  {
    id: 'glomerulus_capillaries',
    name: 'Glomerulus Tuft',
    analogy: 'Coffee filter',
    testedBy: 'eGFR · Creatinine · HbA1c',
    description:
      'A tightly coiled loop of microscopic blood vessels where water and tiny waste molecules filter out while blood cells stay safely inside.',
    position: [-1.05, 1.05, 0.15],
    side: 'left',
  },
  {
    id: 'bowmans_capsule',
    name: "Bowman's Capsule",
    analogy: 'Catching funnel',
    testedBy: 'Urine ACR · Creatinine',
    description:
      'Translucent double-walled cup that wraps around the glomerulus and catches freshly filtered fluid before sending it down the tubule.',
    position: [-1.05, 1.68, 0.05],
    side: 'left',
  },
  {
    id: 'podocyte_slit_barrier',
    name: 'Podocyte Barrier',
    analogy: 'Fine mesh sieve',
    testedBy: 'Urine ACR (Albumin)',
    description:
      'Interlocking finger-like cells over the thin GBM ring that block helpful protein from slipping into urine. When stressed, protein leaks cause foamy urine.',
    position: [-0.88, 0.72, 0.42],
    side: 'left',
  },
  {
    id: 'juxtaglomerular_apparatus',
    name: 'JG Apparatus',
    analogy: 'Pressure sensor',
    testedBy: 'Blood Pressure · Renin',
    description:
      'Amber sensor hub uniting macula densa cells (on the DCT) and JG cells (on the afferent arteriole) to detect salt and control blood pressure.',
    position: [-1.62, 1.38, 0.28],
    side: 'left',
  },
  {
    id: 'pct',
    name: 'Proximal Tubule (PCT)',
    analogy: 'Recycling line',
    testedBy: 'Glucose · Electrolytes · Bicarb',
    description:
      'Coiled ivory-teal tube leaving Bowman’s capsule that immediately reabsorbs water, glucose, salts, and amino acids your body still needs.',
    position: [0.32, 1.24, 0.1],
    side: 'right',
  },
  {
    id: 'loop_of_henle',
    name: 'Loop of Henle',
    analogy: 'Water-saver dip',
    testedBy: 'Urine Concentration · Sodium',
    description:
      'Long U-shaped descending thin limb and ascending thick limb that fine-tunes water conservation and builds the kidney’s salt balance.',
    position: [0.22, -1.62, 0.06],
    side: 'right',
  },
  {
    id: 'dct',
    name: 'Distal Tubule (DCT)',
    analogy: 'Final quality tuner',
    testedBy: 'Potassium · Calcium · Sodium',
    description:
      'Coiled return segment that passes back near the afferent arteriole to fine-tune pH, potassium, sodium, and calcium before drainage.',
    position: [1.02, 1.38, 0.16],
    side: 'right',
  },
  {
    id: 'collecting_duct',
    name: 'Collecting Duct',
    analogy: 'Main drain pipe',
    testedBy: 'Urine Volume · Osmolality',
    description:
      'Vertical channel gathering finished urine from multiple nephrons and delivering it gently downward toward the renal papilla and pelvis.',
    position: [2.2, -0.5, 0.05],
    side: 'right',
  },
  {
    id: 'peritubular_capillaries',
    name: 'Peritubular & Vasa Recta',
    analogy: 'Return courier web',
    testedBy: 'BP · Hematocrit · Perfusion',
    description:
      'Delicate red-to-blue capillary network wrapping the tubules and Loop of Henle to carry reclaimed water, sugar, and minerals back to the bloodstream.',
    position: [0.85, -0.55, 0.28],
    side: 'right',
  },
];
