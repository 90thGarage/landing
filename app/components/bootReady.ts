const BOOT_DONE_EVENT = 'b90:boot-done';

// The root loader survives client-side navigation; page effects do not.
// Retain its handover in memory so later mounts cannot miss a one-shot event.
let ready = false;

export function markBootReady() {
  ready = true;
  window.dispatchEvent(new Event(BOOT_DONE_EVENT));
}

export function onBootReady(callback: () => void) {
  if (ready) {
    callback();
    return () => {};
  }

  const handleReady = () => {
    ready = true;
    callback();
  };
  window.addEventListener(BOOT_DONE_EVENT, handleReady, { once: true });
  return () => window.removeEventListener(BOOT_DONE_EVENT, handleReady);
}
