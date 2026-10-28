import Link from 'next/link';
import { ArrowOutward } from './ArrowOutward';
import { ContactButton } from './ContactButton';
import { mailtoHref } from './mailto';
import { Typewriter } from './Typewriter';
import './ContactSection.css';

/* Home closing section: the call to action and, under it, the footer. Both sit
   on the live dither background, so nothing here paints a solid panel. */

const EMAIL = 'hello@90th.tech';
const SUBJECT = 'New project inquiry — 90th';

const COLUMNS = [
  {
    title: 'Site',
    items: [
      { label: 'Work', href: '#work' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Contact',
    items: [
      { label: EMAIL, href: `mailto:${EMAIL}` },
      { label: 'Tucumán, ARG / remote' },
    ],
  },
  {
    title: 'Elsewhere',
    items: [
      { label: 'LinkedIn /company/90th-garage', href: 'https://www.linkedin.com/company/90th-garage/' },
      { label: 'Github /90thGarage', href: 'https://github.com/90thGarage' },
    ],
  },
];

export function ContactSection() {
  return (
    <section id="contact" className="ct">
      <div className="ct-main">
        <Typewriter as="h2" trigger="view" className="ct-title" text="Your website could be next." />
        <ContactButton className="ct-btn" href={mailtoHref(EMAIL, SUBJECT)}>
          <span className="ct-btn-label">Let&apos;s build yours</span>
          <span className="ct-btn-icon" aria-hidden>
            <ArrowOutward size={24} />
          </span>
        </ContactButton>
      </div>

      <footer className="ct-footer">
        <div className="ct-cols">
          <div className="ct-brand">
            {/* the navbar's logo, same class and colour */}
            <Link href="/" className="nav-logo" aria-label="90th, home" />
            <p>Property of 90th Garage / all actions recorded.</p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title} className="ct-col">
              <h3>{col.title}</h3>
              <ul>
                {col.items.map((it) => (
                  <li key={it.label}>
                    {it.href ? (
                      <a
                        href={it.href}
                        {...(it.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {it.label}
                      </a>
                    ) : (
                      it.label
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="ct-legal">
          <span>© 2026 all assumptions challenged.</span>
          <span>Built by 90th / 2026</span>
        </div>
      </footer>
    </section>
  );
}
