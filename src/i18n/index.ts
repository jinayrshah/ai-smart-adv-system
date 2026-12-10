import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';

// English ships in the main bundle (it is also the fallback). Other languages are separate
// chunks, fetched only when chosen, so most visitors don't download five dictionaries.
// Strings added on 2026-12-10 in all five languages are Gemini machine translations
// (scripts/translate_locales.py), pending native-speaker review, as are Marathi and Gujarati overall.
const loaders: Record<string, () => Promise<{ default: Record<string, unknown> }>> = {
  hi: () => import('./locales/hi.json'),
  kn: () => import('./locales/kn.json'),
  te: () => import('./locales/te.json'),
  mr: () => import('./locales/mr.json'),
  gu: () => import('./locales/gu.json'),
};

export async function loadLanguage(lng: string): Promise<void> {
  const code = lng.split('-')[0];
  if (!loaders[code] || i18n.hasResourceBundle(code, 'translation')) return;
  const mod = await loaders[code]();
  i18n.addResourceBundle(code, 'translation', mod.default, true, true);
}

i18n.on('languageChanged', (lng) => {
  // bindI18nStore: 'added' below re-renders screens that painted with the English fallback.
  loadLanguage(lng).catch((err) => console.error('[i18n] could not load', lng, err));
});

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en } },
    partialBundledLanguages: true,
    fallbackLng: 'en',
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'selectedLanguage',
      caches: ['localStorage']
    },
    interpolation: {
      escapeValue: false
    },
    react: { bindI18nStore: 'added' },
  });

export default i18n;
