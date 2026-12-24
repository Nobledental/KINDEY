import type { HospitalLabService, SpecialtyDoctor } from '../components/kidney';

export interface ClinicConfig {
  hospitalName: string;
  city: string;
  district: string;
  address: string;
  streetAddress: string;
  locality: string;
  region: string;
  postalCode: string;
  country: string;
  phone: string;
  phoneHref: string;
  hours: string;
  doctorName: string;
  doctorCredentials: string;
  registrationNumber: string;
  lastReviewedDate: string;
  lastReviewedIso: string;
  isVerified: boolean;
  siteUrl: string;
  currencySymbol: string;
  currencyCode: string;
}

export const DEFAULT_CLINIC_CONFIG: ClinicConfig = {
  hospitalName: 'Clearwater Kidney Care',
  city: 'Bengaluru, India',
  district: 'Indiranagar Medical Corridor',
  address: '100 Feet Road, Indiranagar, Bengaluru, KA 560038',
  streetAddress: '100 Feet Road, HAL 2nd Stage, Indiranagar',
  locality: 'Bengaluru',
  region: 'KA',
  postalCode: '560038',
  country: 'IN',
  phone: '+91 80 4512 8890',
  phoneHref: 'tel:+918045128890',
  hours: 'Mon–Sat 9:00 AM – 7:00 PM · Sun 10:00 AM – 1:00 PM',
  doctorName: 'Dr. Ananya Rao, MD, DM (Nephrology)',
  doctorCredentials: 'Senior Consultant Nephrologist & Transplant Physician',
  registrationNumber: 'KMC Reg. #98421',
  lastReviewedDate: 'March 2026',
  lastReviewedIso: '2026-03-15',
  isVerified: true,
  siteUrl: 'https://clearwaterkidney.example',
  currencySymbol: '₹',
  currencyCode: 'INR',
};

export const SEO_META = {
  title: 'Clearwater Kidney Care – 3D Kidney Explorer India',
  description:
    'Explore 9 kidney conditions in interactive 3D including CKD, stones, PKD, infection, tumor, and UPJ care reviewed by Dr. Ananya Rao in Bengaluru.',
};

export function resolveClinicConfig(overrides?: Partial<ClinicConfig>): ClinicConfig {
  if (!overrides) return DEFAULT_CLINIC_CONFIG;
  return {
    ...DEFAULT_CLINIC_CONFIG,
    ...overrides,
  };
}

export const CLEARWATER_DOCTORS: SpecialtyDoctor[] = [
  {
    id: 'dr-ananya-rao',
    name: 'Dr. Ananya Rao',
    credentials: 'MD, DM (Nephrology)',
    registrationNumber: 'KMC Reg. #98421',
    specialtyTag: 'Nephrologist',
    opdTimings: 'Mon–Sat · 9:30 AM – 1:30 PM',
    handledDiseases: ['healthy', 'ckd', 'infection', 'pkd', 'glomerulo', 'aki'],
    handledProcedures: [],
    handledLabs: ['creatinine', 'egfr', 'hba1c', 'urine_acr', 'blood_pressure', 'urine_culture'],
  },
  {
    id: 'dr-rohan-kulkarni',
    name: 'Dr. Rohan Kulkarni',
    credentials: 'MS, MCh (Urology)',
    registrationNumber: 'KMC Reg. #74210',
    specialtyTag: 'Urologist & Endourologist',
    opdTimings: 'Mon–Sat · 2:00 PM – 6:30 PM',
    handledDiseases: ['stones', 'upj'],
    handledProcedures: [
      'rirs',
      'ureteroscopy_stent',
      'eswl',
      'pcnl',
      'open_stone',
      'cyst_ablation',
      'pyeloplasty',
    ],
    handledLabs: ['usg_kub', 'ct_kub'],
  },
  {
    id: 'dr-meera-deshmukh',
    name: 'Dr. Meera Deshmukh',
    credentials: 'MS, MCh (Uro-Oncology)',
    registrationNumber: 'KMC Reg. #81904',
    specialtyTag: 'Uro-Oncologist',
    opdTimings: 'Tue, Thu, Sat · 10:00 AM – 4:00 PM',
    handledDiseases: ['rcc'],
    handledProcedures: [
      'partial_nephrectomy',
      'radical_nephrectomy',
      'simple_nephrectomy',
      'nephroureterectomy',
      'ablation',
    ],
    handledLabs: ['mri'],
  },
  {
    id: 'dr-arvind-menon',
    name: 'Dr. Arvind Menon',
    credentials: 'MS, MCh (Renal Transplant)',
    registrationNumber: 'KMC Reg. #63518',
    specialtyTag: 'Transplant Surgeon',
    opdTimings: 'Mon, Wed, Fri · 11:00 AM – 5:00 PM',
    handledDiseases: [],
    handledProcedures: ['donor_nephrectomy'],
    handledLabs: [],
  },
];

export const CLEARWATER_LAB_SERVICES: Record<string, HospitalLabService> = {
  creatinine: {
    id: 'lab-creatinine',
    testName: 'Serum Creatinine',
    priceInr: 250,
    sampleType: 'Blood',
    reportTime: 'Same day',
    isHomeCollectionAvailable: true,
  },
  egfr: {
    id: 'lab-egfr',
    testName: 'eGFR Kidney Function Panel',
    sampleType: 'Blood',
    reportTime: 'Same day',
    isHomeCollectionAvailable: true,
  },
  hba1c: {
    id: 'lab-hba1c',
    testName: 'HbA1c (3-Month Sugar)',
    priceInr: 450,
    sampleType: 'Blood',
    reportTime: '24 hrs',
    isHomeCollectionAvailable: true,
  },
  urine_acr: {
    id: 'lab-urine-acr',
    testName: 'Urine Albumin-to-Creatinine Ratio',
    priceInr: 650,
    sampleType: 'Spot urine',
    reportTime: '24 hrs',
    isHomeCollectionAvailable: true,
  },
  usg_kub: {
    id: 'img-usg-kub',
    testName: 'Ultrasound KUB Scan',
    priceInr: 1200,
    sampleType: 'Imaging',
    reportTime: 'Same day',
    isHomeCollectionAvailable: false,
  },
  ct_kub: {
    id: 'img-ct-kub',
    testName: 'Non-Contrast CT KUB',
    priceInr: 3800,
    sampleType: 'Imaging',
    reportTime: 'Same day',
    isHomeCollectionAvailable: false,
  },
};
