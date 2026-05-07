export function openMailto(href: string) {
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  iframe.src = href;
  document.body.appendChild(iframe);
  window.setTimeout(() => iframe.remove(), 2000);
}

export function mailtoHref(email: string, subject: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
