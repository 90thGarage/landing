'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { HomeShell } from './HomeShell';
import { useLang, useT } from './i18n';
import { projectTag, type Lang, type TranslationShape } from './translations';
import {
  HomeFooter,
  Projects,
  type ProjectsConfig,
} from './Main';
import { SessionStatusDot } from './PixelGlyph';
import { StatusClock } from './StatusClock';
import {
  projectPath,
  type Project,
  type ProjectMedia,
} from './projects';
import type { Beep } from './sound';

export const DETAIL_COPY = {
  EN: {
    breadcrumb: '/03 — Work / project',
    command: '.PROMPT > ./display case study',
    back: 'See all projects',
    live: 'Visit live site',
    reading: 'Reading view',
    summarized: 'Summarized',
    viewSwitcher: 'Case study view',
    scroll: '(Scroll down)',
    overview: 'Project overview',
    details: 'Details',
    client: 'Client',
    year: 'Year',
    country: 'Country',
    industry: 'Industry',
    service: 'Service',
    link: 'Link',
    yearValue: '2026',
    countryValue: 'Argentina',
    serviceValue: 'Web development',
    overviewLead:
      'The case-study structure is ready. Project context, decisions and outcomes will live here.',
    overviewBody:
      'This case brings together the project context, key decisions and results. Its content can grow without rebuilding the page.',
    immersion: 'Approach / immersion',
    challengeTitle:
      'Crafting seamless user experiences through thoughtful design.',
    challengeBody:
      'We conducted comprehensive research to understand user needs and market trends. Our team analyzed competitor websites and gathered stakeholder insights to inform the design direction. This phase ensured our solutions were both innovative and user-centered.',
    highlights: 'Project highlights',
    challengeHighlights: [
      'Defining the project scope',
      'A vision to inspire collaboration',
      'Crafting a clear positioning statement',
      'Purpose, vision and core values',
      'Telling the strategic story behind the design',
    ],
    approachTitle: 'User-centered design principles',
    approachBody:
      'We engaged with stakeholders and users through interviews and workshops. This immersion helped us prioritize features and design elements that enhance usability and engagement. The result was a cohesive and attractive web presence.',
    toolsUsed: 'Tools used',
    team: 'The team',
    hide: 'Hide',
    show: 'Show',
    teamMember: 'Name Surname',
    teamRole: 'Role / position',
    outcomeTitle: 'Designing with user needs in mind',
    outcomeBody:
      'Our team immersed itself in the product studio’s culture and goals. We mapped user journeys and identified pain points to create intuitive interfaces. Collaboration with developers ensured feasibility and smooth implementation.',
    outcomeHighlights: [
      'Clarifying the category definition',
      'An idea to unite the team',
      'Positioning statement development',
      'Purpose, vision and values alignment',
      'Strategic narrative creation',
    ],
    mediaSlot: 'Media slot',
    relatedIndex: '/04',
    relatedLabel: 'Recent work',
    relatedTitleDim: 'Recent ',
    relatedTitleHighlight: 'Work',
    relatedDescription: 'Some projects we shipped in the last few months.',
    relatedButton: 'See more',
  },
  ES: {
    breadcrumb: '/03 — Trabajo / proyecto',
    command: '.CONSULTA > ./mostrar caso',
    back: 'Ver todos los proyectos',
    live: 'Visitar sitio publicado',
    reading: 'Vista completa',
    summarized: 'Resumida',
    viewSwitcher: 'Vista del caso',
    scroll: '(Seguí bajando)',
    overview: 'Resumen del proyecto',
    details: 'Detalles',
    client: 'Cliente',
    year: 'Año',
    country: 'País',
    industry: 'Industria',
    service: 'Servicio',
    link: 'Enlace',
    yearValue: '2026',
    countryValue: 'Argentina',
    serviceValue: 'Desarrollo web',
    overviewLead:
      'La estructura del caso ya está lista. Acá van a vivir el contexto, las decisiones y los resultados del proyecto.',
    overviewBody:
      'Este caso reúne el contexto, las decisiones principales y los resultados del proyecto. El contenido puede crecer sin reconstruir la página.',
    immersion: 'Enfoque / inmersión',
    challengeTitle:
      'Creamos experiencias fluidas a través de un diseño intencional.',
    challengeBody:
      'Investigamos en profundidad las necesidades de los usuarios y las tendencias del mercado. Analizamos competidores y conversamos con las partes involucradas para definir la dirección del diseño. Esta etapa permitió crear soluciones innovadoras y centradas en las personas.',
    highlights: 'Puntos destacados',
    challengeHighlights: [
      'Definición del alcance del proyecto',
      'Una visión que inspira colaboración',
      'Construcción de un posicionamiento claro',
      'Propósito, visión y valores centrales',
      'La historia estratégica detrás del diseño',
    ],
    approachTitle: 'Principios de diseño centrados en el usuario',
    approachBody:
      'Trabajamos con las partes involucradas y los usuarios mediante entrevistas y talleres. La inmersión ayudó a priorizar funcionalidades y decisiones que mejoran la usabilidad y la participación. El resultado fue una experiencia digital cohesiva y atractiva.',
    toolsUsed: 'Herramientas utilizadas',
    team: 'El equipo',
    hide: 'Ocultar',
    show: 'Mostrar',
    teamMember: 'Nombre Apellido',
    teamRole: 'Rol / puesto',
    outcomeTitle: 'Diseñando con las necesidades reales en mente',
    outcomeBody:
      'Nos sumergimos en la cultura y los objetivos del producto. Mapeamos recorridos e identificamos puntos de fricción para crear interfaces intuitivas. La colaboración con desarrollo aseguró viabilidad y una implementación fluida.',
    outcomeHighlights: [
      'Definición clara de la categoría',
      'Una idea que une al equipo',
      'Desarrollo del posicionamiento',
      'Alineación de propósito, visión y valores',
      'Creación de la narrativa estratégica',
    ],
    mediaSlot: 'Espacio multimedia',
    relatedIndex: '/04',
    relatedLabel: 'Trabajo reciente',
    relatedTitleDim: 'Trabajo ',
    relatedTitleHighlight: 'Reciente',
    relatedDescription: 'Algunos proyectos que publicamos en los últimos meses.',
    relatedButton: 'Ver más',
  },
} as const;

// A missing translation must fail type-checking, not silently fall back.
const detailTranslations: Record<Lang, TranslationShape<typeof DETAIL_COPY.EN>> = DETAIL_COPY;

interface ProjectDetailProps {
  project: Project;
  relatedProjects: Project[];
}

function ProjectMediaView({
  media,
  className,
  alt,
}: {
  media: ProjectMedia;
  className: string;
  alt: string;
}) {
  if (media.type === 'video') {
    return (
      <video
        className={className}
        src={media.src}
        poster={media.poster}
        autoPlay
        muted
        loop
        playsInline
      />
    );
  }

  /* eslint-disable-next-line @next/next/no-img-element */
  return <img className={className} src={media.src} alt={alt} />;
}

function TechnicalStrip() {
  const t = useT();
  const { lang } = useLang();
  const copy = detailTranslations[lang];

  return (
    <div className='pd-strip'>
      <div className='pd-strip-cell'>
        <span className='pd-strip-strong'>{copy.breadcrumb}</span>
        <span className='pd-strip-command'>{copy.command}</span>
      </div>
      <div className='pd-strip-cell pd-strip-center'>
        {t.hero.since}
      </div>
      <div className='pd-strip-cell pd-strip-center'>
        <StatusClock location='studio' />
      </div>
      <div className='pd-strip-cell pd-strip-end'>
        <span className='pd-live-dot'>
          <SessionStatusDot size={8} />
        </span>
        <StatusClock location='visitor' />
      </div>
    </div>
  );
}

function SectionHeader({ index, title }: { index: string; title: string }) {
  return (
    <div className='pd-section-head'>
      <span>({index})</span>
      <strong>{title}</strong>
    </div>
  );
}

interface EditorialSectionProps {
  body: string;
  compact?: boolean;
  headline: string;
  highlights?: readonly string[];
  highlightsLabel: string;
  index: string;
  strongBody?: boolean;
  title: string;
}

function EditorialSection({
  body,
  compact = false,
  headline,
  highlights,
  highlightsLabel,
  index,
  strongBody = false,
  title,
}: EditorialSectionProps) {
  return (
    <section className='pd-info-section pd-editorial-section'>
      <SectionHeader index={index} title={title} />
      <div className='pd-editorial-body' data-compact={compact ? '' : undefined}>
        <div className='pd-editorial-copy'>
          <h2>{headline}</h2>
          <p data-strong={strongBody ? '' : undefined}>{body}</p>
        </div>

        {highlights && (
          <div className='pd-highlights'>
            <strong>{highlightsLabel}</strong>
            <ul>
              {highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

type DetailCopy = TranslationShape<typeof DETAIL_COPY.EN>;
type ViewMode = 'reading' | 'summarized';

const SUMMARY_TOOLS = [
  'Higgsfield',
  'Midjourney',
  'Gemini',
  'ChatGPT',
  'Figma',
  'After Effects',
  'Notion',
  'Slack',
] as const;

const SUMMARY_TEAM_MEMBERS = ['01', '02', '03', '04'] as const;
type SummaryTeamId = 'garage' | 'funka';

const SUMMARY_TEAMS: readonly {
  id: SummaryTeamId;
  name: string;
}[] = [
  { id: 'garage', name: '90th Garage' },
  { id: 'funka', name: 'funka' },
];

function PixelChevron({ direction }: { direction: 'up' | 'down' }) {
  const pixels = direction === 'up'
    ? [[5, 4], [4, 5], [6, 5], [3, 6], [7, 6], [2, 7], [8, 7]]
    : [[2, 4], [8, 4], [3, 5], [7, 5], [4, 6], [6, 6], [5, 7]];

  return (
    <svg
      className='pd-toggle-chevron'
      viewBox='0 0 12 12'
      width='12'
      height='12'
      aria-hidden
      shapeRendering='crispEdges'
    >
      {pixels.map(([x, y]) => (
        <rect x={x} y={y} width='1' height='1' fill='currentColor' key={`${x}-${y}`} />
      ))}
    </svg>
  );
}

function SummarizedProjectInfo({ copy, beep }: { copy: DetailCopy; beep: Beep }) {
  const [openTeams, setOpenTeams] = useState<Record<SummaryTeamId, boolean>>({
    garage: true,
    funka: false,
  });
  const summaryRef = useRef<HTMLDivElement>(null);
  const garagePanelRef = useRef<HTMLDivElement>(null);
  const funkaPanelRef = useRef<HTMLDivElement>(null);
  const animateTeamRef = useRef<(
    team: SummaryTeamId,
    isOpen: boolean,
  ) => void>(() => undefined);

  useEffect(() => {
    const root = summaryRef.current;
    const garagePanel = garagePanelRef.current;
    const funkaPanel = funkaPanelRef.current;
    if (!root || !garagePanel || !funkaPanel) return;

    const context = gsap.context(() => {
      gsap.set(garagePanel, { height: 'auto', autoAlpha: 1 });
      gsap.set(funkaPanel, { height: 0, autoAlpha: 0 });
    }, root);

    animateTeamRef.current = (team, isOpen) => {
      context.add(() => {
        const panel = team === 'garage' ? garagePanel : funkaPanel;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        gsap.killTweensOf(panel);
        gsap.to(panel, {
          height: isOpen ? 'auto' : 0,
          autoAlpha: isOpen ? 1 : 0,
          duration: reduceMotion ? 0 : 0.34,
          ease: 'power2.inOut',
          overwrite: 'auto',
        });
      });
    };

    return () => {
      animateTeamRef.current = () => undefined;
      context.revert();
    };
  }, []);

  function toggleTeam(team: SummaryTeamId) {
    const nextOpen = !openTeams[team];
    setOpenTeams((current) => ({ ...current, [team]: nextOpen }));
    animateTeamRef.current(team, nextOpen);
    beep('click');
  }

  return (
    <div className='pd-summary-content' ref={summaryRef}>
      <section className='pd-summary-section pd-summary-overview'>
        <SectionHeader index='01' title={copy.overview} />
        <div className='pd-summary-copy'>
          <h2>{copy.approachTitle}</h2>
          <p>{copy.approachBody}</p>
        </div>
      </section>

      <section className='pd-summary-section pd-summary-tools-section'>
        <SectionHeader index='02' title={copy.toolsUsed} />
        <div className='pd-tool-grid'>
          {SUMMARY_TOOLS.map((tool, index) => (
            <div className='pd-tool-card' key={tool}>
              <span className='pd-tool-icon' data-index={index} aria-hidden>
                {tool.slice(0, 2)}
              </span>
              <span>{tool}</span>
            </div>
          ))}
        </div>
      </section>

      <section className='pd-summary-section pd-summary-team-section'>
        <SectionHeader index='03' title={copy.team} />
        <div className='pd-team-groups'>
          {SUMMARY_TEAMS.map((team) => {
            const isOpen = openTeams[team.id];
            const toggleId = `pd-${team.id}-toggle`;
            const panelId = `pd-${team.id}-panel`;

            return (
              <div className='pd-team-group' data-open={isOpen ? '' : undefined} key={team.id}>
                <div className='pd-team-row'>
                  <span
                    className={`pd-team-logo pd-team-logo-${team.id === 'garage' ? '90th' : 'funka'}`}
                    aria-hidden
                  >
                    {team.id === 'funka' ? 'F' : null}
                  </span>
                  <strong>{team.name}</strong>
                  <button
                    id={toggleId}
                    type='button'
                    className='pd-team-toggle'
                    aria-controls={panelId}
                    aria-expanded={isOpen}
                    onMouseEnter={() => beep('hover')}
                    onClick={() => toggleTeam(team.id)}
                  >
                    <span>{isOpen ? copy.hide : copy.show}</span>
                    <PixelChevron direction={isOpen ? 'up' : 'down'} />
                  </button>
                </div>

                <div
                  id={panelId}
                  className='pd-team-panel'
                  ref={team.id === 'garage' ? garagePanelRef : funkaPanelRef}
                  role='region'
                  aria-labelledby={toggleId}
                  aria-hidden={!isOpen}
                >
                  <div className='pd-team-people'>
                    {SUMMARY_TEAM_MEMBERS.map((member, index) => (
                      <div className='pd-person-card' key={member}>
                        <span
                          className='pd-person-avatar'
                          data-avatar={index % 2 === 0 ? 'dark' : 'light'}
                          aria-hidden
                        />
                        <span className='pd-person-copy'>
                          <strong>{copy.teamMember}</strong>
                          <small>{copy.teamRole}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ProjectDetailInner({
  project,
  relatedProjects,
  beep,
}: ProjectDetailProps & { beep: Beep }) {
  const { lang } = useLang();
  const copy = detailTranslations[lang];
  const t = useT();
  const [viewMode, setViewMode] = useState<ViewMode>('reading');
  const bodyRef = useRef<HTMLElement>(null);
  const infoRef = useRef<HTMLElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const animateViewRef = useRef<(nextView: ViewMode) => void>(() => undefined);
  const heroMedia = project.media[0];
  const projectLinkLabel = project.href
    ? project.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
    : '—';
  const relatedConfig: ProjectsConfig = {
    tag: { index: copy.relatedIndex, label: copy.relatedLabel },
    titleParts: [
      { text: copy.relatedTitleDim },
      { text: copy.relatedTitleHighlight, highlighted: true },
    ],
    description: copy.relatedDescription,
    buttonLabel: copy.relatedButton,
    buttonHref: '/proyectos',
    cards: relatedProjects.map((related) => ({
      name: related.name,
      image: related.media[0].src,
      href: projectPath(related),
      tags: related.tags,
    })),
  };

  useEffect(() => {
    const body = bodyRef.current;
    const info = infoRef.current;
    if (!body || !info) return;

    const context = gsap.context(() => undefined, body);

    animateViewRef.current = (nextView) => {
      context.add(() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isSummarized = nextView === 'summarized';

        gsap.killTweensOf([body, info]);

        const timeline = gsap.timeline({
          defaults: {
            duration: reduceMotion ? 0 : 0.72,
            ease: 'power3.inOut',
            overwrite: 'auto',
          },
        });

        timeline.to(body, {
          '--pd-media-width': isSummarized ? '615px' : '433px',
          '--pd-body-right': isSummarized ? '64px' : '12px',
          '--pd-info-height': isSummarized ? '765px' : '1854px',
        }, 0);

        timeline.fromTo(
          info,
          { autoAlpha: 0, y: reduceMotion ? 0 : 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: reduceMotion ? 0 : 0.34,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
          },
          reduceMotion ? 0 : 0.16,
        );
      });
    };

    return () => {
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
      animateViewRef.current = () => undefined;
      context.revert();
    };
  }, []);

  function selectView(nextView: ViewMode) {
    if (nextView === viewMode) return;

    setViewMode(nextView);
    beep('click');

    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current);
    }

    animationFrameRef.current = window.requestAnimationFrame(() => {
      animateViewRef.current(nextView);
      animationFrameRef.current = null;
    });
  }

  return (
    <>
        <section className='pd-hero' id='top'>
          <TechnicalStrip />

          <div className='pd-hero-visual'>
            <ProjectMediaView
              media={heroMedia}
              className='pd-hero-media'
              alt={`${project.name} — 90th`}
            />
            <span className='pd-hero-shade' aria-hidden />

            <h1>{project.name}</h1>

            <div className='pd-hero-actions'>
              <Link
                href='/proyectos'
                className='pd-back'
                onMouseEnter={() => beep('hover')}
                onClick={() => beep('click')}
              >
                <span className='pd-back-icon' aria-hidden />
                {copy.back}
              </Link>

              <div className='pd-view-toggle' role='group' aria-label={copy.viewSwitcher}>
                <button
                  type='button'
                  aria-pressed={viewMode === 'reading'}
                  onMouseEnter={() => beep('hover')}
                  onClick={() => selectView('reading')}
                >
                  {copy.reading}
                </button>
                <button
                  type='button'
                  aria-pressed={viewMode === 'summarized'}
                  onMouseEnter={() => beep('hover')}
                  onClick={() => selectView('summarized')}
                >
                  {copy.summarized}
                </button>
              </div>

              <span className='pd-scroll'>{copy.scroll}</span>
            </div>
          </div>
        </section>

        <section className='pd-body' data-view={viewMode} ref={bodyRef}>
          <div className='pd-media-column'>
            <div className='pd-media-frame'>
              <ProjectMediaView
                media={heroMedia}
                className='pd-gallery-media'
                alt={`${project.name} — ${t.common.projectPreview}`}
              />
            </div>
            {Array.from({ length: 6 }).map((_, index) => (
              <div className='pd-media-slot' key={index}>
                <span>{copy.mediaSlot} / {String(index + 2).padStart(2, '0')}</span>
              </div>
            ))}
          </div>

          <article className='pd-info-column' data-view={viewMode} ref={infoRef}>
            {viewMode === 'summarized' ? (
              <SummarizedProjectInfo copy={copy} beep={beep} />
            ) : (
              <>
                <section className='pd-info-section'>
                  <SectionHeader index='01' title={copy.overview} />
                  <div className='pd-info-copy'>
                    <h2>“{copy.overviewLead}”</h2>
                    <p>{copy.overviewBody}</p>
                  </div>
                </section>

                <section className='pd-info-section'>
                  <SectionHeader index='02' title={copy.details} />
                  <dl className='pd-details-grid'>
                    <div>
                      <dt>{copy.client}</dt>
                      <dd>{project.name}</dd>
                    </div>
                    <div>
                      <dt>{copy.year}</dt>
                      <dd>{copy.yearValue}</dd>
                    </div>
                    <div>
                      <dt>{copy.country}</dt>
                      <dd>{copy.countryValue}</dd>
                    </div>
                    <div>
                      <dt>{copy.industry}</dt>
                      <dd>{project.tags[0] ? projectTag(project.tags[0], lang) : '—'}</dd>
                    </div>
                    <div>
                      <dt>{copy.service}</dt>
                      <dd>{copy.serviceValue}</dd>
                    </div>
                    <div>
                      <dt>{copy.link}</dt>
                      <dd>
                        {project.href ? (
                          <a
                            href={project.href}
                            target='_blank'
                            rel='noreferrer noopener'
                            onMouseEnter={() => beep('hover')}
                            onClick={() => beep('click')}
                          >
                            {projectLinkLabel} ↗
                          </a>
                        ) : (
                          projectLinkLabel
                        )}
                      </dd>
                    </div>
                  </dl>
                </section>

                <EditorialSection
                  index='03'
                  title={copy.immersion}
                  headline={copy.challengeTitle}
                  body={copy.challengeBody}
                  highlights={copy.challengeHighlights}
                  highlightsLabel={copy.highlights}
                  strongBody
                />

                <EditorialSection
                  index='05'
                  title={copy.immersion}
                  headline={copy.approachTitle}
                  body={copy.approachBody}
                  highlightsLabel={copy.highlights}
                  compact
                />

                <EditorialSection
                  index='04'
                  title={copy.immersion}
                  headline={copy.outcomeTitle}
                  body={copy.outcomeBody}
                  highlights={copy.outcomeHighlights}
                  highlightsLabel={copy.highlights}
                  compact
                />
              </>
            )}
          </article>
        </section>

      <HomeFooter
        includeCta={false}
        stickyContent={<Projects config={relatedConfig} beep={beep} />}
      />

      <style>{`
        .pd-hero {
          min-height: calc(680px / var(--comp-zoom, 1));
          padding: 12px var(--page-right) 12px var(--page-left);
          box-sizing: border-box;
        }
        .pd-strip {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          height: 24px;
          border: 1px solid var(--steel);
          color: rgba(233, 230, 212, 0.48);
          font-family: var(--font-mono);
          font-size: 8px;
          font-weight: 600;
          letter-spacing: -0.06em;
          line-height: 1;
          text-transform: uppercase;
        }
        .pd-strip-cell {
          display: flex;
          min-width: 0;
          align-items: center;
          gap: 8px;
          padding: 0 8px;
          overflow: hidden;
          white-space: nowrap;
        }
        .pd-strip-center { justify-content: center; }
        .pd-strip-end { justify-content: flex-end; }
        .pd-strip-strong { color: rgba(233, 230, 212, 0.88); }
        .pd-live-dot { display: inline-flex; color: var(--candy-apple); }

        .pd-hero-visual {
          position: relative;
          display: flex;
          min-height: calc(var(--page-screen-h) - 60px);
          margin-top: 12px;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: var(--synthetic-night);
        }
        .pd-hero-media,
        .pd-hero-shade {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .pd-hero-media { object-fit: cover; }
        .pd-hero-shade {
          background: linear-gradient(180deg, rgba(31, 31, 27, 0.16), rgba(31, 31, 27, 0.64));
        }
        .pd-hero-visual h1 {
          position: relative;
          z-index: 1;
          max-width: 90%;
          margin: 0;
          color: var(--old-white);
          font-family: var(--font-display);
          font-size: clamp(72px, 9vw, 128px);
          font-weight: 600;
          letter-spacing: -0.06em;
          line-height: 0.8;
          text-align: center;
          text-transform: lowercase;
        }
        .pd-hero-actions {
          position: absolute;
          right: 24px;
          bottom: 26px;
          left: 24px;
          z-index: 2;
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: end;
          gap: 24px;
          color: var(--old-white);
          font-family: var(--font-mono);
          font-size: 14px;
          text-transform: uppercase;
        }
        .pd-back {
          display: inline-flex;
          width: fit-content;
          align-items: center;
          gap: 8px;
          color: inherit;
          text-decoration: none;
        }
        .pd-back-icon {
          width: 18px;
          height: 18px;
          flex: 0 0 18px;
          background: url('/Work/work/corner-down-left.svg') center / contain no-repeat;
          transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .pd-back:hover .pd-back-icon,
        .pd-back:focus-visible .pd-back-icon {
          transform: translate(-3px, 3px);
        }
        @media (prefers-reduced-motion: reduce) {
          .pd-back-icon,
          .pd-view-toggle button { transition: none; }
        }
        .pd-view-toggle {
          display: flex;
          padding: 4px;
          background: var(--old-white);
          color: var(--synthetic-night);
        }
        .pd-view-toggle button {
          height: 38px;
          padding: 0 22px;
          border: 0;
          background: transparent;
          color: inherit;
          font: inherit;
          text-transform: inherit;
          transition:
            background-color 180ms ease,
            box-shadow 180ms ease,
            color 180ms ease,
            transform 180ms ease;
        }
        .pd-view-toggle button:hover,
        .pd-view-toggle button:focus-visible {
          box-shadow: inset 0 -4px var(--candy-apple);
          transform: translateY(-1px);
        }
        .pd-view-toggle button:not([aria-pressed='true']):hover {
          background: color-mix(in srgb, var(--synthetic-night) 14%, transparent);
        }
        .pd-view-toggle button[aria-pressed='true'] {
          background: var(--synthetic-night);
          color: var(--old-white);
        }
        .pd-view-toggle button:focus-visible {
          outline: 2px solid var(--candy-apple);
          outline-offset: -2px;
        }
        .pd-scroll { text-align: right; }

        .pd-body {
          --pd-media-width: 433px;
          --pd-body-right: 12px;
          --pd-info-height: 1854px;
          display: grid;
          grid-template-columns: var(--pd-media-width) minmax(0, 1fr);
          justify-content: start;
          align-items: start;
          gap: 24px;
          padding: 80px max(var(--pd-body-right), var(--page-right)) 80px var(--page-left);
          background: transparent;
        }
        .pd-media-column {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 24px;
        }
.pd-media-frame,
.pd-media-slot {
  position: relative;
  width: 100%;
  aspect-ratio: 433 / 305;
  overflow: hidden;
  border: 0;
  box-sizing: border-box;
}
        .pd-gallery-media { width: 100%; height: 100%; object-fit: cover; }
        .pd-media-slot {
          display: grid;
          place-items: center;
          background-image:
            linear-gradient(135deg, transparent 0 49%, var(--steel) 49% 50%, transparent 50%),
            linear-gradient(45deg, transparent 0 49%, var(--steel) 49% 50%, transparent 50%);
          background-size: 32px 32px;
        }
        .pd-media-slot span {
          padding: 8px 12px;
          background: var(--synthetic-night);
          color: rgba(233, 230, 212, 0.48);
          font-family: var(--font-mono);
          font-size: 10px;
          text-transform: uppercase;
        }

        .pd-info-column {
          align-self: start;
          height: var(--pd-info-height);
          padding: 23px;
          border: 1px solid var(--steel-dark);
          background: var(--info-column);
          box-sizing: border-box;
        }
        .pd-info-section + .pd-info-section { margin-top: 64px; }
        .pd-section-head {
          display: grid;
          grid-template-columns: 67px 1fr;
          height: 44px;
          align-items: center;
          border-top: 1px solid var(--steel-dark);
          border-bottom: 1px solid var(--steel-dark);
          color: rgba(233, 230, 212, 0.48);
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 500;
          line-height: 12px;
          text-transform: uppercase;
        }
        .pd-section-head strong { color: rgba(233, 230, 212, 0.88); font-weight: 500; }
        .pd-info-copy { padding-top: 24px; }
        .pd-info-copy h2 {
          margin: 0;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-display);
          font-size: 40px;
          font-weight: 600;
          letter-spacing: -0.06em;
          line-height: 32px;
          text-transform: uppercase;
        }
        .pd-info-copy p {
          margin: 32px 0 0;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-mono);
          font-size: 16px;
          line-height: 1.2;
        }
        .pd-details-grid { margin: 12px 0 0; }
        .pd-details-grid div {
          display: flex;
          min-width: 0;
          height: 36px;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          border-bottom: 1px solid var(--steel-dark);
        }
        .pd-details-grid div:last-child {
          height: 38px;
          border-bottom: 0;
        }
        .pd-details-grid dt,
        .pd-details-grid dd {
          margin: 0;
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 500;
          line-height: 12px;
          text-transform: uppercase;
        }
        .pd-details-grid dt { color: rgba(233, 230, 212, 0.88); }
        .pd-details-grid dd {
          min-width: 0;
          overflow: hidden;
          color: rgba(233, 230, 212, 0.48);
          text-align: right;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .pd-details-grid a {
          color: inherit;
          text-decoration: underline;
          text-underline-offset: 2px;
        }

        .pd-editorial-body { margin-top: 32px; }
        .pd-editorial-copy h2 {
          margin: 0;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-display);
          font-size: 40px;
          font-weight: 600;
          letter-spacing: -0.06em;
          line-height: 32px;
          text-transform: uppercase;
        }
        .pd-editorial-copy p {
          margin: 24px 0 0;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-mono);
          font-size: 16px;
          font-weight: 400;
          line-height: 1.2;
        }
        .pd-editorial-copy p[data-strong] { font-weight: 700; }
        .pd-editorial-body[data-compact] .pd-editorial-copy h2 {
          font-size: 24px;
          letter-spacing: -0.04em;
          line-height: 19.2px;
        }
        .pd-editorial-body[data-compact] .pd-editorial-copy p {
          font-size: 14px;
          line-height: 1.2;
        }
        .pd-highlights {
          margin-top: 32px;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-mono);
        }
        .pd-highlights > strong {
          display: block;
          color: var(--pure-white);
          font-size: 14px;
          font-weight: 700;
          line-height: 18.2px;
        }
        .pd-highlights ul {
          display: grid;
          gap: 4px;
          margin: 12px 0 0;
          padding: 0;
          list-style: none;
        }
        .pd-highlights li {
          display: grid;
          grid-template-columns: 16px 1fr;
          gap: 12px;
          font-size: 14px;
          line-height: 16.8px;
        }
        .pd-highlights li::before {
          width: 5px;
          height: 5px;
          margin-top: 6px;
          background: var(--old-white);
          content: '';
        }

        .pd-info-column[data-view='summarized'] {
          overflow: hidden;
          transition: height 340ms ease;
        }
        .pd-info-column[data-view='summarized']:has(
          .pd-team-group[data-open] + .pd-team-group[data-open]
        ) {
          height: 869px;
        }
        .pd-summary-section + .pd-summary-section { margin-top: 32px; }
        .pd-summary-copy { padding-top: 24px; }
        .pd-summary-copy h2 {
          margin: 0;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-display);
          font-size: 16px;
          font-weight: 600;
          line-height: 19.2px;
        }
        .pd-summary-copy p {
          margin: 8px 0 0;
          color: rgba(233, 230, 212, 0.48);
          font-family: var(--font-mono);
          font-size: 14px;
          line-height: 16.8px;
        }
        .pd-tool-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          margin-top: 16px;
        }
        .pd-tool-card {
          display: flex;
          min-width: 0;
          height: 40px;
          align-items: center;
          gap: 8px;
          padding-left: 8px;
          overflow: hidden;
          border: 1px solid var(--steel-dark);
          box-sizing: border-box;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-mono);
          font-size: 10px;
          line-height: 10px;
          white-space: nowrap;
        }
        .pd-tool-card > span:last-child {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .pd-tool-icon {
          display: grid;
          width: 24px;
          height: 24px;
          flex: 0 0 24px;
          place-items: center;
          background: rgba(233, 230, 212, 0.08);
          color: var(--old-white);
          font-size: 8px;
          text-transform: uppercase;
        }
        .pd-tool-card:nth-child(3n + 1) .pd-tool-icon { color: var(--sora-blue); }
        .pd-tool-card:nth-child(3n + 2) .pd-tool-icon { color: var(--vintage-gold); }
        .pd-tool-card:nth-child(3n) .pd-tool-icon { color: var(--candy-apple); }

        .pd-team-groups {
          display: grid;
          width: calc(100% + 16px);
          gap: 16px;
          margin-top: 16px;
        }
        .pd-team-row {
          display: grid;
          height: 40px;
          grid-template-columns: 24px 1fr auto;
          align-items: center;
          gap: 8px;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-mono);
          font-size: 10px;
          line-height: 10px;
        }
        .pd-team-row strong { font-weight: 500; }
        .pd-team-logo {
          display: grid;
          width: 24px;
          height: 24px;
          place-items: center;
          background-position: center;
          background-repeat: no-repeat;
          background-size: contain;
          font-size: 10px;
        }
        .pd-team-logo-90th { background-image: url('/hero/logo-90th.svg'); }
        .pd-team-logo-funka {
          background-color: rgba(233, 230, 212, 0.08);
          color: var(--old-white);
        }
        .pd-team-toggle {
          appearance: none;
          display: inline-flex;
          width: max-content;
          min-width: 46px;
          height: 16px;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 0 5px;
          border: 1px solid var(--steel-dark);
          border-radius: 0;
          background: color-mix(in srgb, var(--synthetic-night) 64%, transparent);
          box-sizing: border-box;
          color: rgba(233, 230, 212, 0.88);
          font-family: var(--font-mono);
          font-size: 8px;
          font-weight: 500;
          line-height: 8px;
          text-transform: uppercase;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .pd-team-toggle:hover,
        .pd-team-toggle:focus-visible {
          border-color: rgba(233, 230, 212, 0.88);
          background: rgba(233, 230, 212, 0.08);
          color: var(--old-white);
          outline: 0;
        }
        .pd-toggle-chevron {
          display: block;
          width: 12px;
          height: 12px;
          flex: 0 0 12px;
        }
        .pd-team-panel {
          overflow: hidden;
        }
        .pd-team-group:first-child .pd-team-panel {
          height: auto;
          opacity: 1;
          visibility: inherit;
        }
        .pd-team-group:last-child .pd-team-panel {
          height: 0;
          opacity: 0;
          visibility: hidden;
        }
        .pd-team-people {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 4px;
          margin-top: 4px;
        }
        .pd-person-card {
          display: flex;
          min-width: 0;
          height: 48px;
          align-items: center;
          gap: 8px;
          padding: 8px;
          border: 1px solid var(--steel-dark);
          background: rgba(233, 230, 212, 0.08);
          box-sizing: border-box;
        }
        .pd-person-avatar {
          width: 32px;
          height: 32px;
          flex: 0 0 32px;
          background-position: center;
          background-size: cover;
          filter: grayscale(1);
        }
        .pd-person-avatar[data-avatar='dark'] { background-image: url('/logos/avatar-dark.jpg'); }
        .pd-person-avatar[data-avatar='light'] { background-image: url('/logos/avatar-light.jpg'); }
        .pd-person-copy {
          display: grid;
          min-width: 0;
          color: var(--pure-white);
          font-family: var(--font-mono);
        }
        .pd-person-copy strong {
          overflow: hidden;
          font-size: 12px;
          font-weight: 400;
          line-height: 14.4px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .pd-person-copy small {
          color: rgba(233, 230, 212, 0.48);
          font-size: 8px;
          font-weight: 500;
          line-height: 8px;
        }

        @media (prefers-reduced-motion: reduce) {
          .pd-info-column[data-view='summarized'],
          .pd-team-toggle,
          .pd-view-toggle button { transition: none; }
        }

        @media (max-width: 760px) {
          .pd-hero { min-height: 100svh; padding: 16px; }
          .pd-strip { grid-template-columns: 1fr; height: auto; padding: 8px 0; }
          .pd-strip-cell:not(:first-child), .pd-strip-command { display: none; }
          .pd-hero-visual { min-height: calc(100svh - 62px); }
          .pd-hero-visual h1 { font-size: clamp(56px, 18vw, 96px); }
          .pd-hero-actions { grid-template-columns: 1fr; }
          .pd-view-toggle { display: none; }
          .pd-scroll { text-align: left; }
          .pd-body { grid-template-columns: 1fr; padding: 48px 16px; }
          .pd-media-column { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
          .pd-media-frame { grid-column: 1 / -1; }
          .pd-media-slot:nth-child(n + 4) { display: none; }
          .pd-info-column { height: auto; padding: 16px; }
          .pd-info-copy h2,
          .pd-editorial-copy h2 { font-size: 32px; line-height: 27px; }
        }
      `}</style>
    </>
  );
}

export function ProjectDetail(props: ProjectDetailProps) {
  return (
    <HomeShell screenLabel={`Project — ${props.project.name}`}>
      {({ beep }) => <ProjectDetailInner {...props} beep={beep} />}
    </HomeShell>
  );
}
