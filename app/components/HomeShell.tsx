'use client';

import { ReactLenis, useLenis } from 'lenis/react';
import { useEffect, type ReactNode } from 'react';
import { PixelGridBg } from './Chrome';
import { CookieBanner } from './CookieBanner';
import { LeftRail } from './HeroChrome';
import { MobileNavBar } from './MobileNavBar';
import { ScrollFX } from './ScrollFX';
import { useBeeper, type Beep } from './sound';

const VISIBLE_DESKTOP_CANVAS_WIDTH = 1136;

interface HomeShellRenderProps {
  beep: Beep;
}

interface HomeShellProps {
  children: (props: HomeShellRenderProps) => ReactNode;
  screenLabel: string;
}

function HomeShellInner({
  children,
  screenLabel,
}: HomeShellProps) {
  const beep = useBeeper(true);
  const lenis = useLenis();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    // Route links can target a section on another page. Wait for layout,
    // then position Lenis at that section instead of overwriting it with 0.
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (lenis) {
        lenis.resize();
        // Lenis includes the root scroll-padding, which reserves the top dock.
        lenis.scrollTo(target ?? 0, { immediate: true, force: true });
      } else if (target) {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [lenis]);

  return (
    <div id='site-canvas'>
      <PixelGridBg />
      <LeftRail beep={beep} />

      <main
        id='m-shell'
        data-screen-label={screenLabel}
        style={{ position: 'relative', zIndex: 2, paddingTop: 0 }}
      >
        {children({ beep })}
      </main>

      <MobileNavBar beep={beep} />
      <ScrollFX />

      <style>{`
        :root {
          --comp-zoom: min(
            calc(100vw / ${VISIBLE_DESKTOP_CANVAS_WIDTH}px),
            calc(0.5 + 50vw / ${VISIBLE_DESKTOP_CANVAS_WIDTH}px)
          );
        }
        #site-canvas {
          width: calc(100vw / var(--comp-zoom));
          zoom: var(--comp-zoom);
          position: relative;
        }
        #m-shell {
          width: 100%;
          background-image: url(/hero/texture.webp);
          background-size: 100% auto;
          background-repeat: repeat-y;
          background-position: top center;
        }

        .m-cta-footer-stack { position: relative; }
        .m-cta-footer-stack .m-cta {
          position: sticky;
          top: var(--dock-top);
          z-index: 1;
        }
        .m-cta-footer-stack .m-footer-sticky-section {
          position: sticky;
          top: var(--dock-top);
          z-index: 1;
          min-height: var(--page-screen-h);
        }
        .m-cta-footer-stack .landing-footer {
          position: relative;
          z-index: 2;
        }

        html:not(.lenis) { scroll-behavior: smooth; }
        html, body { overflow-x: clip; }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
        }

        @media (max-width: 760px) {
          :root { --comp-zoom: 1; }
          #site-canvas {
            width: auto !important;
            zoom: 1 !important;
          }
          #m-shell { width: auto !important; }
          .hc-rail { display: none !important; }
        }
      `}</style>
    </div>
  );
}

export function HomeShell(props: HomeShellProps) {
  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: true }}>
        <HomeShellInner {...props} />
        <CookieBanner />
    </ReactLenis>
  );
}
