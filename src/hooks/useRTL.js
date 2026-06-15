/**
 * useRTL — single source of truth for RTL/LTR layout direction.
 *
 * ✅ Uses `useTranslation()` so components re-render when language changes.
 * ✅ Uses `I18nManager.isRTL` as the authoritative layout direction (set in i18n/index.js).
 * ✅ Provides convenience style helpers for common RTL patterns.
 *
 * Usage:
 *   const { isRTL, rtlRow, rtlText, rtlStyle, flipIcon } = useRTL();
 *   <View style={[styles.row, rtlRow]}>
 *     <Text style={[styles.label, rtlText]}>...</Text>
 *     <Ionicons name={flipIcon('chevron-forward', 'chevron-back')} />
 *   </View>
 */

import { useMemo } from 'react';
import { I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';

const RTL_LANGS = ['ar'];

export function useRTL() {
  const { i18n } = useTranslation();

  // Re-derived on every language change (useTranslation triggers re-render)
  const isRTL = RTL_LANGS.includes(i18n.language);

  // Convenience helpers — memoised so they don't create new objects every render
  const helpers = useMemo(() => ({
    /** Flip a flexDirection:'row' container for RTL */
    rtlRow:  isRTL ? { flexDirection: 'row-reverse' } : undefined,

    /** Right-align text for RTL */
    rtlText: isRTL ? { textAlign: 'right' } : undefined,

    /** Align items to end for RTL */
    rtlEnd:  isRTL ? { alignItems: 'flex-end' } : undefined,

    /** Align self to end for RTL */
    rtlSelfEnd: isRTL ? { alignSelf: 'flex-end' } : undefined,

    /**
     * Apply a style only when RTL is active.
     * Useful for conditional one-off overrides.
     *   style={[styles.base, rtlStyle({ marginRight: 10 })]}
     */
    rtlStyle: (styleObj) => isRTL ? styleObj : undefined,

    /**
     * Pick the correct icon name depending on direction.
     * flipIcon('chevron-forward', 'chevron-back') → returns 'chevron-back' in RTL
     */
    flipIcon: (ltrName, rtlName) => isRTL ? rtlName : ltrName,

    /**
     * Pick the correct value depending on direction.
     * rtlValue(10, 20) → returns 20 in RTL
     */
    rtlValue: (ltrVal, rtlVal) => isRTL ? rtlVal : ltrVal,
  }), [isRTL]);

  return {
    isRTL,
    /**
     * The current layout direction reported by I18nManager.
     * This is the "real" native direction — may differ from `isRTL` between
     * when a user switches language and when the app restarts.
     */
    nativeIsRTL: I18nManager.isRTL,
    ...helpers,
  };
}

/**
 * Styles that should ALWAYS be RTL regardless of app language.
 * Use for Arabic Quran text, Dua text, etc.
 */
export const ALWAYS_RTL = {
  textAlign: 'right',
  writingDirection: 'rtl',
};

/**
 * Styles that should ALWAYS be LTR regardless of app language.
 * Use for English translations, numbers, etc.
 */
export const ALWAYS_LTR = {
  textAlign: 'left',
  writingDirection: 'ltr',
};
