import { CONTACT_PROJECTS, CONTACT_TIMINGS } from '../../components/contactOptions';

/* POST /api/contact — the home's three-step inquiry. Validates it, then hands it
   to FormSubmit (formsubmit.co), which mails the answers to the studio's inbox.
   No account or keys: the inbox is confirmed once, from the activation mail
   FormSubmit sends on the first submission. See docs/contact-form.md. */

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
/* per-instance memory: enough to blunt a script, not a distributed attack */
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_MAX;
}

const json = (body: Record<string, unknown>, status: number) => Response.json(body, { status });

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
  if (limited(ip)) return json({ error: 'Too many requests, try again in a few minutes.' }, 429);

  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  /* hidden field real visitors never fill: pretend it worked */
  if (typeof data.company === 'string' && data.company.trim() !== '') return json({ ok: true }, 200);

  const project = String(data.project ?? '');
  const timing = String(data.timing ?? '');
  const email = String(data.email ?? '').trim();
  if (!CONTACT_PROJECTS.includes(project) || !CONTACT_TIMINGS.includes(timing)) {
    return json({ error: 'Invalid request.' }, 400);
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return json({ error: 'Please enter a valid email address.' }, 400);
  }

  const to = process.env.CONTACT_TO || 'hello@90th.tech';
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://90th.tech';

  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        /* FormSubmit expects a browser-like origin */
        Origin: site,
        Referer: `${site}/`,
      },
      /* FormSubmit can take most of a minute to answer (the activation mail is
         sent before it does); past that, give up rather than wait forever */
      signal: AbortSignal.timeout(75_000),
      body: JSON.stringify({
        _subject: 'New project inquiry — 90th',
        _template: 'table',
        _captcha: 'false',
        _replyto: email,
        email,
        project,
        timing,
      }),
    });
    const body = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
    if (/activat/i.test(body.message ?? '')) {
      /* first submission to an inbox FormSubmit has not confirmed yet: it mails
         an activation link to the studio and holds the message */
      console.error('contact: inbox not activated yet, FormSubmit says:', body.message);
      return json({ error: 'This form is not active yet. Please email hello@90th.tech.' }, 503);
    }
    if (!res.ok || body.success === false || body.success === 'false') {
      console.error('contact: FormSubmit refused it', res.status, body.message);
      return json({ error: 'We could not send your message. Please try again.' }, 502);
    }
  } catch (err) {
    console.error('contact: could not reach FormSubmit', err instanceof Error ? err.name : err);
    return json({ error: 'We could not send your message. Please try again.' }, 502);
  }
  return json({ ok: true }, 200);
}
