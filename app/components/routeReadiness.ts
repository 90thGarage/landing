export const ROUTE_ASSET_MIN_MS = 650;
export const ROUTE_ASSET_MAX_MS = 3500;

const IMAGE_TAG = 'IMG';

function delay(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function nextPaint() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function isNearViewport(element: Element) {
  const rect = element.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight * 1.25) return false;
  const style = getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

export function waitForMediaElement(
  media: HTMLImageElement | HTMLVideoElement,
  signal?: AbortSignal,
) {
  const isImage = media.tagName === IMAGE_TAG;
  if (isImage && (media as HTMLImageElement).complete) {
    return (media as HTMLImageElement).decode?.().catch(() => {}) ?? Promise.resolve();
  }
  if (!isImage && (media as HTMLVideoElement).readyState >= 2) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const readyEvent = isImage ? 'load' : 'loadeddata';
    const finish = () => {
      media.removeEventListener(readyEvent, finish);
      media.removeEventListener('error', finish);
      signal?.removeEventListener('abort', finish);
      resolve();
    };
    media.addEventListener(readyEvent, finish, { once: true });
    media.addEventListener('error', finish, { once: true });
    signal?.addEventListener('abort', finish, { once: true });
  });
}

function waitForBackground(url: string, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    const finish = () => {
      image.onload = null;
      image.onerror = null;
      signal.removeEventListener('abort', finish);
      resolve();
    };
    image.onload = image.onerror = finish;
    signal.addEventListener('abort', finish, { once: true });
    image.src = url;
  });
}

function visibleBackgrounds(root: Document) {
  const urls = new Set<string>();
  root.querySelectorAll<HTMLElement>('main [class]').forEach((element) => {
    if (!isNearViewport(element)) return;
    const background = getComputedStyle(element).backgroundImage;
    for (const match of background.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (match[1] && !match[1].startsWith('data:')) urls.add(match[1]);
    }
  });
  return [...urls];
}

/** Wait for the committed route's above-the-fold media, never indefinitely. */
export async function waitForDestinationAssets(root: Document = document) {
  const started = performance.now();
  const controller = new AbortController();
  const media = [...root.querySelectorAll<HTMLImageElement | HTMLVideoElement>('main img, main video')]
    .filter(isNearViewport);
  const assets = [
    root.fonts?.ready ?? Promise.resolve(),
    ...media.map((element) => waitForMediaElement(element, controller.signal)),
    ...visibleBackgrounds(root).map((url) => waitForBackground(url, controller.signal)),
  ];

  await Promise.race([Promise.allSettled(assets), delay(ROUTE_ASSET_MAX_MS)]);
  controller.abort();
  const remaining = ROUTE_ASSET_MIN_MS - (performance.now() - started);
  if (remaining > 0) await delay(remaining);
  // The assets may decode on the same frame; let the finished page paint
  // behind the opaque curtain before its first spindle starts leaving.
  await nextPaint();
}
