'use client';

/* ──────────────────────────────────────────────────────────────────
   PROVISIONAL — /lab/transicion

   A bench for the staple curtain: replay either sequence on demand and
   dial the timing in live, instead of clearing localStorage and reloading
   to catch a one-shot animation.

   THROWAWAY. Once the ritmo is settled, bake the numbers into
   CURTAIN_TRAVEL_MS / CURTAIN_SWEEP_MS in StapleCurtain.tsx and delete
   this file plus app/lab/. Nothing in the site imports it.
   ────────────────────────────────────────────────────────────────── */

import { useCallback, useEffect, useRef, useState } from 'react';
import { LoaderFace } from './SiteEntry';
import { useLang } from './i18n';
import { labTranslations } from './labCopy';
import {
  CURTAIN_SWEEP_MS,
  CURTAIN_TRAVEL_MS,
  MANUAL_STIPPLE_FIGURE,
  STIPPLE_FIGURE,
  StapleCurtain,
  useViewport,
  type CurtainState,
  type StippleFigure,
  type Choreography,
} from './StapleCurtain';

/* every knob in the figure formula, in the order it reads on screen */
const FIGURE_KNOBS: {
  key: keyof StippleFigure;
  min: number;
  max: number;
  step: number;
  unit: string;
}[] = [
  { key: 'spindleW', min: 6, max: 60, step: 1, unit: 'px' },
  { key: 'widthVariation', min: 0, max: 1, step: 0.05, unit: '' },
  { key: 'spacingVariation', min: 0, max: 1, step: 0.05, unit: '' },
  { key: 'heightVariation', min: 0, max: 1, step: 0.05, unit: '' },
  { key: 'scatter', min: 0, max: 2, step: 0.05, unit: '' },
  { key: 'opacity', min: 0.1, max: 1, step: 0.02, unit: '' },
];

const COLOR_PRESETS = [
  { token: '--synthetic-night' },
  { token: '--old-white' },
  { token: '--vintage-gold' },
  { token: '--candy-apple' },
  { token: '--sora-blue' },
] as const;

type PaletteToken = (typeof COLOR_PRESETS)[number]['token'];

const DEFAULT_BACKGROUND = 'var(--synthetic-night)';
const DEFAULT_STAPLES = 'var(--old-white)';
const HOLD_MS = 120;

function readPaletteToken(token: PaletteToken) {
  const sourceToken = token.replace('--', '--color-');
  return getComputedStyle(document.documentElement)
    .getPropertyValue(sourceToken)
    .trim();
}

function choosePreset(
  token: PaletteToken,
  setColor: (color: string) => void,
  picker: HTMLInputElement | null,
) {
  setColor(`var(${token})`);
  const resolved = readPaletteToken(token);
  if (picker && resolved) picker.value = resolved;
}

export function TransitionLab() {
  const { lang, setLang, t } = useLang();
  const copy = labTranslations[lang];
  const [figure, setFigure] = useState<StippleFigure>(MANUAL_STIPPLE_FIGURE);
  const { width, height } = useViewport();
  const [travel, setTravel] = useState(CURTAIN_TRAVEL_MS);
  const [sweep, setSweep] = useState(CURTAIN_SWEEP_MS);
  const [state, setState] = useState<CurtainState>('out');
  const [pct, setPct] = useState(0);
  const [showFace, setShowFace] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [choreo, setChoreo] = useState<Choreography>('rise');
  const [backgroundColor, setBackgroundColor] = useState(DEFAULT_BACKGROUND);
  const [stapleColor, setStapleColor] = useState(DEFAULT_STAPLES);
  const backgroundPicker = useRef<HTMLInputElement>(null);
  const staplePicker = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  const phase = travel + sweep;

  const clear = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }, []);
  const at = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(() => clear, [clear]);

  useEffect(() => {
    const background = readPaletteToken('--synthetic-night');
    const staples = readPaletteToken('--old-white');
    if (backgroundPicker.current && background) {
      backgroundPicker.current.value = background;
    }
    if (staplePicker.current && staples) {
      staplePicker.current.value = staples;
    }
  }, []);

  /* the real thing: rods enter while the logo counts up, then carry on out */
  const playLoader = useCallback(() => {
    clear();
    setShowFace(true);
    setPct(0);
    setState('out');
    at(0, () => setState('covering'));
    at(phase, () => setState('covered'));
    const steps = 26;
    for (let i = 1; i <= steps; i++) {
      at((1400 / steps) * i, () => setPct(Math.round((i / steps) * 100)));
    }
    at(1400 + 260, () => {
      setShowFace(false);
      setState('leaving');
    });
    at(1400 + 260 + phase, () => setState('out'));
  }, [at, clear, phase]);

  /* the real thing: rods in, route swaps behind them, rods carry on out */
  const playTransition = useCallback(() => {
    clear();
    setShowFace(false);
    setState('covering');
    at(phase, () => setState('covered'));
    at(phase + HOLD_MS, () => setState('leaving'));
    at(phase + HOLD_MS + phase, () => setState('out'));
  }, [at, clear, phase]);

  const step = useCallback(
    (next: CurtainState) => {
      clear();
      setShowFace(false);
      setState(next);
    },
    [clear],
  );

  return (
    <main className='lab' style={{ background: backgroundColor }}>
      <div className='lab-page'>
        <p className='lab-eyebrow'>{copy.eyebrow}</p>
        <div role='group' aria-label={t.common.language} className='lab-controls'>
          <button className='lab-btn' aria-pressed={lang === 'ES'} onClick={() => setLang('ES')}>ES</button>
          <button className='lab-btn' aria-pressed={lang === 'EN'} onClick={() => setLang('EN')}>EN</button>
        </div>
        <h1 className='lab-title'>
          {copy.title}
          <br />
          {copy.titleEnd}
        </h1>
        <p className='lab-note'>
          {copy.intro}
        </p>

        <div className='lab-controls'>
          <button className='lab-btn lab-btn-go' onClick={playLoader}>
            {copy.playLoader}
          </button>
          <button className='lab-btn lab-btn-go' onClick={playTransition}>
            {copy.playTransition}
          </button>
          <span className='lab-sep' />
          <button
            className={`lab-btn ${choreo === 'rise' ? 'is-on' : ''}`}
            onClick={() => setChoreo('rise')}
          >
            {copy.rise}
          </button>
          <button
            className={`lab-btn ${choreo === 'sweep' ? 'is-on' : ''}`}
            onClick={() => setChoreo('sweep')}
          >
            {copy.sweep}
          </button>
          <span className='lab-sep' />
          <button className='lab-btn' onClick={() => step('covering')}>
            {copy.fill}
          </button>
          <button className='lab-btn' onClick={() => step('leaving')}>
            {copy.empty}
          </button>
          <button className='lab-btn' onClick={() => step('out')}>
            {copy.reset}
          </button>
        </div>

        <div className='lab-colors'>
          <div className='lab-color-control'>
            <label className='lab-color-head'>
              <span>{copy.background}</span>
              <input
                ref={backgroundPicker}
                type='color'
                aria-label={copy.background}
                onInput={(event) => setBackgroundColor(event.currentTarget.value)}
              />
            </label>
            <div className='lab-swatches'>
              {COLOR_PRESETS.map((preset) => {
                const value = `var(${preset.token})`;
                return (
                  <button
                    key={preset.token}
                    type='button'
                    className={`lab-swatch ${backgroundColor === value ? 'is-selected' : ''}`}
                    aria-label={copy.backgroundPreset.replace('{color}', copy.colors[preset.token])}
                    title={copy.colors[preset.token]}
                    style={{ background: value }}
                    onClick={() =>
                      choosePreset(
                        preset.token,
                        setBackgroundColor,
                        backgroundPicker.current,
                      )
                    }
                  />
                );
              })}
            </div>
          </div>

          <div className='lab-color-control'>
            <label className='lab-color-head'>
              <span>{copy.staples}</span>
              <input
                ref={staplePicker}
                type='color'
                aria-label={copy.staples}
                onInput={(event) => setStapleColor(event.currentTarget.value)}
              />
            </label>
            <div className='lab-swatches'>
              {COLOR_PRESETS.map((preset) => {
                const value = `var(${preset.token})`;
                return (
                  <button
                    key={preset.token}
                    type='button'
                    className={`lab-swatch ${stapleColor === value ? 'is-selected' : ''}`}
                    aria-label={copy.staplePreset.replace('{color}', copy.colors[preset.token])}
                    title={copy.colors[preset.token]}
                    style={{ background: value }}
                    onClick={() =>
                      choosePreset(
                        preset.token,
                        setStapleColor,
                        staplePicker.current,
                      )
                    }
                  />
                );
              })}
            </div>
          </div>

          <button
            type='button'
            className='lab-btn lab-color-reset'
            onClick={() => {
              choosePreset(
                '--synthetic-night',
                setBackgroundColor,
                backgroundPicker.current,
              );
              choosePreset('--old-white', setStapleColor, staplePicker.current);
            }}
          >
            {copy.resetColors}
          </button>
        </div>

        <div className='lab-sliders'>
          <label className='lab-slider'>
            <span>
              {copy.travel}
              <b>{travel}ms</b>
            </span>
            <input
              type='range'
              min={200}
              max={1600}
              step={20}
              value={travel}
              onChange={(e) => setTravel(Number(e.target.value))}
            />
          </label>
          <label className='lab-slider'>
            <span>
              {copy.sweepTime}
              <b>{sweep}ms</b>
            </span>
            <input
              type='range'
              min={0}
              max={1600}
              step={20}
              value={sweep}
              onChange={(e) => setSweep(Number(e.target.value))}
            />
          </label>
          {FIGURE_KNOBS.map((k) => {
            /* Fast Refresh can preserve a figure object created before a new
               knob existed. Keep every range controlled even in that stale
               state, then let the next edit fold the key into the object. */
            const value = figure[k.key] ?? MANUAL_STIPPLE_FIGURE[k.key];
            return (
              <label className='lab-slider' key={String(k.key)}>
                <span>
                  {copy.knobs[k.key]}
                  <b>
                    {value}
                    {k.unit}
                  </b>
                </span>
                <input
                  type='range'
                  min={k.min}
                  max={k.max}
                  step={k.step}
                  value={value}
                  onChange={(e) =>
                    setFigure((f) => ({
                      ...f,
                      [k.key]: Number(e.target.value),
                    }))
                  }
                />
              </label>
            );
          })}
          <div className='lab-figure-actions'>
            <button
              className='lab-btn'
              onClick={() => setFigure(STIPPLE_FIGURE)}
            >
              {copy.uniform}
            </button>
            <button
              className='lab-btn'
              onClick={() => setFigure(MANUAL_STIPPLE_FIGURE)}
            >
              {copy.manual}
            </button>
            <button
              className='lab-btn'
              onClick={() => {
                const out = JSON.stringify(
                  {
                    figure,
                    colors: {
                      background: backgroundColor,
                      staples: stapleColor,
                    },
                  },
                  null,
                  2,
                );
                navigator.clipboard?.writeText(out);
                setCopied(out);
              }}
            >
              {copy.copy}
            </button>
          </div>
          {copied && <pre className='lab-copied'>{copied}</pre>}

          <p className='lab-total'>
            {copy.phase} <b>{phase}ms</b>. {copy.duration} {HOLD_MS}ms {copy.pause} <b>{phase * 2 + HOLD_MS}ms</b>.
            {' '}{copy.note}
          </p>
        </div>
      </div>

      <StapleCurtain
        state={state}
        height={height}
        width={width}
        color={stapleColor}
        backdrop={backgroundColor}
        travelMs={travel}
        sweepMs={sweep}
        figure={figure}
        choreography={choreo}
        /* above the layout's own curtain, so the two can never fight */
        zIndex={2147483100}
      >
        {showFace && <LoaderFace pct={pct} />}
      </StapleCurtain>

      <style>{`
        .lab { min-height: 100svh; background: var(--synthetic-night); }
        .lab-page { max-width: 720px; padding: 72px 32px 120px; }
        .lab-eyebrow {
          margin: 0;
          font-family: var(--font-mono);
          font-size: 10px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--candy-apple);
        }
        .lab-title {
          margin: 20px 0 0;
          font-family: var(--font-display);
          font-weight: 600;
          font-size: clamp(48px, 9vw, 96px);
          line-height: 0.82;
          letter-spacing: -0.05em;
          color: var(--old-white);
        }
        .lab-note {
          margin: 24px 0 0;
          max-width: 46ch;
          font-family: var(--font-mono);
          font-size: 12px;
          line-height: 18px;
          color: rgba(233,230,212,0.56);
        }
        .lab-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-top: 40px;
        }
        .lab-sep { width: 1px; height: 22px; background: var(--steel); margin: 0 8px; }
        .lab-btn {
          height: 34px;
          padding: 0 16px;
          border: 1px solid var(--steel);
          background: transparent;
          color: var(--old-white);
          font-family: var(--font-mono);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          cursor: pointer;
        }
        .lab-btn:hover { background: rgba(233,230,212,0.08); }
        .lab-btn.is-on { background: var(--old-white); border-color: var(--old-white); color: var(--synthetic-night); }
        .lab-btn-go {
          background: var(--vintage-gold);
          border-color: var(--vintage-gold);
          color: var(--synthetic-night);
        }
        .lab-btn-go:hover { background: var(--old-white); border-color: var(--old-white); }

        .lab-colors {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          max-width: 420px;
          margin-top: 44px;
        }
        .lab-color-control {
          padding: 12px;
          border: 1px solid var(--steel);
          background: var(--night-32);
        }
        .lab-color-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          font-family: var(--font-mono);
          font-size: 10px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--old-white);
        }
        .lab-color-head input {
          width: 36px;
          height: 28px;
          padding: 2px;
          border: 1px solid var(--steel);
          background: transparent;
        }
        .lab-swatches { display: flex; gap: 6px; margin-top: 12px; }
        .lab-swatch {
          width: 28px;
          height: 28px;
          padding: 0;
          border: 1px solid var(--steel);
        }
        .lab-swatch.is-selected {
          outline: 2px solid var(--old-white);
          outline-offset: 2px;
        }
        .lab-color-reset { grid-column: 1 / -1; justify-self: start; }

        .lab-sliders { margin-top: 44px; display: flex; flex-direction: column; gap: 22px; }
        .lab-slider { display: flex; flex-direction: column; gap: 8px; max-width: 420px; }
        .lab-slider span {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          font-family: var(--font-mono);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: rgba(233,230,212,0.72);
        }
        .lab-slider b { color: var(--vintage-gold); font-weight: 500; }
        .lab-slider input { width: 100%; accent-color: var(--candy-apple); }
        .lab-figure-actions { display: flex; gap: 8px; margin-top: 4px; }
        .lab-copied {
          margin: 0;
          padding: 12px 14px;
          max-width: 420px;
          border: 1px solid var(--steel);
          background: rgba(233,230,212,0.04);
          font-family: var(--font-mono);
          font-size: 11px;
          line-height: 16px;
          color: var(--vintage-gold);
          overflow-x: auto;
        }
        .lab-total {
          margin: 4px 0 0;
          max-width: 52ch;
          font-family: var(--font-mono);
          font-size: 11px;
          line-height: 17px;
          color: rgba(233,230,212,0.56);
        }
        .lab-total b { color: var(--old-white); font-weight: 500; }
      `}</style>
    </main>
  );
}
