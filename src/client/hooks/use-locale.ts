/**
 * React hook managing active UI locale (English / Hindi) and document lang attribute.
 * Ensures screen readers announce localized content in the correct language.
 * Collaborators: src/client/config/labels.ts, src/shared/types/contracts.ts
 * Governs: ACCESSIBILITY.md › Language Identification
 */
import { useCallback, useEffect, useState } from 'react';
import type { Locale } from '../../shared/types/contracts.js';

/** Hook state and toggle handler for English/Hindi UI switching. */
export interface LocaleState {
  readonly locale: Locale;
  readonly toggleLocale: () => void;
}

/** Manage active UI language and synchronize document.documentElement.lang. */
export function useLocale(initial: Locale = 'en'): LocaleState {
  const [locale, setLocale] = useState<Locale>(initial);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === 'en' ? 'hi' : 'en'));
  }, []);

  return { locale, toggleLocale };
}
