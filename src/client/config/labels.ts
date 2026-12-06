/**
 * Client runtime constants and localized copy dictionaries (English and Hindi).
 * Keeps UI thresholds and accessible strings centralized outside view components.
 * Collaborators: src/client/hooks/use-locale.ts, src/client/lib/api-client.ts
 * Governs: ACCESSIBILITY.md › Language Parity, CODE_QUALITY.md › Constants
 */
import type { Locale } from '../../shared/types/contracts.js';

/** Client transport and accessibility thresholds. */
export const CLIENT_LIMITS = {
  REQUEST_TIMEOUT_MS: 15_000,
} as const;

/** Localized shell copy keyed by ISO language code. */
export interface ShellCopy {
  readonly brandTitle: string;
  readonly brandTagline: string;
  readonly skipToMain: string;
  readonly switchLanguageLabel: string;
  readonly statusChecking: string;
  readonly statusReady: string;
  readonly statusOffline: string;
  readonly heroHeadline: string;
  readonly heroSubhead: string;
}

/** English and Hindi shell copy table. */
export const SHELL_COPY: Readonly<Record<Locale, ShellCopy>> = {
  en: {
    brandTitle: 'MediLoom',
    brandTagline: 'Last-Mile Medicine Supply Intelligence',
    skipToMain: 'Skip to main workspace',
    switchLanguageLabel: 'हिन्दी में देखें',
    statusChecking: 'Checking supply engine readiness...',
    statusReady: 'Supply intelligence engine ready',
    statusOffline: 'Offline deterministic mode active',
    heroHeadline: 'Prevent Essential Medicine Stockouts Before They Happen',
    heroSubhead:
      'Predict facility runway, surface near-expiry surplus, and coordinate safe inter-facility redistribution in seconds.',
  },
  hi: {
    brandTitle: 'मेडीलूम (MediLoom)',
    brandTagline: 'अंतिम-मील दवा आपूर्ति बुद्धिमत्ता',
    skipToMain: 'मुख्य कार्यक्षेत्र पर जाएं',
    switchLanguageLabel: 'Switch to English',
    statusChecking: 'आपूर्ति इंजन की स्थिति जांची जा रही है...',
    statusReady: 'आपूर्ति बुद्धिमत्ता इंजन तैयार है',
    statusOffline: 'ऑफ़लाइन नियम-आधारित मोड सक्रिय है',
    heroHeadline: 'आवश्यक दवाओं की कमी होने से पहले ही रोकें',
    heroSubhead:
      'सुविधाओं की खपत का अनुमान लगाएं, समाप्ति के करीब स्टॉक पहचानें और सुरक्षित पुनर्वितरण की योजना बनाएं।',
  },
};
