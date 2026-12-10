/**
 * withWidgetReloader — Expo Config Plugin
 *
 * Injects a small Swift native module (SajdeenWidgetReloader) into the iOS app
 * that exposes WidgetCenter.shared.reloadTimelines(ofKind:) to JS.
 * This lets the React Native side trigger an immediate widget refresh
 * whenever streak / prayer data is written to the App Group.
 */
const { withDangerousMod, withXcodeProject } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

// ── Swift source for the native module ──
const SWIFT_SOURCE = `
import Foundation
import WidgetKit

@objc(SajdeenWidgetReloader)
class SajdeenWidgetReloader: NSObject {

  @objc
  static func requiresMainQueueSetup() -> Bool { return false }

  /// Reload a specific widget kind (e.g. "StreakWidget")
  @objc
  func reloadTimeline(_ kind: String) {
    if #available(iOS 14.0, *) {
      WidgetCenter.shared.reloadTimelines(ofKind: kind)
    }
  }

  /// Reload all Sajdeen widgets
  @objc
  func reloadAllTimelines() {
    if #available(iOS 14.0, *) {
      WidgetCenter.shared.reloadAllTimelines()
    }
  }
}
`;

// ── Obj-C bridging file so React Native can see the Swift module ──
const OBJC_BRIDGE = `
#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(SajdeenWidgetReloader, NSObject)

RCT_EXTERN_METHOD(reloadTimeline:(NSString *)kind)
RCT_EXTERN_METHOD(reloadAllTimelines)

@end
`;

module.exports = function withWidgetReloader(config) {
  // 1. Write the files to the filesystem
  config = withDangerousMod(config, [
    'ios',
    async (config) => {
      const iosRoot = config.modRequest.platformProjectRoot;
      const projectName = config.modRequest.projectName || 'sajdeen';
      const moduleDir = path.join(iosRoot, projectName, 'WidgetReloader');

      // Create directory
      fs.mkdirSync(moduleDir, { recursive: true });

      // Write Swift file
      const swiftPath = path.join(moduleDir, 'SajdeenWidgetReloader.swift');
      fs.writeFileSync(swiftPath, SWIFT_SOURCE.trim(), 'utf8');
      console.log('[withWidgetReloader] Wrote', swiftPath);

      // Write Obj-C bridging file
      const objcPath = path.join(moduleDir, 'SajdeenWidgetReloaderBridge.m');
      fs.writeFileSync(objcPath, OBJC_BRIDGE.trim(), 'utf8');
      console.log('[withWidgetReloader] Wrote', objcPath);

      return config;
    },
  ]);

  // 2. Add the files to the Xcode project
  config = withXcodeProject(config, (config) => {
    const project = config.modResults;
    const projectName = config.modRequest.projectName || 'sajdeen';

    // File paths relative to the ios directory
    const swiftFilePath = projectName + '/WidgetReloader/SajdeenWidgetReloader.swift';
    const objcFilePath = projectName + '/WidgetReloader/SajdeenWidgetReloaderBridge.m';

    // Ensure the project target exists
    const target = project.getFirstTarget();
    if (!target) {
      console.warn('[withWidgetReloader] Could not find the first target to add files to.');
      return config;
    }

    const groupKey = project.findPBXGroupKey({ name: projectName });
    if (!groupKey) {
      console.warn(`[withWidgetReloader] Could not find PBXGroup for ${projectName}. Skipping adding source files.`);
      return config;
    }

    // Add source files to the target
    project.addSourceFile(swiftFilePath, { target: target.uuid }, groupKey);
    project.addSourceFile(objcFilePath, { target: target.uuid }, groupKey);

    console.log('[withWidgetReloader] Added files to Xcode project');

    return config;
  });

  return config;
};
