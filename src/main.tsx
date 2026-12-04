import { Capacitor } from '@capacitor/core';
import { startCatalogSync } from './utils/catalog';
import { loadAdmissionFallback } from './data/admissions';
import { initCapacitorBridge } from './utils/capacitorBridge';
import { AuthProvider } from './components/AuthContext';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { LanguageProvider } from './i18n/LanguageContext.tsx';
import './index.css';

// Mount the app immediately so first paint is never blocked by serverless/database cold starts.
createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <AuthProvider><App /></AuthProvider>
  </LanguageProvider>
);

// Initialize native Capacitor bridge (StatusBar, SplashScreen, hardware Back, external browser) on native builds.
initCapacitorBridge();

// Hydrate live database catalog (or dated reference snapshot) asynchronously in the background.
void startCatalogSync(loadAdmissionFallback);

// Register the PWA service worker only in production web browsers (skip dev HMR and Capacitor native WebView).
if (import.meta.env.PROD && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  const registerServiceWorker = () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((error) => {
      console.warn('Service worker registration failed:', error);
    });
  };

  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', registerServiceWorker, { once: true });
  }
}
