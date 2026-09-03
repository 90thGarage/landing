'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useReportWebVitals } from 'next/web-vitals';
import { useLang } from './i18n';
import {
  ANALYTICS_EVENTS,
  CONSENT_CHANGED_EVENT,
  GA_MEASUREMENT_ID,
  initializeGoogleAnalytics,
  readConsent,
  trackEvent,
} from './analytics';

const SCROLL_THRESHOLDS = [25, 50, 75, 90] as const;

function reportWebVital(metric: Parameters<Parameters<typeof useReportWebVitals>[0]>[0]) {
  trackEvent(ANALYTICS_EVENTS.WEB_VITAL, {
    metric_id: metric.id,
    metric_name: metric.name,
    metric_rating: metric.rating,
    metric_value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
    non_interaction: true,
  });
}

function conciseLabel(link: HTMLAnchorElement) {
  return (link.getAttribute('aria-label') ?? link.textContent ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

export function GoogleAnalytics() {
  const pathname = usePathname();
  const { lang } = useLang();
  const previousLang = useRef(lang);
  const reachedDepths = useRef(new Set<number>());
  const [enabled, setEnabled] = useState(false);

  useReportWebVitals(reportWebVital);

  useEffect(() => {
    const syncConsent = () => {
      const allowed =
        process.env.NODE_ENV === 'production' &&
        Boolean(readConsent()?.analytics);
      if (allowed) initializeGoogleAnalytics();
      setEnabled(allowed);
    };
    syncConsent();
    window.addEventListener(CONSENT_CHANGED_EVENT, syncConsent);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, syncConsent);
  }, []);

  useEffect(() => {
    if (previousLang.current !== lang) {
      trackEvent(ANALYTICS_EVENTS.LANGUAGE_CHANGE, {
        language: lang.toLowerCase(),
        page_path: pathname,
      });
      previousLang.current = lang;
    }
  }, [lang, pathname]);

  useEffect(() => {
    if (!enabled) return;
    trackEvent(ANALYTICS_EVENTS.PAGE_VIEW, {
      page_location: window.location.href,
      page_path: pathname,
      page_title: document.title,
    });
  }, [enabled, pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>('a[href]');
      if (!link) return;

      const rawHref = link.getAttribute('href') ?? '';
      const label = conciseLabel(link);
      const common = { link_text: label, page_path: window.location.pathname };

      if (link.classList.contains('brutal-btn')) {
        trackEvent(ANALYTICS_EVENTS.CTA_CLICK, {
          ...common,
          link_url: rawHref,
        });
      }
      if (rawHref.startsWith('mailto:')) {
        trackEvent(ANALYTICS_EVENTS.CONTACT_INTENT, {
          ...common,
          contact_method: 'email',
        });
      }

      const url = new URL(rawHref, window.location.origin);
      const project = url.pathname.match(/^\/proyectos\/([^/]+)$/);
      if (project) {
        trackEvent(ANALYTICS_EVENTS.PROJECT_OPEN, {
          ...common,
          project_slug: project[1],
        });
      } else if (url.pathname === '/web' || url.pathname === '/producto') {
        trackEvent(ANALYTICS_EVENTS.SERVICE_OPEN, {
          ...common,
          service: url.pathname.slice(1),
        });
      }
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    reachedDepths.current.clear();
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const depth = Math.round((window.scrollY / scrollable) * 100);
      for (const threshold of SCROLL_THRESHOLDS) {
        if (depth < threshold || reachedDepths.current.has(threshold)) continue;
        reachedDepths.current.add(threshold);
        trackEvent(ANALYTICS_EVENTS.SCROLL_DEPTH, {
          page_path: window.location.pathname,
          percent_scrolled: threshold,
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  if (!enabled) return null;

  return (
    <Script
      id='google-analytics'
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      strategy='afterInteractive'
    />
  );
}
