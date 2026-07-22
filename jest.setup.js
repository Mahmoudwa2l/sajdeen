jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const DummyView = React.forwardRef(({ children, simultaneousHandlers, onGestureEvent, onHandlerStateChange, activeOffsetY, activeOffsetX, failOffsetY, failOffsetX, ...props }, ref) => {
    const { View } = require('react-native');
    return React.createElement(View, { ...props, ref }, children);
  });
  return {
    __esModule: true,
    Swipeable: DummyView,
    DrawerLayout: DummyView,
    State: {
      UNDETERMINED: 0,
      FAILED: 1,
      BEGAN: 2,
      CANCELLED: 3,
      ACTIVE: 4,
      END: 5,
    },
    ScrollView: DummyView,
    Slider: DummyView,
    Switch: DummyView,
    TextInput: DummyView,
    ToolbarAndroid: DummyView,
    ViewPagerAndroid: DummyView,
    DrawerLayoutAndroid: DummyView,
    WebView: DummyView,
    NativeViewGestureHandler: DummyView,
    TapGestureHandler: DummyView,
    FlingGestureHandler: DummyView,
    ForceTouchGestureHandler: DummyView,
    LongPressGestureHandler: DummyView,
    PanGestureHandler: DummyView,
    PinchGestureHandler: DummyView,
    RotationGestureHandler: DummyView,
    RawButton: DummyView,
    BaseButton: DummyView,
    RectButton: DummyView,
    BorderlessButton: DummyView,
    FlatList: DummyView,
    gestureHandlerRootHOC: jest.fn(),
    Directions: {},
    GestureHandlerRootView: DummyView,
    default: {
      Swipeable: DummyView,
      PanGestureHandler: DummyView,
      GestureHandlerRootView: DummyView,
      ScrollView: DummyView,
    },
  };
});

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

jest.mock('@react-native-async-storage/async-storage', () => {
  return require('@react-native-async-storage/async-storage/jest/async-storage-mock');
});

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(() => Promise.resolve()),
  deleteNotificationChannelAsync: jest.fn(() => Promise.resolve()),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve()),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  cancelAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve()),
  getPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  AndroidImportance: {
    HIGH: 4,
    DEFAULT: 3,
  },
  SchedulableTriggerInputTypes: {
    DAILY: 'daily',
    WEEKLY: 'weekly',
  },
}));

jest.mock('expo-audio', () => {
  return {
    createAudioPlayer: jest.fn(() => ({
      play: jest.fn(),
      pause: jest.fn(),
      remove: jest.fn(),
      addListener: jest.fn(),
    })),
    setAudioModeAsync: jest.fn(() => Promise.resolve()),
  };
});

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  getCurrentPositionAsync: jest.fn(() => Promise.resolve({ coords: { latitude: 21.4225, longitude: 39.8262 } })),
  reverseGeocodeAsync: jest.fn(() => Promise.resolve([{ city: 'Makkah', country: 'Saudi Arabia' }])),
}));

jest.mock('expo-font', () => ({
  isLoaded: jest.fn(() => true),
  loadAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const DummyIcon = (props) => React.createElement('Icon', props);
  return {
    __esModule: true,
    Ionicons: DummyIcon,
    MaterialCommunityIcons: DummyIcon,
    Feather: DummyIcon,
    FontAwesome: DummyIcon,
    default: DummyIcon,
  };
});

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const DummyGradient = ({ children, ...props }) => React.createElement('View', props, children);
  return {
    __esModule: true,
    LinearGradient: DummyGradient,
    default: DummyGradient,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const DummyView = ({ children }) => React.createElement('View', null, children);
  return {
    __esModule: true,
    SafeAreaProvider: DummyView,
    SafeAreaView: DummyView,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    useSafeAreaFrame: () => ({ x: 0, y: 0, width: 390, height: 844 }),
  };
});

jest.mock('expo-system-ui', () => ({
  setBackgroundColorAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() })),
  useLocalSearchParams: jest.fn(() => ({})),
  useFocusEffect: jest.fn((cb) => {
    if (typeof cb === 'function') cb();
  }),
}));
