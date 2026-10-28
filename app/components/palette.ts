/* The dither palettes, per theme. Each is four colours, darkest to lightest
   (what the shaders call uC0..uC3). Built from the raw brand tokens, not the
   aliases the light theme swaps around.

   dark   the field and the models share one ramp: night, a trace of orange,
          orange, then orange cut with white. Shadows melt into the page.
   light  the field is ink on paper: paper, a trace of orange, orange, then
          orange cut with night. The models keep real shading, so they read as
          objects on paper: night in the shadows up to a pale orange. */

import { BG_ACCENT, HOT_WHITE_MIX, mixRgb, tokenRgb } from './DitherField';
import type { Theme } from './theme';

type Rgb = [number, number, number];
export type Palette = [Rgb, Rgb, Rgb, Rgb];

const raw = () => ({
  night: tokenRgb('--color-synthetic-night'),
  paper: tokenRgb('--color-paper'),
  white: tokenRgb('--color-old-white'),
  accent: tokenRgb(BG_ACCENT),
});

export function fieldPalette(theme: Theme): Palette {
  const { night, paper, white, accent } = raw();
  return theme === 'light'
    ? [paper, mixRgb(paper, accent, 0.3), accent, mixRgb(accent, night, 0.2)]
    : [night, mixRgb(night, accent, 0.3), accent, mixRgb(accent, white, HOT_WHITE_MIX)];
}

export function modelPalette(theme: Theme): Palette {
  const { night, paper, white, accent } = raw();
  return theme === 'light'
    ? [night, mixRgb(night, accent, 0.45), accent, mixRgb(accent, paper, 0.35)]
    : [night, mixRgb(night, accent, 0.3), accent, mixRgb(accent, white, HOT_WHITE_MIX)];
}

/* the line work drawn while the models arrive */
export function linePalette(theme: Theme): Rgb {
  const { night, white, accent } = raw();
  return theme === 'light' ? mixRgb(accent, night, 0.3) : mixRgb(accent, white, HOT_WHITE_MIX);
}
