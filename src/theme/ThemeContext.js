import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, themePalettes } from './colors';

const THEME_KEY = '@sajdeen_theme';
const THEME_ID_KEY = '@sajdeen_theme_id';

const ThemeContext = createContext({
  isDark: false,
  colors: lightColors,
  themeId: 'default',
  toggleTheme: () => {},
  setThemeId: () => {},
});

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [themeId, setThemeIdState] = useState('default');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedDark = await AsyncStorage.getItem(THEME_KEY);
      const savedId = await AsyncStorage.getItem(THEME_ID_KEY);
      if (savedDark !== null) {
        setIsDark(savedDark === 'dark');
      }
      if (savedId !== null) {
        setThemeIdState(savedId);
      }
    } catch (e) {
      // ignore
    }
  };

  const toggleTheme = useCallback(async () => {
    setIsDark(prev => {
      const newValue = !prev;
      AsyncStorage.setItem(THEME_KEY, newValue ? 'dark' : 'light').catch(() => {});
      return newValue;
    });
  }, []);

  const setThemeId = useCallback(async (id) => {
    setThemeIdState(id);
    try {
      await AsyncStorage.setItem(THEME_ID_KEY, id);
    } catch (e) {
      // ignore
    }
  }, []);

  /* Build final colors by merging base + theme palette overrides */
  const colors = React.useMemo(() => {
    const baseColors = isDark ? darkColors : lightColors;
    const palette = themePalettes[themeId] || themePalettes.default;
    const overrides = isDark ? (palette.dark || {}) : (palette.light || {});
    return { ...baseColors, ...overrides };
  }, [isDark, themeId]);

  /* Force the native OS appearance to match our internal state */
  useEffect(() => {
    try {
      Appearance.setColorScheme(isDark ? 'dark' : 'light');
    } catch (e) {
      // Ignore if not supported in this RN version
    }
  }, [isDark]);

  /* Update the OS-level system UI background color to prevent white flashes */
  useEffect(() => {
    try {
      const SystemUI = require('expo-system-ui');
      SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
    } catch (e) {
      // expo-system-ui might not be installed, ignore
    }
  }, [colors.background]);

  const contextValue = React.useMemo(() => ({
    isDark, colors, themeId, toggleTheme, setThemeId
  }), [isDark, colors, themeId, toggleTheme, setThemeId]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;
