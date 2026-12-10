import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

import HomeScreen from '../screens/HomeScreen';
import DuaScreen from '../screens/DuaScreen';
import QuranScreen from '../screens/QuranScreen';
import PrayerScreen from '../screens/PrayerScreen';
import ProfileScreen from '../screens/ProfileScreen';

import LiquidGlassTabBar from './LiquidGlassTabBar';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  const { colors } = useTheme();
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

  return (
    <Tab.Navigator
      key={`tabs-${i18n.language}`}
      initialRouteName="Home"
      tabBar={(props) => <LiquidGlassTabBar {...props} />}
      sceneContainerStyle={{ backgroundColor: colors.background }}
      screenOptions={{
        headerShown: false,
        lazy: true,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
      }}
    >
      {screens.map((s) => (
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

