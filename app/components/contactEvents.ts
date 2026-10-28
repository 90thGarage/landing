/* Opens the inquiry modal from anywhere (the CTA, the navbar). The modal is
   mounted once on the page and listens for this event. */

export const CONTACT_OPEN_EVENT = 'contact:open';

export function openContactModal() {
  window.dispatchEvent(new Event(CONTACT_OPEN_EVENT));
}
