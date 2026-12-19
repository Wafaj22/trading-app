import { App, type BackButtonListenerEvent } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { StatusBar, Style } from '@capacitor/status-bar';

export const isNative = Capacitor.isNativePlatform();

/** 'ios', 'android' or 'web'. */
export const platform = Capacitor.getPlatform() as 'ios' | 'android' | 'web';

/** Status bar over the web view (safe areas pad the content), style follows the system theme. */
export async function setupNativeChrome(): Promise<void> {
  if (!isNative) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.setStyle({ style: Style.Default });
    if (Capacitor.getPlatform() === 'ios')
      await Keyboard.setAccessoryBarVisible({ isVisible: true });
  } catch {
    // Plugin missing on this platform; keep the defaults.
  }
}

/** Android hardware back button; returns a cleanup. */
export function onBackButton(handler: (event: BackButtonListenerEvent) => void): () => void {
  if (!isNative) return () => undefined;
  const listener = App.addListener('backButton', handler);
  return () => void listener.then((l) => l.remove());
}

/** Sends the app to the background (Android). */
export function minimizeApp(): void {
  void App.minimizeApp().catch(() => undefined);
}
