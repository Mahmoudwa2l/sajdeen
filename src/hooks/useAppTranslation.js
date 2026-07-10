import { useTranslation } from 'react-i18next';

/**
 * useAppTranslation
 * Custom hook that wraps useTranslation and automatically
 * provides an `isRTL` boolean based on the current language.
 */
export const useAppTranslation = () => {
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  
  return { t, i18n, isRTL };
};
