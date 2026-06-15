import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager } from 'react-native';
import en from './en.json';
import ar from './ar.json';
import es from './es.json';
import fr from './fr.json';
import de from './de.json';
import ur from './ur.json';

const LANGUAGE_KEY = '@sajdeen_language';

/** Supported language codes */
export const SUPPORTED_LANGS = ['en', 'ar', 'es', 'fr', 'de', 'ur'];

/** Languages that need RTL layout */
const RTL_LANGS = ['ar'];

/**
 * Synchronously set the layout direction.
 * We disable React Native's automatic Native RTL engine to prevent double-flipping.
 * The app's UI is already fully configured to handle RTL via JS styling (`isRTL && styles.rowRTL`).
 * This enables seamless, instant language switching without requiring an app restart.
 */
export function applyRTL(langCode) {
  if (I18nManager.isRTL || I18nManager.doLeftAndRightSwapInRTL) {
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    I18nManager.swapLeftAndRightInRTL(false);
  }
}

const languageDetector = {
  type: 'languageDetector',
  async: true,
  detect: async (callback) => {
    try {
      const savedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
      if (savedLang && SUPPORTED_LANGS.includes(savedLang)) {
        // ✅ Apply RTL before React renders anything
        applyRTL(savedLang);
        callback(savedLang);
        return;
      }
    } catch (_) {
      // ignore storage errors
    }

    // Fall back to device locale
    const locales = Localization.getLocales();
    const deviceLang = locales?.[0]?.languageCode ?? 'en';
    const resolved = SUPPORTED_LANGS.includes(deviceLang) ? deviceLang : 'en';
    applyRTL(resolved);
    callback(resolved);
  },
  init: () => {},
  cacheUserLanguage: async (lng) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_KEY, lng);
    } catch (_) {
      // ignore
    }
  },
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ar: { translation: ar },
      es: { translation: es },
      fr: { translation: fr },
      de: { translation: de },
      ur: { translation: ur },
    },
    fallbackLng: 'en',
    compatibilityJSON: 'v3',
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });

export default i18n;
