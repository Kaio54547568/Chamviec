import { startCatalogSync } from './utils/catalog';
import { loadAdmissionFallback } from './data/admissions';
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

// Hydrate live database catalog (or dated reference snapshot) asynchronously in the background.
void startCatalogSync(loadAdmissionFallback);
