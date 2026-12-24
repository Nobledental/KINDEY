import { COMPARISON_ROWS, EXPLORER_MODULES } from '../kidney/kidneyData';
import { PROCEDURES, PROCEDURE_TABS } from '../kidney/proceduresData';
import { DISEASE_CLINICAL_GUIDES } from '../kidney/clinicalGuideData';
import { matchRecommendedDoctor } from '../kidney/specialtyLogic';
import { KIDNEY_DIET_TIERS } from '../../data/kidneyDietTiers';
import { LAB_MARKER_REFERENCE, parseInrFee } from '../../demo/oneCerebroLogic';
import {
  formatLabPriceLabel,
  normalizeLabServicesRecord,
  OrganExplorerProps,
} from '../../types/organExplorer';
import type { HospitalLabService, ModuleId, SpecialtyDoctor } from '../kidney/types';

export interface OrganSeoConditionRow {
  moduleId: ModuleId;
  stage: string;
  symptoms: string;
  riskFactors: string;
  typicalCare: string;
  matchingSpecialist: string;
  labTestName: string;
  labPriceLabel: string;
}

export interface OrganSeoFaqEntry {
  category: string;
  question: string;
  answer: string;
}

const DISEASE_LAB_MARKER_MAP: Record<ModuleId, string> = {
  healthy: 'egfr',
  ckd: 'creatinine',
  stones: 'ct_kub',
  infection: 'urine_acr',
  pkd: 'usg_kub',
  glomerulo: 'urine_acr',
  aki: 'creatinine',
  rcc: 'ct_kub',
  upj: 'usg_kub',
};

function resolveLabForDisease(
  moduleId: ModuleId,
  labRecord: Record<string, HospitalLabService>,
): { name: string; priceLabel: string } {
  const key = DISEASE_LAB_MARKER_MAP[moduleId] ?? 'creatinine';
  const service = labRecord[key];
  if (!service) {
    const fallbackNames: Record<string, string> = {
      creatinine: 'Serum Creatinine',
      egfr: 'eGFR Kidney Function Panel',
      urine_acr: 'Urine Albumin / ACR',
      usg_kub: 'Ultrasound KUB',
      ct_kub: 'Non-Contrast CT KUB',
    };
    return {
      name: fallbackNames[key] ?? 'Kidney Function Test',
      priceLabel: 'Check at lab',
    };
  }
  return {
    name: service.testName,
    priceLabel: formatLabPriceLabel(service.priceInr),
  };
}

/**
 * Single-source-of-truth rows for the semantic HTML comparison table
 * (never invents missing `priceInr` values).
 */
export function buildOrganSeoConditions(
  doctors: SpecialtyDoctor[] = [],
  labServices?: OrganExplorerProps['labServices'],
): OrganSeoConditionRow[] {
  const labRecord = normalizeLabServicesRecord(labServices);
  return COMPARISON_ROWS.map((row) => {
    const guide = DISEASE_CLINICAL_GUIDES[row.moduleId];
    const { doctor: matchedDoctor } = matchRecommendedDoctor(doctors, {
      diseaseId: row.moduleId,
    });
    const lab = resolveLabForDisease(row.moduleId, labRecord);
    return {
      moduleId: row.moduleId,
      stage: row.stage,
      symptoms: row.symptoms,
      riskFactors: guide ? guide.causes.slice(0, 2).join(' ') : 'Age, family history, BP, or diabetes.',
      typicalCare: row.treatment,
      matchingSpecialist: matchedDoctor
        ? `${matchedDoctor.name} (${matchedDoctor.specialtyTag})`
        : 'Nephrologist / Urologist',
      labTestName: lab.name,
      labPriceLabel: lab.priceLabel,
    };
  });
}

/**
 * Structured Q&A covering Causes, KDIGO 2024 G-Stage × A-Stage meaning,
 * all 13 surgical/stone procedures, guideline-aligned post-care, and Indian tiered diet.
 */
export function buildOrganSeoFaqs(props: Pick<OrganExplorerProps, 'hospital' | 'reviewMeta'>): OrganSeoFaqEntry[] {
  const stoneList = PROCEDURES.filter((p) => p.tab === 'stones')
    .map((p) => `${p.title} (${p.shortName})`)
    .join(', ');
  const nephrectomyList = PROCEDURES.filter((p) => p.tab === 'nephrectomy')
    .map((p) => `${p.title} (${p.shortName})`)
    .join(', ');
  const ablationList = PROCEDURES.filter((p) => p.tab === 'ablation_recon')
    .map((p) => `${p.title} (${p.shortName})`)
    .join(', ');

  return [
    {
      category: 'Causes & Risk Factors',
      question: `What are the most common causes of kidney disease, stones, and cysts at ${props.hospital.name}?`,
      answer:
        'Chronic Kidney Disease (CKD) is most commonly linked to long-standing diabetes, high blood pressure, recurring glomerular inflammation, or inherited conditions like PKD. Kidney stones develop from low fluid intake, high dietary salt or oxalate, and concentrated urine minerals. Sudden dehydration, urinary obstruction, or unregulated NSAID painkillers can also trigger Acute Kidney Injury (AKI).',
    },
    {
      category: 'KDIGO 2024 Staging',
      question: 'What do KDIGO 2024 G-Stage (G1–G5) and A-Stage (A1–A3) mean on a kidney report?',
      answer:
        'KDIGO 2024 evaluates kidney health using two paired numbers: G-Stage measures filtering speed via eGFR — G1 (≥90), G2 (60–89), G3a (45–59), G3b (30–44), G4 (15–29), and G5 (<15 mL/min/1.73m²). A-Stage measures albumin protein leakage via Urine ACR — A1 (<30 mg/g, normal to mildly increased), A2 (30–300 mg/g, moderately increased), and A3 (>300 mg/g, severely increased). Combining both stages helps your physician tailor medicines and follow-up frequency.',
    },
    {
      category: 'Stone Procedures (5)',
      question: 'Which kidney stone procedures are explained in this 3D guide?',
      answer: `This guide walks through all 5 stone procedures in plain English: ${stoneList}. Non-invasive sound-wave breaking (ESWL) suits smaller stones, flexible laser dusting (RIRS) and ureteroscopy with JJ stent clear internal stones without skin incisions, PCNL treats large complex stones through a small flank tract, and open surgery is reserved for unusually complex anatomy.`,
    },
    {
      category: 'Nephrectomy & Transplant (5)',
      question: 'How do all 5 kidney removal and transplant procedures differ?',
      answer: `All 5 surgeries are compared step by step: ${nephrectomyList}. Partial nephrectomy removes only a localized tumor while preserving healthy kidney tissue; radical nephrectomy removes the kidney, perirenal fat inside Gerota’s fascia, and adjacent structures when needed; simple nephrectomy removes a non-functioning kidney; nephroureterectomy includes the full ureter and bladder cuff; and donor nephrectomy carefully preserves long vessels for living-donor transplantation.`,
    },
    {
      category: 'Ablation & Repair (3)',
      question: 'What do Cryoablation/RFA, Cyst Ablation, and Pyeloplasty treat?',
      answer: `Minimally invasive tissue and reconstruction options include: ${ablationList}. Cryoablation and RFA use a slender needle probe to freeze or heat small outer-pole masses, cyst unroofing drains tense symptomatic fluid pockets, and pyeloplasty widens a tight UPJ bottleneck so urine drains freely.`,
    },
    {
      category: 'Post-Care (KDIGO 2024 / AUA 2026)',
      question: 'What guideline-aligned post-care steps protect kidney recovery?',
      answer:
        'Following KDIGO 2024 and AUA 2026 guidance: stay hydrated to your doctor’s target volume, control blood pressure and HbA1c, avoid self-medicating with NSAID painkillers or unregulated herbal/heavy-metal supplements, finish culture-guided antibiotics as prescribed, and attend scheduled repeat serum creatinine, eGFR, Urine ACR, or imaging follow-ups. Seek urgent care for fever with chills, severe flank pain, inability to pass urine, or persistent vomiting.',
    },
    {
      category: 'Indian Tiered Diet Guide',
      question: 'How should diet change across prevention, CKD, and post-surgery recovery in India?',
      answer: KIDNEY_DIET_TIERS.map(
        (t) => `${t.badge} (${t.title}): ${t.dailyRule}`,
      ).join(' ') + ' Practical Indian tips include moderate home-cooked dal, curd, or paneer within protein guidance, low-sodium seasoning, and leaching chopped vegetables when potassium restriction is advised.',
    },
    {
      category: 'Medical Review',
      question: `Who reviewed this educational kidney guide for ${props.hospital.name}?`,
      answer: `This guide is reviewed by ${props.reviewMeta.reviewedByDoctor}, ${props.reviewMeta.credentials} (${props.reviewMeta.registrationNumber}), last reviewed ${props.reviewMeta.lastReviewedDate}. Educational simulations and diet guidance do not replace an in-person clinical evaluation.`,
    },
  ];
}

/**
 * Pure Schema.org JSON-LD generator (server-safe, zero DOM APIs).
 * Parent Next.js pages can call this directly inside `<head>` metadata or
 * opt-in via `<OrganExplorer emitJsonLd={true} />` to prevent duplicate warnings.
 */
export function buildOrganExplorerJsonLd(props: OrganExplorerProps) {
  const { hospital, doctors = [], reviewMeta } = props;
  const baseUrl = (props.siteUrl || `https://onecerebro.example/clinics/${hospital.slug}`).replace(/\/$/, '');
  const faqs = buildOrganSeoFaqs(props);
  const labRecord = normalizeLabServicesRecord(props.labServices);

  const reviewerEntity = {
    '@type': 'Physician',
    '@id': `${baseUrl}#reviewer`,
    name: reviewMeta.reviewedByDoctor,
    description: reviewMeta.credentials,
    identifier: reviewMeta.registrationNumber,
    medicalSpecialty: 'Nephrology',
  };

  const specialistEntities = doctors.map((doc) => ({
    '@type': 'Physician',
    '@id': `${baseUrl}#doctor-${doc.id}`,
    name: doc.name,
    description: [doc.specialtyTag, doc.credentials].filter(Boolean).join(' · '),
    ...(doc.registrationNumber ? { identifier: doc.registrationNumber } : {}),
    medicalSpecialty: doc.specialtyTag,
  }));

  const clinicEntity = {
    '@type': ['MedicalClinic', 'MedicalOrganization'],
    '@id': `${baseUrl}#clinic`,
    name: hospital.name,
    url: baseUrl,
    telephone: hospital.phone,
    ...(hospital.logoUrl ? { logo: hospital.logoUrl } : {}),
    medicalSpecialty: ['Nephrology', 'Urology'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: hospital.streetAddress || hospital.address,
      addressLocality: hospital.locality || hospital.city.split(',')[0].trim(),
      ...(hospital.region ? { addressRegion: hospital.region } : {}),
      ...(hospital.postalCode ? { postalCode: hospital.postalCode } : {}),
      addressCountry: hospital.country || 'IN',
    },
    ...(specialistEntities.length > 0 ? { physician: specialistEntities.map((p) => ({ '@id': p['@id'] })) } : {}),
  };

  const conditionEntities = COMPARISON_ROWS.map((row) => {
    const mod = EXPLORER_MODULES.find((m) => m.id === row.moduleId);
    const labKey = DISEASE_LAB_MARKER_MAP[row.moduleId];
    const lab = labRecord[labKey];
    return {
      '@type': 'MedicalCondition',
      '@id': `${baseUrl}#condition-${row.moduleId}`,
      name: row.stage,
      associatedAnatomy: { '@type': 'AnatomicalStructure', name: 'Kidney' },
      signOrSymptom: row.symptoms
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ '@type': 'MedicalSymptom', name })),
      possibleTreatment: { '@type': 'MedicalTherapy', name: row.treatment },
      ...(lab
        ? {
            typicalTest: {
              '@type': 'MedicalTest',
              name: lab.testName,
            },
          }
        : {}),
      description: mod ? mod.steps.map((s) => s.explanation).join(' ') : row.treatment,
    };
  });

  const tabMap = new Map(PROCEDURE_TABS.map((t) => [t.id, t.label]));
  const procedureEntities = PROCEDURES.map((proc) => ({
    '@type': 'MedicalProcedure',
    '@id': `${baseUrl}#procedure-${proc.id}`,
    name: proc.title,
    alternateName: proc.shortName,
    procedureType: tabMap.get(proc.tab) ?? proc.tab,
    bodyLocation: 'Kidney',
    description: `${proc.subtitle}. ${proc.steps.map((s) => s.explanation).join(' ')}`,
    offers: {
      '@type': 'Offer',
      price: String(parseInrFee(proc.startingFee)),
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: `${baseUrl}?procedure=${proc.id}`,
    },
    provider: { '@id': `${baseUrl}#clinic` },
  }));

  const webPageEntity = {
    '@type': 'MedicalWebPage',
    '@id': `${baseUrl}#webpage`,
    name: `${hospital.name} – Interactive 3D Kidney Explorer`,
    description: `Plain-English 3D kidney explorer covering 9 conditions, KDIGO 2024 staging, 13 procedures, macro/micro anatomy, and diet guidance in ${hospital.city}.`,
    url: baseUrl,
    medicalSpecialty: 'Nephrology',
    aspect: ['Diagnosis', 'Treatment', 'PatientEducation'],
    publisher: { '@id': `${baseUrl}#clinic` },
    lastReviewed: reviewMeta.lastReviewedIso || reviewMeta.lastReviewedDate,
    reviewedBy: { '@id': `${baseUrl}#reviewer` },
    about: conditionEntities.map((c) => ({ '@id': c['@id'] })),
    mainEntity: { '@id': `${baseUrl}#faq` },
  };

  const faqEntity = {
    '@type': 'FAQPage',
    '@id': `${baseUrl}#faq`,
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  const breadcrumbEntity = {
    '@type': 'BreadcrumbList',
    '@id': `${baseUrl}#breadcrumbs`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: hospital.name,
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: '3D Organ Explorer',
        item: `${baseUrl}#explorer`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Kidney Guide',
        item: `${baseUrl}#kidney-seo-guide`,
      },
    ],
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      clinicEntity,
      reviewerEntity,
      ...specialistEntities,
      webPageEntity,
      ...conditionEntities,
      ...procedureEntities,
      faqEntity,
      breadcrumbEntity,
    ],
  };
}

export { LAB_MARKER_REFERENCE };
