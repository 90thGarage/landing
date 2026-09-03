/* Shared project catalogue — the single source of truth for the /proyectos
   index, and (later) for the per-case detail pages.
   Copy (descriptions) lives in i18n.tsx under `main.worksPage.items`, keyed
   by slug; only language-neutral data lives here. */

export type ProjectMedia =
  | { type: 'image'; src: string }
  | { type: 'video'; src: string; poster?: string };

export type Project = {
  /* URL segment for the future /proyectos/[slug] case page */
  slug: string;
  name: string;
  tags: string[];
  /* Live site. Absent while the case has no public URL yet — the row then
     renders without the open-link affordance instead of linking nowhere. */
  href?: string;
  /* Hover preview reel. Cycles while the pointer is over the row; a single
     item simply holds. Mixed images and videos are fine. */
  media: ProjectMedia[];
};

export const PROJECTS: Project[] = [
  {
    slug: 'infomanager',
    name: 'Infomanager',
    tags: ['saas', 'tech'],
    href: 'https://www.infomanager.com.ar/',
    media: [{ type: 'image', src: '/projects/infomanager.jpg' }],
  },
  {
    slug: 'grupo-romar',
    name: 'Grupo Romar',
    tags: ['holding', 'b2b'],
    href: 'https://gruporomar.com.ar/',
    media: [{ type: 'image', src: '/projects/romar.jpg' }],
  },
  {
    slug: 'garcia-hamilton',
    name: 'García Hamilton',
    tags: ['real estate', 'b2b'],
    href: 'https://www.ghamilton.com.ar/',
    media: [{ type: 'image', src: '/projects/garcia-hamilton.jpg' }],
  },
  {
    slug: 'terraflos',
    name: 'Terraflos',
    tags: ['industrial', 'b2b'],
    media: [{ type: 'image', src: '/projects/terraflos.jpg' }],
  },
];

export function getProjectBySlug(slug: string) {
  return PROJECTS.find((project) => project.slug === slug);
}

export function projectPath(project: Pick<Project, 'slug'>) {
  return `/proyectos/${project.slug}`;
}
