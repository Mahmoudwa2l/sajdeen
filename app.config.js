const LOCATION_WHEN_IN_USE =
  'Sajdeen needs your location to calculate accurate prayer times and show the Qibla direction.';

const PHOTO_SAVE_PERMISSION =
  'Sajdeen needs permission to save verse images to your photo library.';

export default {
  name: 'Sajdeen',
  slug: 'sajdeen',
  version: '1.0.4',
  orientation: 'portrait',
  scheme: 'sajdeen',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#01776C',
  updates: {
    enabled: false,
  },
  splash: {
    image: './assets/splash-logo.png',
    resizeMode: 'contain',
    backgroundColor: '#01776C',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.mahmoudbadr.sajdeen',
    appleTeamId: process.env.APPLE_TEAM_ID || '43VJLKFZ47',
    buildNumber: '15',
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSLocationWhenInUseUsageDescription: LOCATION_WHEN_IN_USE,
      NSPhotoLibraryAddUsageDescription: PHOTO_SAVE_PERMISSION,
      UIBackgroundModes: ['audio'],
      LSApplicationQueriesSchemes: [
        'comgooglemaps',
        'waze',
        'maps',
        'instagram',
        'whatsapp',
        'twitter',
        'tg',
        'snapchat',
      ],
    },
    entitlements: {
      'com.apple.security.application-groups': ['group.com.mahmoudbadr.sajdeen'],
      'com.apple.developer.usernotifications.time-sensitive': true,
    },
    associatedDomains: [],
  },
  android: {
    package: 'com.mahmoudbadr.sajdeen',
    versionCode: 15,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#01776C',
    },
    permissions: [
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.RECEIVE_BOOT_COMPLETED',
      'android.permission.VIBRATE',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
      'android.permission.WAKE_LOCK',
      'android.permission.MODIFY_AUDIO_SETTINGS',
    ],
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-localization',
    [
      'expo-location',
      {
        locationWhenInUsePermission: LOCATION_WHEN_IN_USE,
        // Foreground-only location — avoid Android FGS location permission for store review.
        isAndroidForegroundServiceEnabled: false,
      },
    ],
    [
      'expo-notifications',
      {
        sounds: [
          './assets/sounds/azan_default.wav',
          './assets/sounds/azan_makkah.wav',
          './assets/sounds/azan_madinah.wav',
          './assets/sounds/azan_alaqsa.wav',
          './assets/sounds/azan_mishary.wav',
        ],
      },
    ],
    [
      'expo-media-library',
      {
        // Save-only — do not request full photo library read access.
        photosPermission: false,
        savePhotosPermission: PHOTO_SAVE_PERMISSION,
        granularPermissions: ['photo'],
      },
    ],
    '@bacons/apple-targets',
    'expo-font',
    'expo-asset',
    'expo-audio',
    'expo-sharing',
    'expo-status-bar',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#01776C',
        image: './assets/splash-logo.png',
        imageWidth: 220,
        resizeMode: 'contain',
        dark: {
          backgroundColor: '#01776C',
          image: './assets/splash-logo.png',
        },
      },
    ],
    'expo-secure-store',
    [
      'expo-build-properties',
      {
        ios: {
          deploymentTarget: '16.4',
          useFrameworks: 'static',
        },
        android: {
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
          enableBundleCompression: true,
          // Keep notification azans (loaded by name) + native audio / RN bridges.
          extraProguardRules: [
            '-keep class com.google.android.exoplayer2.** { *; }',
            '-keep class androidx.media3.** { *; }',
            '-keep class com.doublesymmetry.** { *; }',
            '-keep class com.swmansion.reanimated.** { *; }',
            '-keep class com.facebook.react.turbomodule.** { *; }',
            '-keepattributes *Annotation*',
          ].join('\n'),
        },
      },
    ],
    'expo-router',
    './plugins/withWidgetReloader',
    './plugins/withAndroidPrayerWidget',
    [
      '@sentry/react-native/expo',
      {
        url: 'https://de.sentry.io/',
        organization: 'sajdeen',
        project: 'sajdeen',
      },
    ],
  ],
  extra: {
    router: {},
    eas: {
      build: {
        experimental: {
          ios: {
            appExtensions: [
              {
                bundleIdentifier: 'com.mahmoudbadr.sajdeen.widget',
                targetName: 'quranwidget',
                entitlements: {
                  'com.apple.security.application-groups': [
                    'group.com.mahmoudbadr.sajdeen',
                  ],
                },
              },
            ],
          },
        },
      },
      projectId: process.env.EXPO_PROJECT_ID || 'e8122b73-696a-4fdc-9724-7a3a2269b927',
    },
    // GitHub Pages (text/html) — jsDelivr serves this file as text/plain.
    privacyPolicyUrl: 'https://mahmoudwa2l.github.io/sajdeen/privacy-policy.html',
  },
  owner: 'mahmoudwa2l',
};
