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

export default function TabLayout() {
  const { t } = useTranslation();

  return (
    <NativeTabs
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* ── Home ── */}
      <NativeTabs.Trigger name="index">
        <Label>{t('home')}</Label>
        <Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          androidSrc={{
            default: <VectorIcon family={Ionicons} name="home-outline" />,
            selected: <VectorIcon family={Ionicons} name="home" />
          }}
        />
      </NativeTabs.Trigger>

      {/* ── Duas ── */}
      <NativeTabs.Trigger name="duas">
        <Label>{t('duas')}</Label>
        <Icon
          sf={{ default: 'heart', selected: 'heart.fill' }}
          androidSrc={{
            default: <VectorIcon family={Ionicons} name="heart-outline" />,
            selected: <VectorIcon family={Ionicons} name="heart" />
          }}
        />
      </NativeTabs.Trigger>

      {/* ── Quran ── */}
      <NativeTabs.Trigger name="quran">
        <Label>{t('quran')}</Label>
        <Icon
          sf={{ default: 'book', selected: 'book.fill' }}
          androidSrc={{
            default: <VectorIcon family={Ionicons} name="book-outline" />,
            selected: <VectorIcon family={Ionicons} name="book" />
          }}
        />
      </NativeTabs.Trigger>

      {/* ── Prayer ── */}
      <NativeTabs.Trigger name="prayer">
        <Label>{t('prayer')}</Label>
        <Icon
          sf={{ default: 'calendar', selected: 'calendar' }}
          androidSrc={{
            default: <VectorIcon family={Ionicons} name="calendar-outline" />,
            selected: <VectorIcon family={Ionicons} name="calendar" />
          }}
        />
      </NativeTabs.Trigger>

      {/* ── Profile ── */}
      <NativeTabs.Trigger name="profile">
        <Label>{t('profile')}</Label>
        <Icon
          sf={{ default: 'person', selected: 'person.fill' }}
          androidSrc={{
            default: <VectorIcon family={Ionicons} name="person-outline" />,
            selected: <VectorIcon family={Ionicons} name="person" />
          }}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
