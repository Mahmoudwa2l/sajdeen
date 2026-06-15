import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { BlurView } from 'expo-blur';

import HomeScreen from '../screens/HomeScreen';
import DuaScreen from '../screens/DuaScreen';
import QuranScreen from '../screens/QuranScreen';
import PrayerScreen from '../screens/PrayerScreen';
import ProfileScreen from '../screens/ProfileScreen';

import { styles } from './BottomTabs.styles';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const screens = [
    {
      name: "Home",
      component: HomeScreen,
      options: {
        tabBarLabel: t('home'),
        tabBarIcon: ({ focused, color }) => (
          <Ionicons
            name={focused ? 'home' : 'home-outline'}
            size={22}
            color={color}
          />
        ),
      },
    },
    {
      name: "Duas",
      component: DuaScreen,
      options: {
        tabBarLabel: t('duas'),
        tabBarIcon: ({ focused, color }) => (
          <Ionicons
            name={focused ? 'heart' : 'heart-outline'}
            size={22}
            color={color}
          />
        ),
      },
    },
    {
      name: "Quran",
      component: QuranScreen,
      options: {
        tabBarLabel: t('quran'),
        tabBarIcon: ({ focused, color }) => (
          <Ionicons
            name={focused ? 'book' : 'book-outline'}
            size={22}
            color={color}
          />
        ),
      },
    },
    {
      name: "Prayer",
      component: PrayerScreen,
      options: {
        tabBarLabel: t('prayer'),
        tabBarIcon: ({ focused, color }) => (
          <Ionicons
            name={focused ? 'calendar' : 'calendar-outline'}
            size={22}
            color={color}
          />
        ),
      },
    },
    {
      name: "Profile",
      component: ProfileScreen,
      options: {
        tabBarLabel: t('profile'),
        tabBarIcon: ({ focused, color }) => (
          <Ionicons
            name={focused ? 'person' : 'person-outline'}
            size={22}
            color={color}
          />
        ),
      },
    },
  ];

  const orderedScreens = isRTL ? [...screens].reverse() : screens;

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        lazy: true,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: Platform.OS === 'ios' ? {
          position: 'absolute',
          bottom: 24,
          left: 20,
          right: 20,
          elevation: 0,
          backgroundColor: 'transparent',
          borderRadius: 30,
          height: 70,
          paddingBottom: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.15,
          shadowRadius: 20,
          borderTopWidth: 0,
        } : {
          backgroundColor: colors.tabBarBackground,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: 75,
          paddingBottom: 20,
          paddingTop: 8,
          elevation: 12,
        },
        tabBarBackground: Platform.OS === 'ios' ? () => (
          <BlurView 
            tint={isDark ? "dark" : "light"} 
            intensity={80} 
            style={{ 
              flex: 1, 
              borderRadius: 30, 
              overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.4)',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.6)'
            }} 
          />
        ) : undefined,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
          ...(Platform.OS === 'ios' && { marginBottom: 12 }),
        },
        tabBarItemStyle: {
          ...(Platform.OS === 'ios' && { paddingTop: 12 }),
        }
      }}
    >
      {orderedScreens.map((s) => (
        <Tab.Screen
          key={s.name}
          name={s.name}
          component={s.component}
          options={s.options}
        />
      ))}
    </Tab.Navigator>
  );
};

export default BottomTabs;
