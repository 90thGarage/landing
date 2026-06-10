'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from 'lenis/react';
import { useEffect } from 'react';

/* ──────────────────────────────────────────────────────────────────
   SCROLL FX — CRT "power-on" scroll reveals.

   Any element tagged `data-reveal` TURNS ON in place when it enters the
   viewport — like a CRT element being energized: a couple of hard
   on/off flicker frames with the RGB channels misconverged (apple/blue
   drop-shadows, same language as the boot logo glitch and the Services
   hover), settling clean. NO movement: the user explicitly rejected
   content that slides/rises — on an old machine the image doesn't
   travel to its position, it flickers on already in place.

   Mechanism: one ScrollTrigger.batch over every [data-reveal] element.
   The animation itself is the `fxPowerOn` CSS keyframe (globals.css),
   applied per element with a staggered animation-delay;
   `animation-fill-mode: backwards` keeps it invisible during its delay.
   Initial hidden state comes from JS (not CSS) — with JS disabled or
   broken, content stays visible. `once: true` — sections don't
   re-animate when scrolling back up. Lenis drives scrolling on its own
   rAF, so we forward its scroll events to ScrollTrigger.update.

   Where NOT to put data-reveal: containers that already receive
   transforms per frame (Services stacking cards, sticky CTA stack,
   marquees, the SelectedWork carousel layers) — two writers on one
   property fight each other. Tag inner text blocks instead.
   ────────────────────────────────────────────────────────────────── */

const STAGGER_S = 0.1;

export function ScrollFX() {
  // Lenis scrolls on its own rAF — keep ScrollTrigger's measurements live.
  useLenis(() => ScrollTrigger.update());

  useEffect(() => {
    // Per gsap-react skill: register on the client only, never during SSR.
    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const powerOn = (node: HTMLElement, i: number) => {
      // Hand visibility over to the CSS power-on animation: its 0%
      // frame is opacity:0 and fill-mode:backwards covers the delay,
      // so clearing the GSAP-hidden state cannot flash the element.
      gsap.set(node, { clearProps: 'opacity,visibility' });
      node.style.animationDelay = `${i * STAGGER_S}s`;
      node.classList.add('fx-power-on');
    };

    const ctx = gsap.context(() => {
      // ── Below-the-fold blocks: power on when scrolled into view ──
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      if (targets.length) {
        // Hide only from JS so no-JS / broken-JS users still see content.
        gsap.set(targets, { autoAlpha: 0 });

        ScrollTrigger.batch(targets, {
          start: 'top 85%',
          once: true,
          onEnter: (els) =>
            els.forEach((el, i) => powerOn(el as HTMLElement, i)),
        });
      }

      // ── Hero blocks: above the fold, so scroll can't drive them. They
      // cascade off the boot loader instead — the machine turns on, then
      // the hero UI energizes block by block. BootLoader dispatches
      // b90:boot-done from its single exit (normal AND fail-safe path);
      // the timeout below covers the pathological case where the boot
      // never reports back, so the hero can never stay hidden forever. ──
      const heroTargets = gsap.utils.toArray<HTMLElement>(
        '[data-reveal-hero]',
      );
      let heroDone = false;
      let heroFallback = 0;
      const powerOnHero = () => {
        if (heroDone) return;
        heroDone = true;
        heroTargets.forEach((node, i) => powerOn(node, i));
      };
      if (heroTargets.length) {
        gsap.set(heroTargets, { autoAlpha: 0 });
        window.addEventListener('b90:boot-done', powerOnHero);
        heroFallback = window.setTimeout(powerOnHero, 9000);
      }

      // Positions depend on late layout (fonts, images, the zoomed canvas).
      // Recalculate once everything has loaded.
      const onLoad = () => ScrollTrigger.refresh();
      window.addEventListener('load', onLoad);
      return () => {
        window.removeEventListener('load', onLoad);
        window.removeEventListener('b90:boot-done', powerOnHero);
        window.clearTimeout(heroFallback);
      };
    });

    return () => ctx.revert();
  }, []);

  return null;
}
