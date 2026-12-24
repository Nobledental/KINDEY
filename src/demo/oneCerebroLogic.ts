import {
  COMPARISON_ROWS,
  EXPLORER_MODULES,
  FAQ_ITEMS,
  FaqItem,
  ModuleId,
  PROCEDURE_TABS,
  PROCEDURES,
  ProcedureConfig,
  ProcedureId,
  ProcedureTabId,
} from '../components/kidney';
import {
  ClinicConfig,
  DEFAULT_CLINIC_CONFIG,
  SEO_META,
} from './clearwaterConfig';

export interface LabMarkerReference {
  id: 'creatinine' | 'egfr' | 'hba1c' | 'bloodPressure' | 'proteinuria';
  name: string;
  unitOrScale: string;
  normalRange: string;
  riskRange: string;
  kidneyEffect: string;
}

export interface ProcedureComparisonRow {
  id: ProcedureId;
  tab: ProcedureTabId;
  tabLabel: string;
  title: string;
  shortName: string;
  subtitle: string;
  summary: string;
  startingFee: string;
  numericFeeInr: number;
  baseModuleId: ModuleId;
}

export const LAB_MARKER_REFERENCE: LabMarkerReference[] = [
  {
    id: 'creatinine',
    name: 'Serum Creatinine',
    unitOrScale: '0.6 – 6.0 mg/dL',
    normalRange: '0.6 – 1.3 mg/dL',
    riskRange: '> 1.3 mg/dL',
    kidneyEffect:
      'Higher waste levels dim renal blood-flow pulses and shift the cortex filtering zone paler to show reduced clearance.',
  },
  {
    id: 'egfr',
    name: 'eGFR (Filtering Rate)',
    unitOrScale: '10 – 120 mL/min/1.73m²',
    normalRange: '≥ 90 mL/min/1.73m² (Stage 1)',
    riskRange: '< 60 mL/min/1.73m² (Stage 3–5)',
    kidneyEffect:
      'Automatically classifies estimated kidney function from CKD Stage 1 (G1) through Stage 5 (G5) for clear care planning.',
  },
  {
    id: 'hba1c',
    name: 'Blood Sugar (HbA1c)',
    unitOrScale: 'Normal / Prediabetes / Diabetes',
    normalRange: '< 5.7%',
    riskRange: '5.7 – 6.4% or ≥ 6.5%',
    kidneyEffect:
      'Elevated long-term sugar highlights microvascular stress specks along tiny cortex capillaries.',
  },
  {
    id: 'bloodPressure',
    name: 'Blood Pressure',
    unitOrScale: '120/80 / Elevated / ≥ 140/90 mmHg',
    normalRange: '< 120/80 mmHg',
    riskRange: '≥ 130/80 – ≥ 140/90 mmHg',
    kidneyEffect:
      'Higher systemic pressure speeds up and intensifies systolic tension rings traveling inside the renal artery.',
  },
  {
    id: 'proteinuria',
    name: 'Urine Protein / ACR',
    unitOrScale: 'Normal vs. Elevated / Foamy',
    normalRange: '< 30 mg/g (Normal)',
    riskRange: '≥ 30 mg/g (Elevated / Foamy)',
    kidneyEffect:
      'Micro-leak particles drift from the medulla pyramids into the renal pelvis to show protein slipping past stressed filters.',
  },
];

export function parseInrFee(feeLabel: string): number {
  const digits = feeLabel.replace(/[^0-9]/g, '');
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function buildProcedureComparisonRows(): ProcedureComparisonRow[] {
  const tabMap = new Map(PROCEDURE_TABS.map((t) => [t.id, t.label]));
  return PROCEDURES.map((proc: ProcedureConfig) => ({
    id: proc.id,
    tab: proc.tab,
    tabLabel: tabMap.get(proc.tab) ?? proc.tab,
    title: proc.title,
    shortName: proc.shortName,
    subtitle: proc.subtitle,
    summary: proc.steps.map((s) => s.title).join(' → '),
    startingFee: proc.startingFee,
    numericFeeInr: parseInrFee(proc.startingFee),
    baseModuleId: proc.baseModuleId,
  }));
}

export function buildDynamicComparisonData() {
  return {
    diseases: COMPARISON_ROWS.map((row) => {
      const mod = EXPLORER_MODULES.find((m) => m.id === row.moduleId);
      return {
        ...row,
        numericFeeInr: parseInrFee(row.startingFee),
        stepSummary: mod ? mod.steps.map((s) => s.title).join(' → ') : '',
      };
    }),
    labMarkers: LAB_MARKER_REFERENCE,
    procedures: buildProcedureComparisonRows(),
  };
}

export function buildDynamicFaqItems(clinic: ClinicConfig = DEFAULT_CLINIC_CONFIG): FaqItem[] {
  const baseFaqs: FaqItem[] = FAQ_ITEMS.map((item) =>
    item.question.toLowerCase().includes('first kidney specialist visit')
      ? {
          question: `What should I bring to my first visit with ${clinic.doctorName}?`,
          answer: item.answer,
        }
      : item,
  );

  const stoneProcs = PROCEDURES.filter((p) => p.tab === 'stones')
    .map((p) => `${p.shortName} (${p.startingFee})`)
    .join(', ');
  const nephrectomyProcs = PROCEDURES.filter((p) => p.tab === 'nephrectomy')
    .map((p) => `${p.shortName} (${p.startingFee})`)
    .join(', ');
  const ablationProcs = PROCEDURES.filter((p) => p.tab === 'ablation_recon')
    .map((p) => `${p.shortName} (${p.startingFee})`)
    .join(', ');

  const dynamicFaqs: FaqItem[] = [
    {
      question: `Which 9 kidney conditions can I explore in 3D at ${clinic.hospitalName}?`,
      answer: `You can compare ${COMPARISON_ROWS.map((r) => `${r.stage} (${r.startingFee})`).join('; ')}. Every condition includes a 4-step plain-English walkthrough reviewed for everyday clarity.`,
    },
    {
      question: 'Which 5 lab markers affect kidney health and the 3D simulator?',
      answer: `The interactive guide covers ${LAB_MARKER_REFERENCE.map((m) => `${m.name} (normal: ${m.normalRange})`).join(', ')}. Simulated lab changes are purely educational and do not replace a doctor-ordered blood or urine report.`,
    },
    {
      question: 'What kidney stone treatment procedures are offered?',
      answer: `Stone care options include ${stoneProcs}. Your specialist selects the gentlest approach based on stone size, hardness, and exact position inside the pelvis or ureter.`,
    },
    {
      question: 'What is the difference between partial, radical, simple, nephroureterectomy, and donor nephrectomy?',
      answer: `These 5 surgical options are ${nephrectomyProcs}. Partial nephrectomy preserves healthy kidney tissue around a small mass, while donor nephrectomy preserves a healthy kidney with long vessels and ureter for transplant.`,
    },
    {
      question: 'How do Cryoablation, RFA, cyst unroofing, and pyeloplasty work?',
      answer: `Minimally invasive tissue and reconstruction options include ${ablationProcs}. Cryoablation uses a pulsing icy-blue freeze zone, RFA uses warm-amber heat, cyst unroofing drains tense fluid pockets, and pyeloplasty widens a tight UPJ drainage junction.`,
    },
  ];

  return [...baseFaqs, ...dynamicFaqs];
}

export function buildOneCerebroJsonLd(clinic: ClinicConfig = DEFAULT_CLINIC_CONFIG) {
  const dynamicFaqs = buildDynamicFaqItems(clinic);
  const clinicEntity = {
    '@type': 'MedicalClinic',
    '@id': `${clinic.siteUrl}#clinic`,
    name: clinic.hospitalName,
    url: clinic.siteUrl,
    telephone: clinic.phone,
    medicalSpecialty: 'Nephrology',
    address: {
      '@type': 'PostalAddress',
      streetAddress: clinic.streetAddress,
      addressLocality: clinic.locality,
      addressRegion: clinic.region,
      postalCode: clinic.postalCode,
      addressCountry: clinic.country,
    },
    openingHours: ['Mo-Sa 09:00-19:00', 'Su 10:00-13:00'],
    ...(clinic.isVerified
      ? {
          physician: {
            '@type': 'Physician',
            name: clinic.doctorName,
            medicalSpecialty: 'Nephrology',
            description: clinic.doctorCredentials,
            identifier: clinic.registrationNumber,
          },
        }
      : {}),
  };

  const conditionEntities = COMPARISON_ROWS.map((row) => {
    const mod = EXPLORER_MODULES.find((m) => m.id === row.moduleId);
    return {
      '@type': 'MedicalCondition',
      '@id': `${clinic.siteUrl}#condition-${row.moduleId}`,
      name: row.stage,
      associatedAnatomy: {
        '@type': 'AnatomicalStructure',
        name: 'Kidney',
      },
      signOrSymptom: row.symptoms
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => ({ '@type': 'MedicalSymptom', name: s })),
      possibleTreatment: {
        '@type': 'MedicalTherapy',
        name: row.treatment,
      },
      description: mod ? mod.steps.map((s) => s.explanation).join(' ') : row.treatment,
    };
  });

  const procedureEntities = PROCEDURES.map((proc) => ({
    '@type': 'MedicalProcedure',
    '@id': `${clinic.siteUrl}#procedure-${proc.id}`,
    name: proc.title,
    alternateName: proc.shortName,
    description: `${proc.subtitle}. ${proc.steps.map((s) => s.explanation).join(' ')}`,
    procedureType:
      proc.tab === 'stones'
        ? 'MinimallyInvasiveStoneProcedure'
        : proc.tab === 'nephrectomy'
          ? 'SurgicalProcedure'
          : 'AblationAndReconstructionProcedure',
    bodyLocation: 'Kidney',
    offers: {
      '@type': 'Offer',
      price: String(parseInrFee(proc.startingFee)),
      priceCurrency: clinic.currencyCode,
      availability: 'https://schema.org/InStock',
      url: `${clinic.siteUrl}?procedure=${proc.id}`,
    },
    provider: { '@id': `${clinic.siteUrl}#clinic` },
  }));

  const webPageEntity = {
    '@type': 'MedicalWebPage',
    '@id': `${clinic.siteUrl}#webpage`,
    name: `${clinic.hospitalName} – Interactive 3D Kidney Explorer`,
    description: SEO_META.description,
    url: clinic.siteUrl,
    medicalSpecialty: 'Nephrology',
    aspect: ['Diagnosis', 'Treatment', 'PatientEducation'],
    publisher: { '@id': `${clinic.siteUrl}#clinic` },
    ...(clinic.isVerified
      ? {
          lastReviewed: clinic.lastReviewedIso,
          reviewedBy: {
            '@type': 'Physician',
            name: clinic.doctorName,
            description: clinic.doctorCredentials,
            identifier: clinic.registrationNumber,
          },
        }
      : {}),
    about: conditionEntities.map((c) => ({ '@id': c['@id'] })),
    mainEntity: { '@id': `${clinic.siteUrl}#faq` },
  };

  const faqEntity = {
    '@type': 'FAQPage',
    '@id': `${clinic.siteUrl}#faq`,
    mainEntity: dynamicFaqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      clinicEntity,
      webPageEntity,
      ...conditionEntities,
      ...procedureEntities,
      faqEntity,
    ],
  };
}
