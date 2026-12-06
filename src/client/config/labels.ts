/**
 * Client runtime constants and localized UI copy dictionaries (English and Hindi).
 * Centralizes all strings, role labels, and scenario descriptions outside components.
 * Collaborators: src/client/hooks/use-locale.ts, src/client/components/*, src/client/pages/*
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
  readonly switchLanguageCompact: string;
  readonly statusChecking: string;
  readonly statusReady: string;
  readonly statusOffline: string;
  readonly heroStatNumber: string;
  readonly heroStatUnit: string;
  readonly heroHeadline: string;
  readonly heroHighlight: string;
  readonly heroSubhead: string;
  readonly heroCta: string;
  readonly howTitle: string;
  readonly roleLegend: string;
  readonly scenarioLegend: string;
  readonly presetLabel: string;
  readonly triageTitle: string;
  readonly triageHint: string;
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
  readonly backToHome: string;
  readonly roleNames: Readonly<Record<UserRole, string>>;
  readonly scenarioNames: Readonly<Record<ScenarioMode, string>>;
}

const COPY_EN: UiCopy = {
  brandTitle: 'MediLoom',
  brandTagline: 'Last-Mile Medicine Supply Intelligence',
  skipToMain: 'Skip to main content',
  switchLanguageLabel: 'हिन्दी में देखें',
  switchLanguageCompact: 'हिन्दी',
  statusChecking: 'Checking engine...',
  statusReady: 'Engine ready',
  statusOffline: 'Offline rules active',
  heroStatNumber: '4',
  heroStatUnit: 'days until Facility A runs out.',
  heroHeadline: 'Prevent essential medicine stockouts',
  heroHighlight: 'before patients arrive to empty shelves.',
  heroSubhead:
    'MediLoom forecasts daily burn across connected clinics, rescues near-expiry surplus before it spoils, and generates safe inter-facility transfers and net orders.',
  heroCta: 'Launch Supply Command',
  howTitle: 'How MediLoom decides',
  roleLegend: 'Operational Role',
  scenarioLegend: 'Supply Context',
  presetLabel: 'Benchmark Scenarios',
  triageTitle: 'Ward Alert Intake',
  triageHint: 'Paste any messy ward or transport note to auto-configure role & scenario context.',
  triagePlaceholder: 'Example: Dengue cases doubled in ward 4; road to rural PHC flooded...',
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
  backToHome: 'Overview Landing',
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
  brandTitle: 'मेडीलूम',
  brandTagline: 'अंतिम-मील दवा आपूर्ति बुद्धिमत्ता',
  skipToMain: 'मुख्य सामग्री पर जाएं',
  switchLanguageLabel: 'Switch to English',
  switchLanguageCompact: 'EN',
  statusChecking: 'इंजन जांच जारी...',
  statusReady: 'आपूर्ति इंजन तैयार',
  statusOffline: 'ऑफ़लाइन नियम सक्रिय',
  heroStatNumber: '4',
  heroStatUnit: 'दिन शेष — केंद्र A में स्टॉक समाप्त होने में।',
  heroHeadline: 'आवश्यक दवाओं की कमी को रोकें',
  heroHighlight: 'मरीज़ों के खाली काउंटर पर पहुँचने से पहले।',
  heroSubhead:
    'मेडीलूम क्लीनिकों की दैनिक खपत का अनुमान लगाता है, समाप्ति के करीब अधिशेष को बचाता है और सुरक्षित अंतर-सुविधा स्थानांतरण की योजना बनाता है।',
  heroCta: 'सप्लाई कमांड खोलें',
  howTitle: 'मेडीलूम कैसे निर्णय लेता है',
  roleLegend: 'परिचालन भूमिका',
  scenarioLegend: 'आपूर्ति परिस्थिति',
  presetLabel: 'बेंचमार्क परिदृश्य',
  triageTitle: 'वार्ड अलर्ट संदेश',
  triageHint: 'भूमिका और परिस्थिति स्वतः सेट करने के लिए कोई भी वार्ड संदेश दर्ज करें।',
  triagePlaceholder: 'उदाहरण: वार्ड 4 में डेंगू के मामले बढ़े, ग्रामीण PHC मार्ग बाधित...',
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
  backToHome: 'मुख्य पृष्ठ',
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
