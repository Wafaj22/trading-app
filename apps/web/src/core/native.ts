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
  setupKeyboardAvoidance();
}

/**
 * The web view does not resize for the keyboard (resize: none), so screens shrink by
 * `--keyboard-height` (see `h-screen-kb` in globals.css) and the focused field is scrolled into view.
 */
function setupKeyboardAvoidance(): void {
  const root = document.documentElement;
  void Keyboard.addListener('keyboardWillShow', ({ keyboardHeight }) =>
    root.style.setProperty('--keyboard-height', `${keyboardHeight}px`),
  );
  void Keyboard.addListener('keyboardDidShow', () => {
    const el = document.activeElement;
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  void Keyboard.addListener('keyboardWillHide', () =>
    root.style.setProperty('--keyboard-height', '0px'),
  );
}

const BROWSERS: [RegExp, string][] = [
  [/Edg(?:e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

const SYSTEMS: [RegExp, string][] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/CrOS/, 'ChromeOS'],
  [/Windows/, 'Windows'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Linux/, 'Linux'],
];

const match = (ua: string, table: [RegExp, string][]) => table.find(([re]) => re.test(ua))?.[1];

/** Friendly device name from a user agent: "Chrome on macOS", "Safari on iPhone". */
export function deviceNameFromUserAgent(userAgent: string): string {
  const browser = match(userAgent, BROWSERS);
  const system = match(userAgent, SYSTEMS);
  if (browser && system) return `${browser} on ${system}`;
  return browser ?? system ?? 'Web browser';
}

/** Device name for the native app: the system only ("iPhone", "Android"). */
export function nativeDeviceName(userAgent: string): string {
  return match(userAgent, SYSTEMS) ?? 'Phone';
}
