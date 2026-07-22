/**
 * (tabs)/_layout.js
 * ─────────────────────────────────────────────────────────────
 * Native tab bar using Expo Router's NativeTabs.
 *
 * iOS 26+  → genuine Liquid Glass system tab bar
 * iOS <26  → system UITabBar
 * Android  → Material 3 bottom navigation
 *
 * SDK 54 API: imports Icon, Label from 'expo-router/unstable-native-tabs'
 * ─────────────────────────────────────────────────────────────
 */
import { NativeTabs, Icon, Label, VectorIcon } from 'expo-router/unstable-native-tabs';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme/ThemeContext';

export default function TabLayout() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const triggers = [
    {
      name: "index",
      label: t('home'),
      sf: { default: 'house', selected: 'house.fill' },
      androidSrc: {
        default: <VectorIcon family={Ionicons} name="home-outline" />,
        selected: <VectorIcon family={Ionicons} name="home" />
      }
    },
    {
      name: "duas",
      label: t('duas'),
      sf: { default: 'heart', selected: 'heart.fill' },
      androidSrc: {
        default: <VectorIcon family={Ionicons} name="heart-outline" />,
        selected: <VectorIcon family={Ionicons} name="heart" />
      }
    },
    {
      name: "quran",
      label: t('quran'),
      sf: { default: 'book', selected: 'book.fill' },
      androidSrc: {
        default: <VectorIcon family={Ionicons} name="book-outline" />,
        selected: <VectorIcon family={Ionicons} name="book" />
      }
    },
    {
      name: "prayer",
      label: t('prayer'),
      sf: { default: 'calendar', selected: 'calendar' },
      androidSrc: {
        default: <VectorIcon family={Ionicons} name="calendar-outline" />,
        selected: <VectorIcon family={Ionicons} name="calendar" />
      }
    },
    {
      name: "profile",
      label: t('profile'),
      sf: { default: 'gearshape', selected: 'gearshape.fill' },
      androidSrc: {
        default: <VectorIcon family={Ionicons} name="settings-outline" />,
        selected: <VectorIcon family={Ionicons} name="settings" />
      }
    }
  ];

  // Reverse triggers order visually for RTL layout
  const displayTriggers = isRTL ? [...triggers].reverse() : triggers;

  return (
    <NativeTabs
      key={`native-tabs-${i18n.language}`}
      tintColor={colors.primary}
      backgroundColor={colors.surface}
      disableTransparentOnScrollEdge={true}
      screenOptions={{
        headerShown: false,
      }}
    >
      {displayTriggers.map((trigger) => (
        <NativeTabs.Trigger key={trigger.name} name={trigger.name}>
          <Label>{trigger.label}</Label>
          <Icon sf={trigger.sf} androidSrc={trigger.androidSrc} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
