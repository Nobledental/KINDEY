import { ModuleId, ViewPresetId } from './kidneyData';

export type ProcedureTabId = 'stones' | 'nephrectomy' | 'ablation_recon';

export type AblationMode = 'cryo' | 'rfa';

export type ProcedureId =
  | 'rirs'
  | 'ureteroscopy_stent'
  | 'eswl'
  | 'pcnl'
  | 'open_stone'
  | 'partial_nephrectomy'
  | 'radical_nephrectomy'
  | 'simple_nephrectomy'
  | 'nephroureterectomy'
  | 'donor_nephrectomy'
  | 'ablation'
  | 'cyst_ablation'
  | 'pyeloplasty';

export interface ProcedureStep {
  step: 1 | 2 | 3 | 4;
  title: string;
  explanation: string; // Exactly 2 concise plain-English sentences
  recommendedPreset: ViewPresetId;
  cameraOffset: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface ProcedureTabMeta {
  id: ProcedureTabId;
  label: string;
  shortLabel: string;
  count: number;
}

export interface ProcedureConfig {
  id: ProcedureId;
  tab: ProcedureTabId;
  title: string;
  shortName: string;
  subtitle: string;
  startingFee: string;
  baseModuleId: ModuleId;
  defaultPreset: ViewPresetId;
  steps: [ProcedureStep, ProcedureStep, ProcedureStep, ProcedureStep];
}

export const PROCEDURE_TABS: ProcedureTabMeta[] = [
  { id: 'stones', label: 'Stone Procedures', shortLabel: 'Stones', count: 5 },
  { id: 'nephrectomy', label: 'Removal & Transplant', shortLabel: 'Removal', count: 5 },
  { id: 'ablation_recon', label: 'Ablation, Cysts & Repair', shortLabel: 'Ablation', count: 3 },
];

export const PROCEDURES: ProcedureConfig[] = [
  // TAB 1 — Stone Procedures
  {
    id: 'rirs',
    tab: 'stones',
    title: 'RIRS (Retrograde Intrarenal Surgery)',
    shortName: 'RIRS Laser',
    subtitle: 'Flexible scope & laser dusting',
    startingFee: 'From ₹48,000',
    baseModuleId: 'stones',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Flexible scope entry',
        explanation:
          'A pencil-thin flexible camera glides upward through the natural ureter tube without any skin cuts. Because there are no stitches, recovery stays calm and comfortable.',
        recommendedPreset: 'inside',
        cameraOffset: [0.58, -0.35, 6.7],
        cameraTarget: [0.22, -0.32, 0],
      },
      {
        step: 2,
        title: 'Targeting the stone',
        explanation:
          'A gentle built-in light illuminates the jagged stone resting inside the renal pelvis. Your doctor maps its edges carefully before firing a single pulse.',
        recommendedPreset: 'inside',
        cameraOffset: [0.38, -0.1, 6.1],
        cameraTarget: [0.14, -0.16, 0],
      },
      {
        step: 3,
        title: 'Gentle laser dusting',
        explanation:
          'Low-energy cyan laser pulses turn the solid stone into fine, sand-like dust. The tiny particles rinse out naturally when you drink plenty of water.',
        recommendedPreset: 'inside',
        cameraOffset: [0.34, -0.08, 6.0],
        cameraTarget: [0.14, -0.18, 0],
      },
      {
        step: 4,
        title: 'Clear drainage & recovery',
        explanation:
          'Once the funnel is clear, the camera slides gently back out. Most patients go home within 24 hours and return to light daily routines quickly.',
        recommendedPreset: 'inside',
        cameraOffset: [0.46, -0.16, 7.1],
        cameraTarget: [0.15, -0.22, 0],
      },
    ],
  },
  {
    id: 'ureteroscopy_stent',
    tab: 'stones',
    title: 'Ureteroscopy & Stent Placement',
    shortName: 'URS + Stent',
    subtitle: 'Stone clearance & soft JJ stent',
    startingFee: 'From ₹42,000',
    baseModuleId: 'stones',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Thin scope reaches ureter',
        explanation:
          'A slender viewing scope travels through the bladder up to the stone stuck inside the ureter. Mild swelling around the blockage is seen clearly on the monitor.',
        recommendedPreset: 'inside',
        cameraOffset: [0.65, -0.5, 6.6],
        cameraTarget: [0.28, -0.45, 0],
      },
      {
        step: 2,
        title: 'Breaking the blockage',
        explanation:
          'Focused laser pulses break the ureter stone into smooth, removable bits. Tiny fragments are cleared so urine pressure eases right away.',
        recommendedPreset: 'inside',
        cameraOffset: [0.62, -0.46, 6.1],
        cameraTarget: [0.3, -0.44, 0],
      },
      {
        step: 3,
        title: 'Translucent JJ stent placed',
        explanation:
          'A soft hollow tube with gentle curls at both ends rests from the kidney pelvis down into the bladder. It acts like a quiet scaffold so swelling settles smoothly.',
        recommendedPreset: 'inside',
        cameraOffset: [0.55, -0.26, 7.0],
        cameraTarget: [0.2, -0.28, 0],
      },
      {
        step: 4,
        title: 'Easy stent removal later',
        explanation:
          'You return to normal walking and light work over the next few days while urine flows effortlessly. After one to two weeks, the soft stent slips out in minutes at the clinic.',
        recommendedPreset: 'inside',
        cameraOffset: [0.48, -0.18, 7.3],
        cameraTarget: [0.16, -0.22, 0],
      },
    ],
  },
  {
    id: 'eswl',
    tab: 'stones',
    title: 'ESWL / SWL (Shock Wave Lithotripsy)',
    shortName: 'Shock Wave',
    subtitle: 'Focused external sound waves',
    startingFee: 'From ₹28,000',
    baseModuleId: 'stones',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Targeting from outside',
        explanation:
          'You rest comfortably on a cushioned table while ultrasound or X-ray centers the stone in focus. No scopes, needles, or skin openings are needed at all.',
        recommendedPreset: 'inside',
        cameraOffset: [-0.25, 0.08, 7.7],
        cameraTarget: [-0.04, -0.08, 0],
      },
      {
        step: 2,
        title: 'Sound-wave rings converge',
        explanation:
          'Gentle rhythmic acoustic rings travel harmlessly through soft tissue toward the kidney pelvis. Each pulse focuses its energy right onto the brittle mineral core.',
        recommendedPreset: 'inside',
        cameraOffset: [-0.3, 0.05, 7.5],
        cameraTarget: [-0.02, -0.08, 0],
      },
      {
        step: 3,
        title: 'Stone splits into small pieces',
        explanation:
          'Over roughly 30 to 45 minutes, the larger stone fractures into tiny gravel-like grains. Surrounding healthy cortex and blood vessels stay calmly protected.',
        recommendedPreset: 'inside',
        cameraOffset: [0.12, -0.04, 6.8],
        cameraTarget: [0.06, -0.12, 0],
      },
      {
        step: 4,
        title: 'Natural flushing with fluids',
        explanation:
          'Most patients head home the very same afternoon without stitches or downtime. Drinking extra water over the next week washes the fine grains down the ureter.',
        recommendedPreset: 'inside',
        cameraOffset: [0.35, -0.18, 7.4],
        cameraTarget: [0.12, -0.22, 0],
      },
    ],
  },
  {
    id: 'pcnl',
    tab: 'stones',
    title: 'PCNL (Percutaneous Nephrolithotomy)',
    shortName: 'PCNL Keyhole',
    subtitle: 'Small flank tract for large stones',
    startingFee: 'From ₹65,000',
    baseModuleId: 'stones',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Large lower-calyx stone',
        explanation:
          'Stones larger than two centimeters or shaped like branches often need direct clearance. A tiny keyhole entry from the side flank gives the safest straight path.',
        recommendedPreset: 'inside',
        cameraOffset: [-0.25, -0.35, 7.5],
        cameraTarget: [-0.14, -0.34, 0],
      },
      {
        step: 2,
        title: 'Direct narrow access tract',
        explanation:
          'Guided by ultrasound, a slim tube enters through a fingertip-sized opening directly into the lower calyx. Nearby blood vessels are carefully avoided during entry.',
        recommendedPreset: 'inside',
        cameraOffset: [-0.36, -0.4, 7.1],
        cameraTarget: [-0.22, -0.42, 0],
      },
      {
        step: 3,
        title: 'Fragmenting & gentle clearing',
        explanation:
          'Ultrasonic or laser energy breaks the large stone down and softly suctions pieces out through the sleeve. This clears heavy stone loads in a single planned sitting.',
        recommendedPreset: 'inside',
        cameraOffset: [-0.18, -0.32, 6.7],
        cameraTarget: [-0.12, -0.34, 0],
      },
      {
        step: 4,
        title: 'Clean calyx & quick healing',
        explanation:
          'Once scans confirm the kidney funnel is clear, the tiny sleeve is gently withdrawn with minimal dressing. Most patients stay one to two nights and heal with only a tiny mark.',
        recommendedPreset: 'inside',
        cameraOffset: [0.18, -0.18, 7.6],
        cameraTarget: [0.04, -0.18, 0],
      },
    ],
  },
  {
    id: 'open_stone',
    tab: 'stones',
    title: 'Open Stone Surgery',
    shortName: 'Open Surgery',
    subtitle: 'Access boundary for rare stubborn stones',
    startingFee: 'From ₹75,000',
    baseModuleId: 'stones',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Rare complex stone anatomy',
        explanation:
          'Today fewer than one in a hundred stones need open surgery thanks to lasers and keyhole tools. It is reserved for unusually large or scarred anatomical cases.',
        recommendedPreset: 'full',
        cameraOffset: [0.18, 0.02, 7.8],
        cameraTarget: [0.02, -0.16, 0],
      },
      {
        step: 2,
        title: 'Planned access boundary',
        explanation:
          'Surgeons map a clean protective boundary around the kidney pelvis before starting. Every nearby blood vessel and nerve path stays gently safeguarded.',
        recommendedPreset: 'inside',
        cameraOffset: [0.12, -0.02, 7.6],
        cameraTarget: [0.02, -0.14, 0],
      },
      {
        step: 3,
        title: 'Direct stone lift & rinse',
        explanation:
          'Through the calm mapped window, stubborn stones are lifted intact without leaving stray fragments behind. Warm sterile saline gently rinses the inner collecting funnel.',
        recommendedPreset: 'inside',
        cameraOffset: [0.22, -0.08, 6.9],
        cameraTarget: [0.08, -0.16, 0],
      },
      {
        step: 4,
        title: 'Protected closure & recovery',
        explanation:
          'The funnel opening is carefully closed with soft dissolving sutures so drainage heals watertight. Patients receive guided pain relief and recover steadily over a few weeks.',
        recommendedPreset: 'full',
        cameraOffset: [0.28, 0.04, 7.8],
        cameraTarget: [0.06, -0.18, 0],
      },
    ],
  },

  // TAB 2 — Kidney Removal & Transplant (Nephrectomy)
  {
    id: 'partial_nephrectomy',
    tab: 'nephrectomy',
    title: 'Partial Nephrectomy',
    shortName: 'Partial Nephrectomy',
    subtitle: 'Removes tumor, preserves healthy kidney',
    startingFee: 'From ₹1,60,000',
    baseModuleId: 'rcc',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'Mapping the upper-pole tumor',
        explanation:
          'High-resolution scans outline the exact edges of the small upper-pole growth before surgery begins. Most of your healthy kidney tissue remains strong and worth saving.',
        recommendedPreset: 'full',
        cameraOffset: [0.08, 0.42, 7.5],
        cameraTarget: [-0.04, 0.08, 0],
      },
      {
        step: 2,
        title: 'Dotted surgical safety margin',
        explanation:
          'A clean dotted ring marks a thin safety border right around the tumor base. This careful boundary ensures complete clearance while sparing nearby healthy filters.',
        recommendedPreset: 'full',
        cameraOffset: [0.02, 0.56, 6.7],
        cameraTarget: [-0.1, 0.28, 0],
      },
      {
        step: 3,
        title: 'Removing only the tumor',
        explanation:
          'Using fine robotic or keyhole tools, only the outlined growth is lifted away gently. The remaining healthy kidney glows steady teal to show preserved blood-filtering function.',
        recommendedPreset: 'inside',
        cameraOffset: [0.16, 0.36, 7.2],
        cameraTarget: [0.0, 0.08, 0],
      },
      {
        step: 4,
        title: 'Long-term kidney protection',
        explanation:
          'With the growth safely removed, the outer edge seals smoothly and normal filtering resumes quickly. Preserving healthy tissue lowers future blood pressure and CKD risk.',
        recommendedPreset: 'full',
        cameraOffset: [0.22, 0.22, 7.7],
        cameraTarget: [0.06, -0.06, 0],
      },
    ],
  },
  {
    id: 'radical_nephrectomy',
    tab: 'nephrectomy',
    title: 'Radical Nephrectomy',
    shortName: 'Radical Nephrectomy',
    subtitle: 'Full kidney, tissue cuff & adrenal unit',
    startingFee: 'From ₹1,85,000',
    baseModuleId: 'rcc',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'When a full unit is planned',
        explanation:
          'Larger or centrally placed tumors may sit too close to major blood vessels for partial saving. Your opposite healthy kidney naturally handles daily blood cleaning on its own.',
        recommendedPreset: 'full',
        cameraOffset: [0.24, 0.16, 8.0],
        cameraTarget: [0.04, -0.02, 0],
      },
      {
        step: 2,
        title: 'Complete removal boundary',
        explanation:
          'A single calm protective envelope highlights the entire kidney, surrounding fat cushion, adrenal cap, and upper ureter together. Grouping these structures prevents stray cells from spreading.',
        recommendedPreset: 'full',
        cameraOffset: [0.2, 0.18, 8.1],
        cameraTarget: [0.04, -0.02, 0],
      },
      {
        step: 3,
        title: 'Gently sealing main vessels',
        explanation:
          'Surgeons carefully secure the renal artery and vein at the hilum doorway before freeing the outer envelope. Keyhole laparoscopic guidance keeps surrounding organs completely untouched.',
        recommendedPreset: 'inside',
        cameraOffset: [0.36, 0.1, 7.9],
        cameraTarget: [0.1, -0.06, 0],
      },
      {
        step: 4,
        title: 'One-kidney adaptation & follow-up',
        explanation:
          'The complete unit is removed smoothly and the body adapts quickly to one strong working kidney. Simple annual blood and urine checks keep your remaining kidney thriving for life.',
        recommendedPreset: 'full',
        cameraOffset: [0.28, 0.12, 8.2],
        cameraTarget: [0.08, -0.08, 0],
      },
    ],
  },
  {
    id: 'simple_nephrectomy',
    tab: 'nephrectomy',
    title: 'Simple Nephrectomy',
    shortName: 'Simple Nephrectomy',
    subtitle: 'Removes only the non-working kidney',
    startingFee: 'From ₹1,30,000',
    baseModuleId: 'ckd',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'Non-functioning kidney check',
        explanation:
          'Chronic infection, blockage, or scarring can leave one kidney doing little filtering while causing pain or high blood pressure. The adrenal gland and surrounding tissue remain healthy.',
        recommendedPreset: 'full',
        cameraOffset: [0.26, 0.08, 7.8],
        cameraTarget: [0.08, -0.14, 0],
      },
      {
        step: 2,
        title: 'Kidney-only outline',
        explanation:
          'Unlike radical cancer surgery, only the kidney capsule itself is traced for gentle removal. Neighboring fat, adrenal gland, and lower ureter stay peacefully in place.',
        recommendedPreset: 'full',
        cameraOffset: [0.22, 0.1, 7.7],
        cameraTarget: [0.06, -0.12, 0],
      },
      {
        step: 3,
        title: 'Gentle release from vessels',
        explanation:
          'Through small keyhole ports, the kidney is softly freed from its capsule bed and vessels are closed securely. Minimal surrounding disturbance leads to smoother comfort afterward.',
        recommendedPreset: 'inside',
        cameraOffset: [0.34, 0.04, 7.6],
        cameraTarget: [0.1, -0.14, 0],
      },
      {
        step: 4,
        title: 'Fading away safely',
        explanation:
          'The troubled kidney fades cleanly out of the space while the healthy adrenal cap and opposite kidney stay strong. Most patients recover energy swiftly and enjoy lasting symptom relief.',
        recommendedPreset: 'full',
        cameraOffset: [0.28, 0.08, 7.8],
        cameraTarget: [0.08, -0.12, 0],
      },
    ],
  },
  {
    id: 'nephroureterectomy',
    tab: 'nephrectomy',
    title: 'Nephroureterectomy',
    shortName: 'Nephroureterectomy',
    subtitle: 'Kidney, full ureter & bladder cuff ring',
    startingFee: 'From ₹2,10,000',
    baseModuleId: 'healthy',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Upper-tract lining condition',
        explanation:
          'When abnormal cells appear inside the urine-collecting lining, the entire connected pathway shares the same tissue layer. Reviewing the full tract prevents hidden spots from remaining behind.',
        recommendedPreset: 'inside',
        cameraOffset: [0.42, -0.22, 8.2],
        cameraTarget: [0.14, -0.34, 0],
      },
      {
        step: 2,
        title: 'Kidney + full ureter path',
        explanation:
          'A continuous translucent highlight traces cleanly from the kidney pelvis all the way down the slender ureter tube. Every millimeter of the drainage channel is mapped as one connected piece.',
        recommendedPreset: 'inside',
        cameraOffset: [0.48, -0.32, 8.1],
        cameraTarget: [0.18, -0.4, 0],
      },
      {
        step: 3,
        title: 'Bladder cuff ring seal',
        explanation:
          'At the very bottom tip, a tiny ring marks the bladder cuff where the ureter enters the bladder wall. This small rim is removed neatly and sealed watertight with fine sutures.',
        recommendedPreset: 'inside',
        cameraOffset: [0.58, -0.68, 7.2],
        cameraTarget: [0.26, -0.78, 0],
      },
      {
        step: 4,
        title: 'Smooth recovery & surveillance',
        explanation:
          'Removing the full pathway in one unit keeps long-term monitoring reassuring and clear. Gentle bladder checks and labs protect your remaining healthy kidney going forward.',
        recommendedPreset: 'inside',
        cameraOffset: [0.4, -0.24, 8.3],
        cameraTarget: [0.14, -0.34, 0],
      },
    ],
  },
  {
    id: 'donor_nephrectomy',
    tab: 'nephrectomy',
    title: 'Donor Nephrectomy',
    shortName: 'Donor Transplant',
    subtitle: 'Healthy graft with long vessels preserved',
    startingFee: 'From ₹2,40,000',
    baseModuleId: 'healthy',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'Healthy living-donor kidney',
        explanation:
          'Thorough wellness tests ensure a donor kidney is vibrant and that the donor will live an active life with one kidney. The warm teal glow reflects strong filtering health.',
        recommendedPreset: 'full',
        cameraOffset: [0.34, 0.06, 7.9],
        cameraTarget: [0.14, -0.16, 0],
      },
      {
        step: 2,
        title: 'Preserving long vessel lengths',
        explanation:
          'Surgeons carefully free extra-long segments of the red renal artery, blue renal vein, and ureter tube. Generous lengths make reconnecting the gift smoothly inside the recipient effortless.',
        recommendedPreset: 'blood',
        cameraOffset: [0.52, 0.04, 7.8],
        cameraTarget: [0.28, -0.12, 0],
      },
      {
        step: 3,
        title: 'Gentle detachment for cooling',
        explanation:
          'Through a small keyhole opening, the thriving kidney detaches gracefully and enters a sterile cooling rinse within seconds. This calm step preserves every delicate filter for immediate function.',
        recommendedPreset: 'full',
        cameraOffset: [0.44, 0.1, 8.2],
        cameraTarget: [0.24, -0.12, 0],
      },
      {
        step: 4,
        title: 'Two thriving futures',
        explanation:
          'Within minutes the gifted kidney begins cleaning blood gently inside the recipient while the donor recovers quickly in days. Both people live full healthy lives with simple routine checkups.',
        recommendedPreset: 'full',
        cameraOffset: [0.58, 0.14, 8.5],
        cameraTarget: [0.32, -0.08, 0],
      },
    ],
  },

  // TAB 3 — Tumor Ablation, Cysts & Reconstruction
  {
    id: 'ablation',
    tab: 'ablation_recon',
    title: 'Cryoablation / Radiofrequency Ablation',
    shortName: 'Cryo / RFA Probe',
    subtitle: 'Needle probe with freeze or heat zone',
    startingFee: 'From ₹95,000',
    baseModuleId: 'rcc',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'Small outer-pole target',
        explanation:
          'Small peripheral tumors are ideal for needle-guided ablation without open surgery. Choose Cryo (icy-blue freeze) or RFA (warm-amber heat) below to preview each gentle option.',
        recommendedPreset: 'full',
        cameraOffset: [0.02, 0.45, 7.4],
        cameraTarget: [-0.08, 0.18, 0],
      },
      {
        step: 2,
        title: 'Slender probe guided in',
        explanation:
          'Guided by real-time CT or ultrasound, a thin insulated needle rests calmly right at the center of the small mass. Only a pinhole skin mark is left behind afterward.',
        recommendedPreset: 'full',
        cameraOffset: [-0.22, 0.72, 7.3],
        cameraTarget: [-0.26, 0.42, 0],
      },
      {
        step: 3,
        title: 'Pulsing freeze or heat zone',
        explanation:
          'Cryoablation creates a pulsing icy-blue crystal zone while RFA creates a warm-amber energy zone around the mass. Both calmly deactivate targeted cells while sparing healthy tissue nearby.',
        recommendedPreset: 'full',
        cameraOffset: [-0.22, 0.72, 7.3],
        cameraTarget: [-0.26, 0.42, 0],
      },
      {
        step: 4,
        title: 'Same-day home recovery',
        explanation:
          'When the cycle completes, the slender needle glides out cleanly and no stitches are needed. Most patients return home the same evening and follow up with simple periodic scans.',
        recommendedPreset: 'inside',
        cameraOffset: [0.16, 0.32, 7.4],
        cameraTarget: [-0.02, 0.1, 0],
      },
    ],
  },
  {
    id: 'cyst_ablation',
    tab: 'ablation_recon',
    title: 'Cyst Ablation or Removal',
    shortName: 'Cyst Ablation',
    subtitle: 'Draining, shrinking & unroofing cyst',
    startingFee: 'From ₹55,000',
    baseModuleId: 'pkd',
    defaultPreset: 'full',
    steps: [
      {
        step: 1,
        title: 'Large tense fluid cyst',
        explanation:
          'Most small kidney cysts stay harmless, yet a large tense cyst can press gently against nearby tissue and cause side aching. Translucent scans confirm it holds simple clear fluid.',
        recommendedPreset: 'full',
        cameraOffset: [-0.28, 0.22, 7.4],
        cameraTarget: [-0.22, 0.08, 0],
      },
      {
        step: 2,
        title: 'Gentle needle draining',
        explanation:
          'A fine needle eases into the cyst wall under ultrasound guidance to drain trapped fluid calmly. Pressure on surrounding filtering tissue drops right away.',
        recommendedPreset: 'full',
        cameraOffset: [-0.34, 0.24, 7.0],
        cameraTarget: [-0.26, 0.1, 0],
      },
      {
        step: 3,
        title: 'Shrinking & unroofing cap',
        explanation:
          'Either a gentle shrinking medicine settles the inner lining or the thin outer cap is softly unroofed via keyhole view. Opening the roof stops fluid from refilling inside the pocket.',
        recommendedPreset: 'full',
        cameraOffset: [-0.26, 0.22, 7.0],
        cameraTarget: [-0.22, 0.08, 0],
      },
      {
        step: 4,
        title: 'Smooth comfortable contour',
        explanation:
          'With the cyst flattened and sealed calmly, the kidney contour feels relaxed again. Patients typically resume normal walking and work within a couple of days.',
        recommendedPreset: 'full',
        cameraOffset: [0.06, 0.12, 7.6],
        cameraTarget: [-0.04, -0.02, 0],
      },
    ],
  },
  {
    id: 'pyeloplasty',
    tab: 'ablation_recon',
    title: 'Pyeloplasty',
    shortName: 'Pyeloplasty',
    subtitle: 'Widens & reconnects UPJ narrowing',
    startingFee: 'From ₹1,25,000',
    baseModuleId: 'upj',
    defaultPreset: 'inside',
    steps: [
      {
        step: 1,
        title: 'Zooming into UPJ narrowing',
        explanation:
          'A tight ring where the renal pelvis meets the ureter slows urine down and stretches the warm central pocket. Keyhole guidance gives a clear magnified view of the pinched doorway.',
        recommendedPreset: 'inside',
        cameraOffset: [0.68, -0.34, 6.2],
        cameraTarget: [0.28, -0.34, 0],
      },
      {
        step: 2,
        title: 'Releasing the tight segment',
        explanation:
          'A calm dotted ring outlines the short pinched neck so only the narrow band is trimmed away. Healthy wide pelvis and flexible ureter tissue right above and below stay intact.',
        recommendedPreset: 'inside',
        cameraOffset: [0.64, -0.32, 5.9],
        cameraTarget: [0.26, -0.32, 0],
      },
      {
        step: 3,
        title: 'Widening & reconnecting funnel',
        explanation:
          'The surgeon gently widens the opening and reconnects the pelvis to the ureter like a smooth tapered funnel. Fine dissolving stitches hold the new doorway wide and watertight.',
        recommendedPreset: 'inside',
        cameraOffset: [0.62, -0.28, 6.0],
        cameraTarget: [0.24, -0.28, 0],
      },
      {
        step: 4,
        title: 'Smooth lasting drainage',
        explanation:
          'Pelvis swelling eases down as urine glides freely toward the bladder without pressure backup. Pyeloplasty achieves over 95% lasting relief with tiny keyhole scars.',
        recommendedPreset: 'inside',
        cameraOffset: [0.46, -0.18, 7.1],
        cameraTarget: [0.16, -0.22, 0],
      },
    ],
  },
];

export function getProceduresByTab(tab: ProcedureTabId): ProcedureConfig[] {
  return PROCEDURES.filter((p) => p.tab === tab);
}

export function getProcedureById(id: ProcedureId): ProcedureConfig {
  return PROCEDURES.find((p) => p.id === id) ?? PROCEDURES[0];
}
