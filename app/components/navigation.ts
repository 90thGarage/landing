/** One page map for the desktop rail and the mobile menu. */
export const PAGE_NAVIGATION = [
  { key: 'web', href: '/web', number: '.01' },
  { key: 'product', href: '/producto', number: '.02' },
  { key: 'projects', href: '/proyectos', number: '.03' },
] as const;

export function isPageActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
}

/** Case pages and the project index do not render a contact section. */
export function contactHref(pathname: string): string {
  return ['/', '/web', '/producto'].includes(pathname)
    ? '#contacto'
    : '/#contacto';
}
