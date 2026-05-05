"use client";

import { useEffect, useRef } from "react";

export function PixelCursor() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;

    let x = 0;
    let y = 0;
    let raf = 0;
    let pending = false;

    const flush = () => {
      pending = false;
      c.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const onMove = (e: MouseEvent) => {
      x = e.clientX - 2;
      y = e.clientY - 2;
      if (!pending) {
        pending = true;
        raf = requestAnimationFrame(flush);
      }
    };
    const onDown = () => c.classList.add("click");
    const onUp = () => c.classList.remove("click");

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
    };
  }, []);

  return (
    <div ref={ref} id="pixel-cursor" aria-hidden>
      <svg
        className="cursor-inner"
        viewBox="0 0 18 22"
        width="18"
        height="22"
        shapeRendering="crispEdges"
      >
        <path
          d="M2 2 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h-3 v1 h2 v1 h1 v1 h1 v1 h-1 v1 h-2 v-1 h-1 v-1 h-1 v-1 h-1 v-1 h-1 v1 h-1 v1 h-1 v-15 z"
          fill="#1F1F1B"
        />
        <rect x="3" y="3" width="1" height="13" fill="#E9E6D4" />
        <rect x="4" y="4" width="1" height="11" fill="#E9E6D4" />
        <rect x="5" y="5" width="1" height="9" fill="#E9E6D4" />
        <rect x="6" y="6" width="1" height="7" fill="#E9E6D4" />
        <rect x="7" y="7" width="1" height="5" fill="#E9E6D4" />
        <rect x="8" y="8" width="1" height="3" fill="#E9E6D4" />
        <rect x="9" y="9" width="1" height="2" fill="#E9E6D4" />
        <rect x="6" y="13" width="1" height="2" fill="#E9E6D4" />
        <rect x="7" y="13" width="1" height="3" fill="#E9E6D4" />
        <rect x="8" y="14" width="1" height="3" fill="#E9E6D4" />
        <rect x="9" y="15" width="1" height="2" fill="#E9E6D4" />
        <rect x="10" y="14" width="1" height="2" fill="#E9E6D4" />
        <rect x="11" y="13" width="1" height="1" fill="#E9E6D4" />
        <rect x="10" y="12" width="1" height="1" fill="#E9E6D4" />
        <rect x="11" y="12" width="1" height="1" fill="#E9E6D4" />
      </svg>
    </div>
  );
}

export function PixelGridBg() {
  return <div id="pixel-grid-bg" aria-hidden />;
}

export function RightRail() {
  return <div id="right-rail" aria-hidden />;
}
