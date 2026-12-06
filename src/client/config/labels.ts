/**
 * Client runtime constants and localized UI copy dictionaries (English and Hindi).
 * Centralizes all strings, role labels, and scenario descriptions outside components.
 * Collaborators: src/client/hooks/use-locale.ts, src/client/components/*
 * Governs: ACCESSIBILITY.md › Language Parity, CODE_QUALITY.md › Constants
 */
import type { Locale, ScenarioMode, UserRole } from '../../shared/types/contracts.js';

/** Client transport and UI interaction limits. */
export const CLIENT_LIMITS = {
  REQUEST_TIMEOUT_MS: 15_000,
  MIN_WARD_NOTE_CHARS: 5,
  MAX_WARD_NOTE_CHARS: 500,
} as const;

/** Localized UI copy contract shared by English and Hindi dictionaries. */
export interface UiCopy {
  readonly brandTitle: string;
  readonly brandTagline: string;
  readonly skipToMain: string;
  readonly switchLanguageLabel: string;
  readonly statusChecking: string;
  readonly statusReady: string;
  readonly statusOffline: string;
  readonly heroHeadline: string;
  readonly heroSubhead: string;
  readonly heroCta: string;
  readonly howTitle: string;
  readonly howSteps: readonly string[];
  readonly roleLegend: string;
  readonly scenarioLegend: string;
  readonly presetLabel: string;
  readonly triageTitle: string;
  readonly triagePlaceholder: string;
  readonly triageButton: string;
  readonly triageSample: string;
  readonly triageErrorTooShort: string;
  readonly verdictHeading: string;
  readonly inventoryHeading: string;
  readonly runwayHeading: string;
  readonly redistributionHeading: string;
  readonly expiryHeading: string;
  readonly procurementHeading: string;
  readonly approveLabel: string;
  readonly dispatchLabel: string;
  readonly exportManifestLabel: string;
  readonly sourceGemini: string;
  readonly sourceFallback: string;
  readonly roleNames: Readonly<Record<UserRole, string>>;
  readonly scenarioNames: Readonly<Record<ScenarioMode, string>>;
}

const COPY_EN: UiCopy = {
  brandTitle: 'MediLoom',
  brandTagline: 'Last-Mile Medicine Supply Intelligence',
  skipToMain: 'Skip to main workspace',
  switchLanguageLabel: 'हिन्दी में देखें',
  statusChecking: 'Checking supply engine readiness...',
  statusReady: 'Supply intelligence engine ready',
  statusOffline: 'Offline deterministic mode active',
  heroHeadline: 'Prevent Essential Medicine Stockouts Before They Happen',
  heroSubhead:
    'Predict facility runway, rescue near-expiry stock, and authorize safe inter-facility transfers before patients face empty pharmacy shelves.',
  heroCta: 'Open Supply Workbench',
  howTitle: 'How MediLoom Decides',
  howSteps: [
    '1. Deterministic Forecast: computes adjusted daily burn, days of cover, and FEFO wastage exposure.',
    '2. Constrained Matching: pairs near-expiry donors to deficit facilities while preserving a 10-day safety buffer.',
    '3. Grounded Gemini Brief: explains root causes and orders priority actions without inventing numbers.',
  ],
  roleLegend: 'Operational Role',
  scenarioLegend: 'Supply Context',
  presetLabel: 'Benchmark Scenarios',
  triageTitle: 'Ward Alert Intake',
  triagePlaceholder:
    'Paste a ward note (e.g., Dengue cases doubled in ward 4, road to PHC flooded)...',
  triageButton: 'Apply Alert Context',
  triageSample: 'Try dengue flood alert',
  triageErrorTooShort: 'Please enter at least 5 characters describing the ward or supply alert.',
  verdictHeading: 'Decision Intelligence Brief',
  inventoryHeading: 'Facility Inventory & Live Runway',
  runwayHeading: '14-Day Stockout Runway Forecast',
  redistributionHeading: 'Smart Redistribution & Transfer Authorization',
  expiryHeading: 'FEFO Expiry Wastage Intelligence',
  procurementHeading: 'Net Procurement Schedule',
  approveLabel: 'Approve Transfer',
  dispatchLabel: 'Mark Dispatched',
  exportManifestLabel: 'Export Manifest',
  sourceGemini: 'Gemini 2.5 Grounded Brief',
  sourceFallback: 'Deterministic Engine Brief',
  roleNames: {
    hospital_pharmacist: 'Hospital Pharmacy Lead',
    rural_phc_officer: 'Rural PHC Officer',
    regional_coordinator: 'Regional Coordinator',
  },
  scenarioNames: {
    normal: 'Normal Operations',
    outbreak_surge: 'Outbreak Surge (+40%)',
    monsoon_disruption: 'Monsoon Disruption (2x Lead)',
    budget_constrained: 'Budget-Constrained',
  },
};

const COPY_HI: UiCopy = {
  brandTitle: 'मेडीलूम (MediLoom)',
  brandTagline: 'अंतिम-मील दवा आपूर्ति बुद्धिमत्ता',
  skipToMain: 'मुख्य कार्यक्षेत्र पर जाएं',
  switchLanguageLabel: 'Switch to English',
  statusChecking: 'आपूर्ति इंजन की स्थिति जांची जा रही है...',
  statusReady: 'आपूर्ति बुद्धिमत्ता इंजन तैयार है',
  statusOffline: 'ऑफ़लाइन नियम-आधारित मोड सक्रिय है',
  heroHeadline: 'आवश्यक दवाओं की कमी होने से पहले ही रोकें',
  heroSubhead:
    'सुविधाओं की खपत का अनुमान लगाएं, समाप्ति के करीब स्टॉक बचाएं और सुरक्षित अंतर-सुविधा स्थानांतरण को स्वीकृत करें।',
  heroCta: 'आपूर्ति कार्यक्षेत्र खोलें',
  howTitle: 'मेडीलूम निर्णय प्रक्रिया',
  howSteps: [
    '1. नियम-आधारित पूर्वानुमान: समायोजित दैनिक खपत, स्टॉक अवधि और FEFO समाप्ति जोखिम की गणना करता है।',
    '2. सुरक्षित मिलान: 10-दिन का बफर सुरक्षित रखते हुए अधिशेष को कमी वाले केंद्रों से जोड़ता है।',
    '3. जेमिनी व्याख्या: इंजन के सटीक आंकड़ों के आधार पर मूल कारण और प्राथमिकता कार्रवाई समझाता है।',
  ],
  roleLegend: 'परिचालन भूमिका',
  scenarioLegend: 'आपूर्ति परिस्थिति',
  presetLabel: 'बेंचमार्क परिदृश्य',
  triageTitle: 'वार्ड अलर्ट संदेश',
  triagePlaceholder: 'वार्ड संदेश लिखें (जैसे: डेंगू के मामले बढ़े, PHC मार्ग बाधित)...',
  triageButton: 'परिस्थिति लागू करें',
  triageSample: 'डेंगू अलर्ट उदाहरण भरें',
  triageErrorTooShort: 'कृपया कम से कम 5 अक्षरों का अलर्ट संदेश दर्ज करें।',
  verdictHeading: 'निर्णय बुद्धिमत्ता सारांश',
  inventoryHeading: 'केंद्र स्टॉक एवं लाइव अवधि',
  runwayHeading: '14-दिवसीय स्टॉक समाप्ति पूर्वानुमान',
  redistributionHeading: 'स्मार्ट पुनर्वितरण एवं स्वीकृति',
  expiryHeading: 'FEFO समाप्ति जोखिम विश्लेषण',
  procurementHeading: 'शुद्ध क्रय योजना',
  approveLabel: 'स्थानांतरण स्वीकृत करें',
  dispatchLabel: 'प्रेषित चिह्नित करें',
  exportManifestLabel: 'मैनिफेस्ट डाउनलोड करें',
  sourceGemini: 'जेमिनी 2.5 प्रमाणित सारांश',
  sourceFallback: 'नियम-आधारित इंजन सारांश',
  roleNames: {
    hospital_pharmacist: 'अस्पताल फार्मेसी प्रमुख',
    rural_phc_officer: 'ग्रामीण PHC अधिकारी',
    regional_coordinator: 'क्षेत्रीय समन्वयक',
  },
  scenarioNames: {
    normal: 'सामान्य संचालन',
    outbreak_surge: 'प्रकोप उछाल (+40%)',
    monsoon_disruption: 'मानसून बाधा (2x समय)',
    budget_constrained: 'बजट-सीमित',
  },
};

/** Localized copy lookup indexed by ISO language code. */
export const SHELL_COPY: Readonly<Record<Locale, UiCopy>> = {
  en: COPY_EN,
  hi: COPY_HI,
};
