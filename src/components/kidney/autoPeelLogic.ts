import {
  LabSimulatorState,
  LayerState,
  ModuleId,
  ProcedureId,
} from './types';

export interface AutoPeelResult {
  layers: LayerState;
  label: string;
  reason: string;
  cameraHint?: {
    offset: [number, number, number];
    target: [number, number, number];
  };
}

/**
 * Pure, deterministic Auto-Peel layer resolver connecting every disease,
 * procedure, and live KFT lab state directly to the 4 anatomical layers.
 *
 * Opacity semantics inside KidneyScene:
 * - 'show'  => 100% solid
 * - 'ghost' => 25% see-through (for outerShell/filteringTissue/urineFunnel/bloodVessels)
 * - 'hide'  => 0% hidden
 */
export function resolveAutoPeelLayers(params: {
  moduleId: ModuleId;
  step: 1 | 2 | 3 | 4;
  procedureId: ProcedureId | null;
  labState: LabSimulatorState;
}): AutoPeelResult {
  const { moduleId, step, procedureId, labState } = params;

  // 1. Procedure-driven auto-peel takes top priority
  if (procedureId) {
    switch (procedureId) {
      case 'rirs':
      case 'ureteroscopy_stent':
      case 'pyeloplasty':
        return {
          layers: {
            outerShell: 'hide',
            filteringTissue: 'ghost',
            urineFunnel: 'show',
            bloodVessels: 'ghost',
          },
          label: 'Urine Funnel Focus',
          reason: 'Outer shell peeled back so the pelvis, calyces, and ureter path stand out clearly.',
          cameraHint: {
            offset: [1.35, 0.05, 6.4],
            target: [0.22, -0.18, 0.08],
          },
        };

      case 'eswl':
      case 'pcnl':
      case 'open_stone':
        return {
          layers: {
            outerShell: 'ghost',
            filteringTissue: 'ghost',
            urineFunnel: 'show',
            bloodVessels: 'ghost',
          },
          label: 'Stone Access View',
          reason: 'Shell and cortex softened to highlight stone clearance inside the collecting system.',
          cameraHint: {
            offset: [0.85, 0.02, 6.9],
            target: [0.16, -0.16, 0.05],
          },
        };

      case 'donor_nephrectomy':
        return {
          layers: {
            outerShell: 'ghost',
            filteringTissue: 'ghost',
            urineFunnel: 'ghost',
            bloodVessels: 'show',
          },
          label: 'Transplant Vessel View',
          reason: 'Blood vessels highlighted at full strength so artery, vein, and ureter length stay clear.',
        };

      case 'partial_nephrectomy':
      case 'ablation':
      case 'radical_nephrectomy':
      case 'simple_nephrectomy':
        return {
          layers: {
            outerShell: 'show',
            filteringTissue: 'show',
            urineFunnel: 'ghost',
            bloodVessels: 'show',
          },
          label: 'Surface & Margin View',
          reason: 'Outer shell stays solid so the cortical mass, margin, and ablation zone remain visible.',
        };

      case 'nephroureterectomy':
        return {
          layers: {
            outerShell: 'ghost',
            filteringTissue: 'ghost',
            urineFunnel: 'show',
            bloodVessels: 'ghost',
          },
          label: 'Full Tract View',
          reason: 'Highlighting kidney, full ureter, and bladder cuff as a continuous removal path.',
        };

      case 'cyst_ablation':
        return {
          layers: {
            outerShell: 'show',
            filteringTissue: 'ghost',
            urineFunnel: 'ghost',
            bloodVessels: 'ghost',
          },
          label: 'Cyst Surface View',
          reason: 'Outer surface kept visible so cyst shrinking and unroofing progress smoothly.',
        };
    }
  }

  // 2. Live KFT Lab overrides when viewing Healthy baseline or when user enters abnormal values
  const highCreatinine = labState.creatinine > 1.3;
  const lowEgfr = labState.egfr < 60;
  const highAcr = (labState.urineAcr ?? (labState.proteinuria === 'elevated' ? 120 : 12)) >= 30;
  const highBp = labState.bloodPressure === 'high';
  const elevatedSugar = labState.hba1c !== 'normal';

  if (moduleId === 'healthy') {
    if (highBp && !highCreatinine && !lowEgfr) {
      return {
        layers: {
          outerShell: 'ghost',
          filteringTissue: 'ghost',
          urineFunnel: 'ghost',
          bloodVessels: 'show',
        },
        label: 'Arterial Pulse View',
        reason: 'Blood vessels brought forward to reflect elevated arterial pressure.',
      };
    }
    if (highCreatinine || lowEgfr || highAcr || elevatedSugar) {
      return {
        layers: {
          outerShell: 'ghost',
          filteringTissue: 'show',
          urineFunnel: highAcr ? 'show' : 'ghost',
          bloodVessels: 'show',
        },
        label: 'Internal Filter View',
        reason: 'Outer shell turned see-through so your entered KFT values reveal internal filtering shifts.',
      };
    }
    return {
      layers: {
        outerShell: 'show',
        filteringTissue: 'show',
        urineFunnel: 'show',
        bloodVessels: 'show',
      },
      label: 'Healthy Full View',
      reason: 'Complete outer capsule shown with gentle floating rotation.',
    };
  }

  // 3. Disease-driven auto-peel layers
  switch (moduleId) {
    case 'ckd':
    case 'glomerulo':
      return {
        layers: {
          outerShell: 'ghost',
          filteringTissue: 'show',
          urineFunnel: 'ghost',
          bloodVessels: 'show',
        },
        label: 'See-Through Filter View',
        reason: 'Outer shell faded to 25% so medulla pyramids and filtering boundaries glow clearly.',
      };

    case 'stones':
      return {
        layers: {
          outerShell: step === 1 ? 'ghost' : 'hide',
          filteringTissue: 'ghost',
          urineFunnel: 'show',
          bloodVessels: 'ghost',
        },
        label: 'Stone & Funnel View',
        reason: 'Peeled back into the renal hilum so stones and urine drainage stay unobstructed.',
        cameraHint: {
          offset: [1.35, 0.05, 6.5],
          target: [0.22, -0.2, 0.08],
        },
      };

    case 'upj':
      return {
        layers: {
          outerShell: 'ghost',
          filteringTissue: 'ghost',
          urineFunnel: 'show',
          bloodVessels: 'ghost',
        },
        label: 'Drainage Junction View',
        reason: 'Highlights the pinched pelvis-to-ureter junction and fluid backup clearly.',
        cameraHint: {
          offset: [1.2, 0.04, 6.8],
          target: [0.2, -0.18, 0.06],
        },
      };

    case 'aki':
      return {
        layers: {
          outerShell: 'ghost',
          filteringTissue: 'ghost',
          urineFunnel: 'ghost',
          bloodVessels: 'show',
        },
        label: 'Blood Flow Focus',
        reason: 'Surrounding tissue softened so reduced arterial and venous flow is immediately clear.',
      };

    case 'rcc':
      return {
        layers: {
          outerShell: 'show',
          filteringTissue: 'show',
          urineFunnel: 'ghost',
          bloodVessels: 'show',
        },
        label: 'Cortical Mass View',
        reason: 'Outer shell kept solid so the upper-pole tumor mass and feeding vessels remain visible.',
      };

    case 'pkd':
      return {
        layers: {
          outerShell: step === 1 ? 'show' : 'ghost',
          filteringTissue: 'show',
          urineFunnel: 'ghost',
          bloodVessels: 'ghost',
        },
        label: 'Cyst Cross-Section',
        reason: 'Shell opens gradually so translucent fluid-filled cysts stand out across the kidney.',
      };

    case 'infection':
      return {
        layers: {
          outerShell: step === 1 ? 'ghost' : 'ghost',
          filteringTissue: 'show',
          urineFunnel: 'show',
          bloodVessels: 'ghost',
        },
        label: 'Inflammation Path View',
        reason: 'See-through capsule exposes inflamed cortex patches and the highlighted ureter tract.',
      };
  }
}
