# Contact form

The home's "Let's build yours" button and the navbar's "Contact" button open a
three-step inquiry (`app/components/ContactModal.tsx`). `submitContact.ts`
validates the answers and posts directly from the browser to
[FormSubmit AJAX](https://formsubmit.co/ajax-documentation). FormSubmit emails
the inquiry to `hello@90th.tech`, with the visitor's email as reply-to.
This works on GitHub Pages without a Node server or API keys.

## First-time activation

FormSubmit needs the receiving inbox confirmed once. The first submission to
an unconfirmed inbox triggers an activation email to `hello@90th.tech`.
Open that email and confirm before expecting delivery. The modal reports
activation responses as errors instead of claiming the message was delivered.

## Validation and spam

- Only answers listed in `app/components/contactOptions.ts` are accepted.
- The browser validates email format and length before sending.
- A hidden company honeypot silently drops bot submissions; it is also passed
  as FormSubmit's `_honey` field.
- FormSubmit handles server-side abuse controls. The former Node API's
  in-memory per-IP rate limit is no longer available on static hosting.
- The receiving address is public in the client bundle, as are the existing
  email contact links. No `CONTACT_TO` environment variable is used.
- Network errors, invalid provider responses and pending activation leave the
  form in an error state with a retry or direct email option.

Run `node --test tests/contact-submit.test.mjs` to exercise the request and
failure paths with a mocked provider. These tests never send real messages.
