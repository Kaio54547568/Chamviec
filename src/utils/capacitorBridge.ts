import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

const BRAND_STATUS_BAR_COLOR = '#0F766E';

let bridgeInitialized = false;

export function isNativeCapacitorApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function initCapacitorBridge(): void {
  if (bridgeInitialized || typeof window === 'undefined' || !Capacitor.isNativePlatform()) {
    return;
  }
  bridgeInitialized = true;

  document.documentElement.classList.add('capacitor-native');
  document.documentElement.dataset.capacitorPlatform = Capacitor.getPlatform();

  // Configure native status bar to match CHẠM VIỆC branding without overlapping WebView content.
  void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
  void StatusBar.setBackgroundColor({ color: BRAND_STATUS_BAR_COLOR }).catch(() => {});
  void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});

  // Hide the native splash screen cleanly once the first React frame has painted.
  const hideSplash = () => {
    void SplashScreen.hide({ fadeOutDuration: 200 }).catch(() => {});
  };
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(hideSplash);
    });
  } else {
    hideSplash();
  }

  // Handle Android hardware Back button cooperatively with App.tsx via cancelable `chamviec:back`.
  void App.addListener('backButton', ({ canGoBack }) => {
    const backEvent = new CustomEvent('chamviec:back', { cancelable: true });
    window.dispatchEvent(backEvent);
    if (backEvent.defaultPrevented) {
      return;
    }

    const shouldHistoryBack =
      typeof canGoBack === 'boolean'
        ? canGoBack && window.history.length > 1
        : window.history.length > 1;
    if (shouldHistoryBack) {
      window.history.back();
      return;
    }

    void App.exitApp().catch(() => {});
  }).catch(() => {});

  // Open external target="_blank" links via Android Custom Tabs (@capacitor/browser)
  // while leaving internal routes, mailto/tel links, and embedded YouTube iframes untouched.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!anchor) {
      return;
    }

    const rawHref = anchor.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
      return;
    }

    const isExternalTarget =
      anchor.target === '_blank' || anchor.rel.split(/\s+/).includes('external');
    if (!isExternalTarget) {
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }

    if (
      (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') ||
      parsedUrl.origin === window.location.origin
    ) {
      return;
    }

    event.preventDefault();
    void Browser.open({
      url: parsedUrl.href,
      toolbarColor: BRAND_STATUS_BAR_COLOR,
    }).catch(() => {
      window.open(parsedUrl.href, '_blank', 'noopener,noreferrer');
    });
  });
}
