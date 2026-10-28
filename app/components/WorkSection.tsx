'use client';

/* Home "Work" section: the same project list /proyectos shows (see
   ProjectsList), under the section title. */

import { PREVIEW_SIZE, ProjectsList } from './ProjectsList';
import { Typewriter } from './Typewriter';
import { useBeeper } from './sound';

export function WorkSection() {
  const beep = useBeeper(true);
  return (
    <section
      id="work"
      style={{
        /* side gutters match the navbar; the bottom pad is the room the preview
           frame's lower half needs to hang past the last row */
        padding: `96px 28px ${PREVIEW_SIZE / 2}px`,
      }}
    >
      <Typewriter
        as="h2"
        trigger="view"
        text="Our work"
        style={{
          fontSize: 'clamp(32px, 5vw, 72px)',
          fontWeight: 700,
          lineHeight: 1,
          textAlign: 'center',
        }}
      />
      <div className="work-list">
        <ProjectsList beep={beep} texture={false} lang="EN" />
      </div>
      <style>{`
        /* the preview frame pins at mid-screen and first shows 50svh above the
           first row: leave that much room so the title is already gone by the
           time the frame is in place (the frame is hidden on phones) */
        .work-list { margin-top: calc(50svh + 60px); }
        @media (max-width: 760px) { .work-list { margin-top: 64px; } }
      `}</style>
    </section>
  );
}
