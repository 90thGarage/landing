'use client';

/* A heading that writes itself one character at a time, with a block cursor
   riding the last letter. The full text is laid out from the start (letters are
   hidden, not absent), so nothing reflows while it types, and a screen reader
   gets the whole sentence at once.

   trigger 'entry'  starts when the home's entrance has finished
   trigger 'view'   starts when the heading scrolls into view */

import { useEffect, useRef, type CSSProperties } from 'react';
import { useEntryPhase } from './entryStore';
import './Typewriter.css';

export function Typewriter({
  text,
  as: Tag = 'h2',
  trigger,
  speed = 42,
  className,
  style,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  trigger: 'entry' | 'view';
  /* ms per character */
  speed?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const root = useRef<HTMLHeadingElement>(null);
  const phase = useEntryPhase();
  const started = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el || started.current) return;
    if (trigger === 'entry' && phase !== 'done') return;

    const letters = Array.from(el.querySelectorAll<HTMLElement>('.tw-ch'));
    const showAll = () => letters.forEach((l) => l.classList.add('on'));
    let timer = 0;
    let io: IntersectionObserver | null = null;

    const type = () => {
      if (started.current) return;
      started.current = true;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return showAll();
      let i = 0;
      timer = window.setInterval(() => {
        letters[i - 1]?.classList.remove('tw-last');
        const l = letters[i];
        if (!l) {
          window.clearInterval(timer);
          return;
        }
        l.classList.add('on', 'tw-last');
        i += 1;
        if (i === letters.length) {
          window.clearInterval(timer);
          window.setTimeout(() => l.classList.remove('tw-last'), 700);
        }
      }, speed);
    };

    if (trigger === 'view') {
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          io?.disconnect();
          type();
        },
        { threshold: 0.6 },
      );
      io.observe(el);
    } else {
      type();
    }
    return () => {
      io?.disconnect();
      window.clearInterval(timer);
      /* strict-mode remount: let the second run start over from a clean slate */
      if (!letters.some((l) => l.classList.contains('on'))) started.current = false;
    };
  }, [trigger, phase, speed]);

  /* words stay whole across line breaks; the spaces between them are plain text */
  const words = text.split(' ');
  return (
    <Tag ref={root} className={className} style={style} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} aria-hidden>
          <span className="tw-word">
            {Array.from(w).map((c, ci) => (
              <span key={ci} className="tw-ch">
                {c}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}
