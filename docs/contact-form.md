# Contact form

The home's "Let's build yours" button and the navbar's "Contact" button open a
three-step inquiry (`app/components/ContactModal.tsx`). The last step posts
`{ project, timing, email }` to `POST /api/contact`
(`app/api/contact/route.ts`), which validates it and passes it to
[FormSubmit](https://formsubmit.co), which mails the answers to the studio's
inbox. The visitor's address is set as the reply-to.

## First-time activation

FormSubmit needs the receiving inbox confirmed once. The first time the form is
submitted on the live site, it mails an activation link to `hello@90th.tech`;
open it and confirm. From then on every inquiry arrives as a normal email.
Until it is confirmed, submissions are held, not delivered.

## Configuration

| variable               | required | meaning                                                  |
| ---------------------- | -------- | -------------------------------------------------------- |
| `CONTACT_TO`           | no       | where inquiries land, defaults to `hello@90th.tech`      |
| `NEXT_PUBLIC_SITE_URL` | no       | sent to FormSubmit as the request's origin, defaults to `https://90th.tech` |

## Notes

- Only the answers listed in `app/components/contactOptions.ts` are accepted.
- Spam: a hidden `company` field (bots fill it, the API pretends success and
  sends nothing) and five requests per IP per ten minutes, counted in memory per
  instance. FormSubmit's own captcha page is switched off so the modal stays in
  the page.
- The call is made from the server so the inbox address never ships to the
  browser. If FormSubmit ever refuses server-side calls, check the server log for
  `contact: FormSubmit refused it`.
