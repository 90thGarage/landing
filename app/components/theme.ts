'use client';

/* The site's light / dark theme. The choice lives on <html data-theme>, which the
   inline script in layout.tsx sets before the first paint (what the visitor
   picked last time, else dark: the system's setting is ignored on purpose). Colours follow from CSS; the
   WebGL pieces listen here and swap their palettes. */

import { useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'b90:theme';
const EVENT = 'theme:change';

export function getTheme(): Theme {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* it simply will not be remembered */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function onThemeChange(callback: (theme: Theme) => void) {
  const handler = () => callback(getTheme());
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

const subscribe = (cb: () => void) => onThemeChange(cb);

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => 'dark');
}
