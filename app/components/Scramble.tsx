"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "./i18n";

const CHARS =
  "!<>-_\\/[]{}—=+*^?#________ABCDEFGHIJKLMNOPQRSTUVWXYZ";

type Cancel = () => void;

function runScramble(
  from: string,
  to: string,
  ms: number,
  onTick: (s: string) => void,
  onDone: () => void,
): Cancel {
  const startedAt = performance.now();
  const fromLen = from.length;
  const toLen = to.length;
  const maxLen = Math.max(fromLen, toLen);
  const queue: { f: string; t: string; s: number; e: number; c: string }[] = [];
  for (let i = 0; i < maxLen; i++) {
    const f = from[i] ?? "";
    const t = to[i] ?? "";
    const s = Math.floor(Math.random() * (ms * 0.4));
    const e =
      s + Math.floor(ms * 0.3 + Math.random() * ms * 0.5);
    queue.push({ f, t, s, e, c: "" });
  }
  let raf = 0;
  let alive = true;

  const step = (now: number) => {
    if (!alive) return;
    const elapsed = now - startedAt;
    let out = "";
    let done = 0;
    for (let i = 0; i < queue.length; i++) {
      const q = queue[i];
      if (elapsed >= q.e) {
        done++;
        // Slot resolved: only present if it exists in the target. Slots that
        // existed only in `from` (i >= toLen) are dropped — letting the
        // visible length shrink to `toLen`.
        if (i < toLen) out += q.t;
      } else if (elapsed >= q.s) {
        if (!q.c || Math.random() < 0.3) {
          q.c = CHARS[Math.floor(Math.random() * CHARS.length)];
        }
        out += q.c;
      } else {
        // Before scramble starts: only slots that exist in `from` show. Slots
        // that exist only in `to` (i >= fromLen) appear when their q.s hits.
        if (i < fromLen) out += q.f;
      }
    }
    onTick(out);
    if (done === queue.length) {
      onDone();
    } else {
      raf = requestAnimationFrame(step);
    }
  };
  raf = requestAnimationFrame(step);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
  };
}

const DEFAULT_MS = 550;

/**
 * Renders a string that scrambles char-by-char from the previous value to the
 * new value whenever the language toggle fires. Other re-renders (e.g. value
 * changes from interval-driven state) snap without animation.
 */
export function S({
  value,
  durationMs = DEFAULT_MS,
}: {
  value: string;
  durationMs?: number;
}) {
  const { langTick } = useLang();
  const [display, setDisplay] = useState(value);
  const prevTickRef = useRef(langTick);
  const prevDisplayRef = useRef(value);

  useEffect(() => {
    if (prevTickRef.current !== langTick) {
      prevTickRef.current = langTick;
      const cancel = runScramble(
        prevDisplayRef.current,
        value,
        durationMs,
        (s) => {
          prevDisplayRef.current = s;
          setDisplay(s);
        },
        () => {
          prevDisplayRef.current = value;
          setDisplay(value);
        },
      );
      return cancel;
    }
    prevDisplayRef.current = value;
    setDisplay(value);
  }, [langTick, value, durationMs]);

  return <>{display}</>;
}

const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");

/**
 * Variant of `<S>` for strings containing inline HTML (e.g. <b> tags).
 * During scramble the tags are stripped so the animation is char-by-char on
 * plain text. Once the scramble lands, the real HTML is injected.
 */
export function SHtml({
  html,
  durationMs = DEFAULT_MS,
}: {
  html: string;
  durationMs?: number;
}) {
  const { langTick } = useLang();
  const [scrambling, setScrambling] = useState<string | null>(null);
  const prevTickRef = useRef(langTick);
  const prevPlainRef = useRef(stripTags(html));

  useEffect(() => {
    if (prevTickRef.current !== langTick) {
      prevTickRef.current = langTick;
      const target = stripTags(html);
      const cancel = runScramble(
        prevPlainRef.current,
        target,
        durationMs,
        (s) => {
          prevPlainRef.current = s;
          setScrambling(s);
        },
        () => {
          prevPlainRef.current = target;
          setScrambling(null);
        },
      );
      return cancel;
    }
    prevPlainRef.current = stripTags(html);
  }, [langTick, html, durationMs]);

  if (scrambling !== null) return <span>{scrambling}</span>;
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
