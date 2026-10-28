'use client';

/* ──────────────────────────────────────────────────────────────────
   CONTACT MODAL — the "quick project inquiry": two questions and an email.
   Looks like a survey, is the contact form. The answers go to /api/contact,
   which mails them to the studio.
   ────────────────────────────────────────────────────────────────── */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowOutward } from './ArrowOutward';
import { CONTACT_PROJECTS, CONTACT_TIMINGS } from './contactOptions';
import { CONTACT_OPEN_EVENT } from './contactEvents';
import './Navbar.css';
import './ContactModal.css';

const STEPS = 3;
type Status = 'idle' | 'sending' | 'sent' | 'error';

export function ContactModal() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [project, setProject] = useState('');
  const [timing, setTiming] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState(''); /* honeypot */
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = () => {
      opener.current = document.activeElement;
      setStep(0);
      setProject('');
      setTiming('');
      setEmail('');
      setStatus('idle');
      setError('');
      setOpen(true);
    };
    window.addEventListener(CONTACT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONTACT_OPEN_EVENT, onOpen);
  }, []);

  /* while open: Esc closes, the page behind does not scroll, Tab stays inside */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !dialog.current) return;
      const f = dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      html.style.overflow = prev;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open, close]);

  /* each step puts focus on its first control */
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      dialog.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }, 30);
    return () => window.clearTimeout(t);
  }, [open, step, status]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project, timing, email, company }),
        signal: AbortSignal.timeout(80_000),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
      setStatus('sent');
    } catch (err) {
      setError(
        err instanceof Error && err.name !== 'TimeoutError'
          ? err.message
          : 'This is taking too long. Please try again in a moment.',
      );
      setStatus('error');
    }
  };

  if (!open) return null;

  const pick = (kind: 'project' | 'timing', value: string) => {
    if (kind === 'project') setProject(value);
    else setTiming(value);
    setStep((s) => s + 1);
  };

  const sent = status === 'sent';
  const question = ['What brings you here?', 'When are you thinking of starting?', 'Where can we reach you?'][step];
  const options = step === 0 ? CONTACT_PROJECTS : CONTACT_TIMINGS;

  return (
    <div
      className="cm-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={dialog}
        className="cm fx-power-on"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cm-title"
      >
        <div className="cm-head">
          {/* the navbar's logo, same file and colour */}
          <span className="nav-logo" role="img" aria-label="90th" />
          {sent ? (
            <span>Sent</span>
          ) : (
            <span>
              {String(step + 1).padStart(2, '0')} / {String(STEPS).padStart(2, '0')}
            </span>
          )}
        </div>
        <div className="cm-progress" aria-hidden>
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} data-on={sent || i <= step ? '' : undefined} />
          ))}
        </div>

        {sent ? (
          <div className="cm-body">
            <h2 id="cm-title" className="cm-title">
              Got it. We&apos;ll be in touch.
            </h2>
            <p className="cm-note">We reply within 24 hours, Monday to Friday.</p>
          </div>
        ) : step < 2 ? (
          <div className="cm-body">
            <h2 id="cm-title" className="cm-title">
              {question}
            </h2>
            <div className="cm-options">
              {options.map((o, i) => (
                <button
                  key={o}
                  type="button"
                  className="cm-option"
                  data-autofocus={i === 0 ? '' : undefined}
                  data-selected={(step === 0 ? project : timing) === o ? '' : undefined}
                  onClick={() => pick(step === 0 ? 'project' : 'timing', o)}
                >
                  <span>{o}</span>
                  <ArrowOutward size={20} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <form className="cm-body" onSubmit={submit} noValidate>
            <h2 id="cm-title" className="cm-title">
              {question}
            </h2>
            <p className="cm-note">No long forms, no pressure. Just a conversation.</p>
            <input
              className="cm-input"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Your email address"
              aria-label="Your email address"
              aria-invalid={status === 'error' ? true : undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-autofocus=""
              required
            />
            {/* real visitors never see or fill this */}
            <input
              className="cm-trap"
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
            <button type="submit" className="cm-submit" disabled={status === 'sending'}>
              <span>{status === 'sending' ? 'Sending…' : 'Get in touch'}</span>
              <ArrowOutward size={20} />
            </button>
            {status === 'error' && (
              <p className="cm-error" role="alert">
                {error}
              </p>
            )}
          </form>
        )}

        <div className="cm-foot">
          {sent ? (
            <button type="button" className="cm-back" onClick={close} data-autofocus="">
              Close
            </button>
          ) : (
            <button
              type="button"
              className="cm-back"
              onClick={() => (step === 0 ? close() : setStep((s) => s - 1))}
            >
              <span aria-hidden>←</span> {step === 0 ? 'Close' : 'Back'}
            </button>
          )}
          <span>Quick project inquiry</span>
        </div>
      </div>
    </div>
  );
}
