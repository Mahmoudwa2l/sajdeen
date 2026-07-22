import { render as defaultRender } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import { TimeFormatProvider } from '../../src/utils/useTimeFormat';
import { FALLBACK_TIMES } from '../../src/utils/prayerUtils';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../src/i18n'; 

// ── Mock PrayerTimesProvider ──
// The real provider triggers Location API, reverse-geocode, and midnight
// timers — all async side-effects that cause act() warnings and timer
// conflicts in tests.  This static version provides the same context shape
// with zero side-effects.
jest.mock('../../src/utils/PrayerTimesContext', () => {
  const React = require('react');
  const { FALLBACK_TIMES } = require('../../src/utils/prayerUtils');

  const PrayerTimesContext = React.createContext({
    prayerTimes: FALLBACK_TIMES,
    locationName: 'Test City',
    loading: false,
    error: false,
  });

  const PrayerTimesProvider = ({ children }) => (
    <PrayerTimesContext.Provider
      value={{
        prayerTimes: FALLBACK_TIMES,
        locationName: 'Test City',
        loading: false,
        error: false,
      }}
    >
      {children}
    </PrayerTimesContext.Provider>
  );

  const useSharedPrayerTimes = () => React.useContext(PrayerTimesContext);

  return {
    __esModule: true,
    PrayerTimesProvider,
    default: useSharedPrayerTimes,
  };
});

const { PrayerTimesProvider } = require('../../src/utils/PrayerTimesContext');

const AllTheProviders = ({ children }) => {
  return (
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 0, height: 0 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <ThemeProvider>
        <I18nextProvider i18n={i18n}>
          <TimeFormatProvider>
            <PrayerTimesProvider>
              {children}
            </PrayerTimesProvider>
          </TimeFormatProvider>
        </I18nextProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
};

import { render as rntlRender } from '@testing-library/react-native';

const renderWithProviders = (ui, options) => {
  return rntlRender(ui, { wrapper: AllTheProviders, ...options });
};

export * from '@testing-library/react-native';
export { AllTheProviders, renderWithProviders as render, renderWithProviders };

// Dummy test to prevent Jest from failing if it picks this file up as a test suite
test('dummy test-utils', () => {});
