'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useT } from './i18n';
import { getProjectBySlug } from './projects';

/** Keep browser metadata in sync with the existing client-side language switch.
 * Server metadata remains Spanish, the site's default locale and canonical URL.
 */
export function LocalizedMetadata() {
  const pathname = usePathname();
  const t = useT();
  const seo = t.common.seo;
  const project = pathname.startsWith('/proyectos/')
    ? getProjectBySlug(pathname.split('/')[2])
    : undefined;
  const copy = project
    ? { title: `${project.name} — ${seo.projectTitle}`, description: `${project.name}. ${seo.projectDescription}` }
    : pathname === '/' ? seo.home
    : pathname === '/web' ? seo.web
    : pathname === '/producto' ? seo.product
    : pathname === '/proyectos' ? seo.projects
    : pathname === '/lab/transicion' ? seo.lab
    : { title: `${t.common.notFoundTitle} · 90th`, description: t.common.notFoundBody };

  useEffect(() => {
    // Next also commits route metadata. Apply the selected locale after that
    // commit so a route's Spanish default cannot overwrite a language change.
    const frame = requestAnimationFrame(() => {
      document.title = copy.title;
      document.querySelector<HTMLMetaElement>('meta[name="description"]')
        ?.setAttribute('content', copy.description);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, copy.title, copy.description]);

  return null;
}
