import 'react-native-gesture-handler';
import { LogBox } from 'react-native';

// Suppress known upstream TrackPlayer sleep timer native stubs warnings on iOS
LogBox.ignoreLogs([
  'The objective-c `getSleepTimerProgress',
  'The objective-c `setSleepTimer',
  'The objective-c `sleepWhenActiveTrackReachesEnd',
  'The objective-c `clearSleepTimer',
  'The `getSleepTimerProgress` JS method will not be available.',
  'The `setSleepTimer` JS method will not be available.',
  'The `sleepWhenActiveTrackReachesEnd` JS method will not be available.',
  'The `clearSleepTimer` JS method will not be available.',
  /TrackPlayerModule/,
  /SleepTimer/,
]);

// Import TrackPlayer and service handler FIRST, before registering root component
import TrackPlayer from 'react-native-track-player';
import PlaybackService from './service';

// Register background playback service BEFORE AppRegistry/registerRootComponent
// so native remote command listeners bind cleanly before React tree mounts
TrackPlayer.registerPlaybackService(() => PlaybackService);

// Import expo-router entry to boot application
import 'expo-router/entry';

