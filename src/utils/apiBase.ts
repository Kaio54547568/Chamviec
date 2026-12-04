const PRODUCTION_API_BASE_URL = 'https://chamviec2026.vercel.app';

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
  };
}

function normalizeBaseUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\/+$/, '');
}

function readConfiguredApiBaseUrl(): string {
  try {
    // Keep direct `import.meta.env.VITE_API_BASE_URL` access so Vite statically inlines it in builds.
    return normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
  } catch {
    return '';
  }
}

export function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const cap = (window as CapacitorWindow).Capacitor;
    return Boolean(cap?.isNativePlatform?.());
  } catch {
    return false;
  }
}

export function getApiBaseUrl(): string {
  const configured = readConfiguredApiBaseUrl();
  if (configured) {
    return configured;
  }
  if (isCapacitorNative()) {
    return PRODUCTION_API_BASE_URL;
  }
  return '';
}

export function resolveApiUrl(input: string): string;
export function resolveApiUrl(input: RequestInfo | URL): RequestInfo | URL;
export function resolveApiUrl(input: RequestInfo | URL): RequestInfo | URL {
  if (typeof input === 'string') {
    if (input === '/api' || input.startsWith('/api/') || input.startsWith('/api?')) {
      const base = getApiBaseUrl();
      return base ? `${base}${input}` : input;
    }
    return input;
  }
  return input;
}
