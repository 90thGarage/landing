'use client';

/* ──────────────────────────────────────────────────────────────────
   CRT SIGN — accessible twin of the message on the monitor glass.

   The visible message is drawn into the glass itself (see crtMessage.ts) so
   it shares the dither; canvas pixels are invisible to assistive tech, so the
   same text is announced here, visually hidden, when the sign is up.
   ────────────────────────────────────────────────────────────────── */

import { LABEL, MESSAGE, type SignStage } from './crtMessage';

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;

export function CrtSign({ stage }: { stage: SignStage }) {
  return (
    <p role="status" style={visuallyHidden}>
      {stage === 'reading' ? `${LABEL}. ${MESSAGE}` : ''}
    </p>
  );
}
