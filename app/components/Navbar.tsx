'use client';

/* ──────────────────────────────────────────────────────────────────
   NAVBAR — logo, section links, a contact button and a theme toggle.

   Layout follows the mts.now reference (see Navbar.css). The link marks itself
   active while the section it points to is on screen.

   The theme button switches between the dark and the light theme (see theme.ts).
   ────────────────────────────────────────────────────────────────── */

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ContactButton } from './ContactButton';
import { mailtoHref } from './mailto';
import { setTheme, useTheme } from './theme';
import './Navbar.css';

const CONTACT_EMAIL = 'hello@90th.tech';
const CONTACT_SUBJECT = "I'd like to talk about a project";

const LINKS = [{ id: 'work', label: 'Work' }] as const;

export function Navbar() {
  const [active, setActive] = useState<string | null>(null);
  const theme = useTheme();

  /* mark a link active while its section covers the middle of the viewport (a
     ratio threshold would never fire for a section taller than the screen) */
  useEffect(() => {
    const targets = LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (!targets.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          setActive((cur) =>
            e.isIntersecting ? e.target.id : cur === e.target.id ? null : cur,
          );
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <header className="nav">
      <div className="nav-left">
        <Link href="/" className="nav-logo" aria-label="90th, home" />
        <nav className="nav-links" aria-label="Main">
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className="nav-link"
              aria-current={active === l.id ? 'true' : undefined}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="nav-right">
        <ContactButton className="nav-btn" href={mailtoHref(CONTACT_EMAIL, CONTACT_SUBJECT)}>
          Contact
        </ContactButton>
        <button
          type="button"
          className="nav-btn nav-theme"
          aria-label={theme === 'dark' ? 'Switch to the light theme' : 'Switch to the dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? (
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
              <circle cx="8" cy="8" r="2.8" fill="currentColor" stroke="none" />
              <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path d="M6.2 1.5a6.5 6.5 0 1 0 8.3 8.3A5.2 5.2 0 0 1 6.2 1.5Z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
