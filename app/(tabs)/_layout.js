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
import React from 'react';
import { Platform } from 'react-native';
import { NativeTabs, Icon, Label, VectorIcon } from 'expo-router/unstable-native-tabs';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme/ThemeContext';

export default function TabLayout() {
  const { t, i18n } = useTranslation();
  const { colors, isDark } = useTheme();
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
      key={`native-tabs-${i18n.language}-${isDark ? 'dark' : 'light'}`}
      tintColor={isDark ? '#FFFFFF' : colors.text}
      iconColor={{
        default: colors.textSecondary || (isDark ? '#9CA3AF' : '#8E8E93'),
        selected: isDark ? '#FFFFFF' : colors.text,
      }}
      labelStyle={{
        default: {
          color: colors.textSecondary || (isDark ? '#9CA3AF' : '#8E8E93'),
          fontSize: 10,
          fontFamily: 'Cairo_600SemiBold',
        },
        selected: {
          color: isDark ? '#FFFFFF' : colors.text,
          fontSize: 10,
          fontWeight: '700',
          fontFamily: 'Cairo_700Bold',
        },
      }}
      // Floating indicator with neutral crystal glass translucency
      disableIndicator={false}
      indicatorColor={isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.07)'}
      rippleColor={isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)'}
      // Genuine iOS Liquid Glass & system blur
      blurEffect={isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterial'}
      minimizeBehavior="automatic"
      backgroundColor={Platform.OS === 'ios' ? 'transparent' : colors.surface}
      disableTransparentOnScrollEdge={true}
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
