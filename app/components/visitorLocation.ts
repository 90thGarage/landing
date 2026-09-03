export interface VisitorLocation {
  place: string;
  countryCode: string;
  timeZone?: string;
}

function locationText(value: unknown): string {
  if (typeof value !== 'string' || value.length > 120) return '';
  const text = value.trim().replace(/\s+/g, ' ');
  return /^(unknown|n\/a|null|-)$/i.test(text) ? '' : text;
}

export function parseVisitorLocation(value: unknown): VisitorLocation | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const place = locationText(data.city) || locationText(data.region);
  const countryCode = locationText(data.country_code3).toUpperCase();
  if (!place || !/^[A-Z]{3}$/.test(countryCode) || countryCode === 'XXX') return null;

  const timeZone = locationText(data.timezone);
  try {
    if (timeZone) {
      new Intl.DateTimeFormat('en', { timeZone }).format(0);
      return { place, countryCode, timeZone };
    }
  } catch {
    // A missing/invalid timezone must not discard a valid city and country.
  }
  return { place, countryCode };
}

export function visitorLocationLabel(location: VisitorLocation): string {
  return `${location.place}, ${location.countryCode}`;
}

let pending: Promise<VisitorLocation | null> | undefined;
let expiresAt = 0;

async function requestVisitorLocation(): Promise<VisitorLocation | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    // Must run in the browser: a server lookup would locate the hosting server.
    // GeoJS receives the visitor's IP, but no cookies or referrer from this site.
    // Retain only city/region, ISO alpha-3 country and timezone, never IP/coordinates.
    // API contract: https://www.geojs.io/docs/v1/endpoints/geo/
    const response = await fetch('https://get.geojs.io/v1/ip/geo.json', {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      signal: controller.signal,
    });
    const location = response.ok ? parseVisitorLocation(await response.json()) : null;
    expiresAt = Date.now() + (location ? 10 * 60_000 : 60_000);
    return location;
  } catch {
    expiresAt = Date.now() + 60_000;
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export function loadVisitorLocation(): Promise<VisitorLocation | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  // Share the lookup across headers, Strict Mode remounts and page navigation.
  // Memory only: no cookies, localStorage, or persistence across visits.
  if (!pending || Date.now() >= expiresAt) {
    expiresAt = Infinity;
    pending = requestVisitorLocation();
  }
  return pending;
}
