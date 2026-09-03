'use client';

export const GA_MEASUREMENT_ID = 'G-R32EJ8LE00';
export const CONSENT_STORAGE_KEY = 'b90-cookies';
export const CONSENT_CHANGED_EVENT = 'b90:consent-changed';

export const ANALYTICS_EVENTS = {
  CTA_CLICK: 'cta_click',
  CONTACT_INTENT: 'contact_intent',
  LANGUAGE_CHANGE: 'language_change',
  PAGE_VIEW: 'page_view',
  PROJECT_OPEN: 'project_open',
  SCROLL_DEPTH: 'scroll_depth',
  SERVICE_OPEN: 'service_open',
  WEB_VITAL: 'web_vital',
} as const;

export type AnalyticsEvent =
  (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

export interface ConsentPreferences {
  analytics: boolean;
  marketing: boolean;
}

export interface AnalyticsParams {
  [key: string]: string | number | boolean | undefined;
}

interface Gtag {
  (command: 'js', value: Date): void;
  (command: 'config', targetId: string, params?: AnalyticsParams): void;
  (command: 'event', eventName: string, params?: AnalyticsParams): void;
}

declare global {
  interface Window {
    b90GaInitialized?: boolean;
    dataLayer?: IArguments[];
    gtag?: Gtag;
  }
}

function isConsentPreferences(value: unknown): value is ConsentPreferences {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.analytics === 'boolean' &&
    typeof candidate.marketing === 'boolean'
  );
}

export function readConsent(): ConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!stored) return null;
    const parsed: unknown = JSON.parse(stored);
    return isConsentPreferences(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function announceConsent(consent: ConsentPreferences) {
  window.dispatchEvent(
    new CustomEvent<ConsentPreferences>(CONSENT_CHANGED_EVENT, {
      detail: consent,
    }),
  );
}

export function initializeGoogleAnalytics() {
  if (window.b90GaInitialized) return;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag ??= function gtag() {
    // Google requires the native Arguments object for queued gtag commands.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
  window.b90GaInitialized = true;
}

export function trackEvent(
  eventName: AnalyticsEvent,
  params: AnalyticsParams = {},
) {
  if (!readConsent()?.analytics) return;
  window.gtag?.('event', eventName, params);
}
