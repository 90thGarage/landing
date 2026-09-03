import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectDetail } from '../../components/ProjectDetail';
import {
  PROJECTS,
  getProjectBySlug,
  projectPath,
} from '../../components/projects';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://90th.tech';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {};
  }

  const title = `${project.name} — Proyecto de 90th`;
  const description = `Caso de ${project.name}: ${project.tags.join(', ')} diseñado y desarrollado por 90th.`;

  return {
    title,
    description,
    alternates: { canonical: projectPath(project) },
    openGraph: {
      type: 'article',
      locale: 'es_AR',
      url: projectPath(project),
      title,
      description,
      images: [{ url: project.media[0].src, alt: `${project.name} — 90th` }],
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const relatedProjects = PROJECTS.filter(
    (candidate) => candidate.slug !== project.slug,
  ).slice(0, 2);
  const pageUrl = `${SITE_URL}${projectPath(project)}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.name,
    url: pageUrl,
    image: `${SITE_URL}${project.media[0].src}`,
    keywords: project.tags,
    creator: { '@id': `${SITE_URL}#organization` },
  };

  return (
    <>
      <ProjectDetail project={project} relatedProjects={relatedProjects} />
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
