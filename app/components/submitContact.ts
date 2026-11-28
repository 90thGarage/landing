import { CONTACT_PROJECTS, CONTACT_TIMINGS } from './contactOptions';

interface ContactInquiry {
  project: string;
  timing: string;
  email: string;
  company: string;
}

export async function submitContact(inquiry: ContactInquiry) {
  if (inquiry.company.trim()) return;

  const { project, timing } = inquiry;
  const email = inquiry.email.trim();
  if (!CONTACT_PROJECTS.includes(project) || !CONTACT_TIMINGS.includes(timing)) {
    throw new Error('Please choose a project and a starting time.');
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }

  const response = await fetch('https://formsubmit.co/ajax/hello@90th.tech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    credentials: 'omit',
    signal: AbortSignal.timeout(80_000),
    body: JSON.stringify({
      _subject: 'New project inquiry — 90th',
      _template: 'table',
      _captcha: 'false',
      _honey: inquiry.company,
      _replyto: email,
      email,
      project,
      timing,
    }),
  });
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === 'object' && 'message' in body &&
      typeof body.message === 'string' && /activat/i.test(body.message)) {
    throw new Error('This form is not active yet. Please email hello@90th.tech.');
  }
  if (!response.ok || !body || typeof body !== 'object' ||
      !('success' in body) || (body.success !== true && body.success !== 'true')) {
    throw new Error('We could not send your message. Please email hello@90th.tech or try again.');
  }
}
