const GA_SCRIPT_ID = 'netgains-ga4-script';
const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/;

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let initialized = false;
let lastNavigationKey: string | null = null;

function getMeasurementId(): string | undefined {
  if (import.meta.env.MODE === 'production') {
    return import.meta.env.VITE_GA_MEASUREMENT_ID;
  }

  if (import.meta.env.MODE === 'uat') {
    return import.meta.env.VITE_UAT_GA_MEASUREMENT_ID;
  }

  return undefined;
}

function getPageLocation(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

export function initializeAnalytics(): boolean {
  if (initialized || typeof window === 'undefined') {
    return initialized;
  }

  const measurementId = getMeasurementId();
  if (!measurementId || !GA_MEASUREMENT_ID_PATTERN.test(measurementId)) {
    return false;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      window.dataLayer?.push(arguments);
    };

  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false });

  if (!document.getElementById(GA_SCRIPT_ID)) {
    const script = document.createElement('script');
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }

  initialized = true;
  return true;
}

export function trackPageView(navigationKey: string): void {
  if (!initializeAnalytics() || navigationKey === lastNavigationKey) {
    return;
  }

  lastNavigationKey = navigationKey;
  window.gtag?.('event', 'page_view', {
    page_location: getPageLocation(),
    page_path: window.location.pathname,
    page_title: document.title,
  });
}

export function trackGenerateLead(): void {
  if (!initializeAnalytics()) {
    return;
  }

  window.gtag?.('event', 'generate_lead', {
    form_name: 'contact',
    page_location: getPageLocation(),
  });
}
