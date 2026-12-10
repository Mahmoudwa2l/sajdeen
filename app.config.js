export default {
  name: "sajdeen",
  slug: "sajdeen",
  version: "1.0.4",
  orientation: "portrait",
  scheme: "sajdeen",
  icon: "./assets/icon.png",
  userInterfaceStyle: "automatic",
  backgroundColor: "#1A9B8A",
  updates: {
    enabled: false
  },
  splash: {
    image: "./assets/splash.png",
    resizeMode: "cover",
    backgroundColor: "#1A9B8A"
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.mahmoudbadr.sajdeen",
    appleTeamId: process.env.APPLE_TEAM_ID || "43VJLKFZ47",
    buildNumber: "15",
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      UIBackgroundModes: [
        "audio"
      ],
      "LSApplicationQueriesSchemes": [
        "comgooglemaps",
        "waze",
        "maps"
      ]
    },
    entitlements: {
      "com.apple.security.application-groups": [
        "group.com.mahmoudbadr.sajdeen"
      ],
      "com.apple.developer.usernotifications.time-sensitive": true
    },
    associatedDomains: []
  },
  android: {
    package: "com.mahmoudbadr.sajdeen",
    versionCode: 15,
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#ffffff"
    },
    permissions: [
      "android.permission.ACCESS_COARSE_LOCATION",
      "android.permission.ACCESS_FINE_LOCATION",
      "android.permission.FOREGROUND_SERVICE",
      "android.permission.FOREGROUND_SERVICE_LOCATION",
      "android.permission.MODIFY_AUDIO_SETTINGS"
    ]
  },
  web: {
    favicon: "./assets/favicon.png"
  },
  plugins: [
    "expo-localization",
    [
      "expo-location",
      {
        locationWhenInUsePermission: "Sajdeen needs your location to determine the Qibla direction.",
        isAndroidForegroundServiceEnabled: true
      }
    ],
    "expo-sensors",
    [
      "expo-notifications",
      {
        sounds: [
          "./assets/sounds/azan_default.wav",
          "./assets/sounds/azan_makkah.wav",
          "./assets/sounds/azan_madinah.wav",
          "./assets/sounds/azan_alaqsa.wav",
          "./assets/sounds/azan_mishary.wav",
          "./assets/sounds/azan_nasser.wav"
        ]
      }
    ],
    "@bacons/apple-targets",
    "expo-font",
    "expo-asset",
    "expo-audio",
    "expo-sharing",
    "expo-status-bar",
    "expo-splash-screen",
    "expo-secure-store",
    [
      "expo-build-properties",
      {
        ios: {
          deploymentTarget: "16.4",
          useFrameworks: "static"
        }
      }
    ],
    "expo-router",
    "./plugins/withWidgetReloader",
    "./plugins/withAndroidPrayerWidget",
    [
      "@sentry/react-native/expo",
      {
        url: "https://de.sentry.io/",
        organization: "sajdeen",
        project: "sajdeen",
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
                bundleIdentifier: "com.mahmoudbadr.sajdeen.widget",
                targetName: "quranwidget",
                entitlements: {
                  "com.apple.security.application-groups": [
                    "group.com.mahmoudbadr.sajdeen"
                  ]
                }
              }
            ]
          }
        }
      },
      projectId: process.env.EXPO_PROJECT_ID || "e8122b73-696a-4fdc-9724-7a3a2269b927"
    }
  },
  owner: "mahmoudwa2l"
};
