"use client";

import type { CSSProperties, MouseEvent, ReactNode } from "react";

type Size = "sm" | "md" | "lg";

const NIGHT = "#1F1F1B";
const OLD = "#E9E6D4";

const SIZES: Record<
  Size,
  { framePad: number; labelPadY: number; labelPadX: number; fontSize: number }
> = {
  sm: { framePad: 2, labelPadY: 6, labelPadX: 12, fontSize: 11 },
  md: { framePad: 5, labelPadY: 10, labelPadX: 20, fontSize: 13 },
  lg: { framePad: 6, labelPadY: 14, labelPadX: 26, fontSize: 14 },
};

/* Pixel-art arrow icon — "→|" tab/send arrow, matches reference image.
   Right-pointing arrow shaft + triangular head + vertical stop-bar at the
   right edge. Sharp edges, currentColor. */
function ArrowIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      style={{ display: "block" }}
    >
      {/* shaft */}
      <rect x="2" y="7" width="6" height="2" />
      {/* head */}
      <rect x="6" y="5" width="2" height="6" />
      <rect x="8" y="6" width="2" height="4" />
      <rect x="10" y="7" width="2" height="2" />
      {/* stop bar */}
      <rect x="12" y="4" width="2" height="8" />
    </svg>
  );
}

export function BrutalButton({
  href,
  target,
  rel,
  onClick,
  onMouseEnter,
  onMouseLeave,
  children,
  icon,
  size = "md",
  ariaLabel,
  style,
}: {
  href?: string;
  target?: string;
  rel?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  children: ReactNode;
  icon?: ReactNode;
  size?: Size;
  ariaLabel?: string;
  style?: CSSProperties;
}) {
  const s = SIZES[size];
  // Explicit square = label box height (padY*2 + fontSize, line-height: 1).
  // Avoids the aspect-ratio + flex stretch cross-axis circular calc bug.
  const tabSide = s.labelPadY * 2 + s.fontSize;

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-label={ariaLabel}
      className="brutal-btn"
      style={{
        display: "inline-flex",
        alignItems: "stretch",
        background: OLD,
        padding: s.framePad,
        gap: s.framePad,
        border: `1px solid ${NIGHT}`,
        textDecoration: "none",
        color: NIGHT,
        lineHeight: 1,
        // colours ease in and out slowly; the press stays snappy
        transition:
          "background-color 360ms cubic-bezier(0.65, 0, 0.35, 1)," +
          " border-color 360ms cubic-bezier(0.65, 0, 0.35, 1)," +
          " transform 80ms steps(2)",
        ...style,
      }}
    >
        {/* Label box — dark filled, cream text (matches reference) */}
        <span
          className="brutal-btn-label"
          style={{
            position: "relative",
            overflow: "hidden",
            background: NIGHT,
            color: OLD,
            padding: `${s.labelPadY}px ${s.labelPadX}px`,
            fontFamily: "var(--font-mono)",
            fontWeight: 700,
            fontSize: s.fontSize,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            display: "inline-flex",
            alignItems: "center",
            whiteSpace: "nowrap",
            lineHeight: 1,
          }}
        >
          <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
        </span>
        {/* Icon tab — cream filled, 1px night border, perfect square
            matching the label box height. */}
        <span
          aria-hidden
          className="brutal-btn-tab"
          style={{
            background: OLD,
            color: NIGHT,
            width: tabSide,
            height: tabSide,
            flex: "none",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span className="brutal-btn-arrow" style={{ display: "inline-flex" }}>
            {icon ?? <ArrowIcon size={Math.floor(tabSide * 0.55)} />}
          </span>
        </span>
    </a>
  );
}
