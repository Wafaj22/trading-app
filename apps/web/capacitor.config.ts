import type { CapacitorConfig } from '@capacitor/cli';
import { KeyboardResize } from '@capacitor/keyboard';

const config: CapacitorConfig = {
  // TODO: replace the appId before publishing, and also update the bundle ID in ios/
  // (PRODUCT_BUNDLE_IDENTIFIER in the Xcode project) and the applicationId in android/app/build.gradle.
  appId: 'com.atlas.trading',
  appName: 'Atlas',
  webDir: 'dist',
  plugins: {
    Keyboard: { resize: KeyboardResize.Native, resizeOnFullScreen: true },
  },
};

export default config;
