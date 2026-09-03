'use client';

import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from 'react';
import { useT } from './i18n';
import type { Beep } from './sound';
import { DOCK_EDGES, dockTarget, getDockPosition, getServerDockPosition, restoreDockPosition, setDockPosition, subscribeDock, type DockEdge } from './dockPosition';
import './DockableRail.css';

interface DockableRailProps {
  children: ReactNode;
  language: ReactNode;
  beep: Beep;
}

interface DragSession {
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
  zoom: number;
  width: number;
  height: number;
  grabX: number;
  grabY: number;
  anchorX: number;
  anchorY: number;
  target: DockEdge;
}

export function DockableRail({ children, language, beep }: DockableRailProps) {
  const copy = useT().landing.dock;
  const edge = useSyncExternalStore(subscribeDock, getDockPosition, getServerDockPosition);
  const rail = useRef<HTMLElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const drag = useRef<DragSession | null>(null);
  const flipState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const suppressClick = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<DockEdge | null>(null);
  const visibleEdge = preview ?? edge;

  const followPointer = (session: DragSession) => {
    if (!rail.current) return;
    rail.current.style.transform = `translate3d(${(session.x - session.anchorX) / session.zoom}px, ${(session.y - session.anchorY) / session.zoom}px, 0)`;
  };

  const alignGrip = useEffectEvent(() => {
    const session = drag.current;
    if (!session?.moved || !rail.current || !handle.current) return;
    const frameRect = rail.current.getBoundingClientRect();
    const gripRect = handle.current.getBoundingClientRect();
    session.anchorX = gripRect.left - frameRect.left + session.grabX * gripRect.width;
    session.anchorY = gripRect.top - frameRect.top + session.grabY * gripRect.height;
    followPointer(session);
  });

  useLayoutEffect(() => {
    gsap.registerPlugin(Flip);
    restoreDockPosition();
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.navDock = visibleEdge;
    if (dragging) {
      document.documentElement.dataset.navDragging = 'true';
      alignGrip();
    } else {
      delete document.documentElement.dataset.navDragging;
    }
    const previous = flipState.current;
    flipState.current = null;
    const notifyLayout = () => window.dispatchEvent(new Event('resize'));
    const ctx = gsap.context(() => {
      if (previous && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animation.current = Flip.from(previous, {
          duration: 0.8,
          ease: 'power2.inOut',
          nested: true,
          scale: false,
          // Keep the actual grabbed point under the pointer while the cells
          // move around it. Reads are batched before the outer transform write.
          onUpdate: alignGrip,
          onComplete: notifyLayout,
        });
        alignGrip();
      } else {
        notifyLayout();
      }
    }, rail);
    return () => { ctx.revert(); animation.current = null; };
  }, [visibleEdge, dragging]);

  const captureLayout = () => {
    const elements = rail.current?.querySelectorAll('[data-dock-piece]');
    // The installed Flip supports kill:false. Capture the *visible* pose before
    // interrupting, instead of completing the old animation and jumping ahead.
    const captureOptions = { props: 'opacity', kill: false };
    if (elements) flipState.current = Flip.getState(elements, captureOptions);
    animation.current?.kill();
    document.documentElement.dataset.navAnimate = 'true';
  };

  const releasePointer = (session: DragSession) => {
    // Capture on a stable element: changing the rail orientation cannot lose it.
    if (document.documentElement.hasPointerCapture(session.pointerId)) {
      document.documentElement.releasePointerCapture(session.pointerId);
    }
  };

  const finishDrag = (commit: boolean) => {
    const session = drag.current;
    if (!session) return;
    if (session.moved) {
      captureLayout();
      suppressClick.current = true;
    }
    drag.current = null;
    releasePointer(session);
    rail.current?.style.removeProperty('transform');
    delete document.documentElement.dataset.navDragging;
    setDragging(false);
    setPreview(null);
    if (session.moved && commit) {
      beep('click');
      setDockPosition(session.target);
    }
  };

  const cancelDrag = useEffectEvent(() => {
    finishDrag(false);
    setMenuOpen(false);
  });

  useEffect(() => {
    const cancel = () => cancelDrag();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && (drag.current || rail.current?.querySelector('#dock-position-options'))) {
        cancel();
        handle.current?.focus();
      }
    };
    const onOutside = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !rail.current?.contains(event.target)) setMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 761px)');
    const onResize = () => {
      const session = drag.current;
      if (session && (session.width !== window.innerWidth || session.height !== window.innerHeight)) cancel();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('blur', cancel);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('resize', onResize);
    document.addEventListener('pointerdown', onOutside);
    desktop.addEventListener('change', cancel);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('blur', cancel);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerdown', onOutside);
      desktop.removeEventListener('change', cancel);
      const session = drag.current;
      drag.current = null;
      if (session) releasePointer(session);
      delete document.documentElement.dataset.navDragging;
      delete document.documentElement.dataset.navAnimate;
      document.documentElement.dataset.navDock = getDockPosition();
    };
  }, []);

  const moveTo = (next: DockEdge) => {
    setMenuOpen(false);
    if (next === edge) return;
    captureLayout();
    beep('click');
    setDockPosition(next);
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !event.isPrimary || event.pointerType === 'touch') return;
    suppressClick.current = false;
    // Measure once, before dragging, to avoid layout reads on pointermove.
    const canvas = rail.current?.closest<HTMLElement>('#site-canvas');
    const zoom = canvas ? canvas.getBoundingClientRect().width / canvas.offsetWidth : 1;
    const grip = event.currentTarget.getBoundingClientRect();
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY,
      moved: false, zoom, width: window.innerWidth, height: window.innerHeight,
      grabX: (event.clientX - grip.left) / grip.width,
      grabY: (event.clientY - grip.top) / grip.height,
      anchorX: 0, anchorY: 0, target: edge,
    };
  };

  const onPointerMove = useEffectEvent((event: globalThis.PointerEvent) => {
    const session = drag.current;
    if (!session || session.pointerId !== event.pointerId) return;
    session.x = event.clientX;
    session.y = event.clientY;
    if (!session.moved && Math.hypot(session.x - session.startX, session.y - session.startY) < 3) return;
    const nextTarget = dockTarget(session.x, session.y, session.width, session.height, session.target);
    if (session.moved) followPointer(session);
    if (!session.moved || nextTarget !== session.target) captureLayout();
    if (!session.moved) {
      session.moved = true;
      setDragging(true);
      setMenuOpen(false);
      try { document.documentElement.setPointerCapture(session.pointerId); } catch { /* Window listeners also cover the viewport. */ }
    }
    session.target = nextTarget;
    setPreview(session.target);
    // Some window managers release capture outside the web view. Recover on
    // re-entry instead of leaving a stuck drag or discarding the last target.
    if (event.buttons === 0) finishDrag(true);
  });

  const onPointerUp = useEffectEvent((event: globalThis.PointerEvent) => {
    const session = drag.current;
    if (!session || session.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - session.startX, event.clientY - session.startY) >= 3) session.moved = true;
    session.target = dockTarget(event.clientX, event.clientY, session.width, session.height, session.target);
    finishDrag(true);
  });

  // Listen across the viewport as well as capturing the pointer: a fast drag
  // must keep working after leaving the small grip (including zoomed canvases).
  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove, true);
    window.addEventListener('pointerup', onPointerUp, true);
    return () => {
      window.removeEventListener('pointermove', onPointerMove, true);
      window.removeEventListener('pointerup', onPointerUp, true);
    };
  }, []);

  return (
    <>
      <aside ref={rail} className='hc-rail hc-dock' data-dock={visibleEdge} data-dragging={dragging || undefined} aria-label='90th'>
        <div className='hc-dock-frame' data-dock-piece>
          <div className='hc-dock-language' data-dock-piece>{language}</div>
          <button
            ref={handle}
            type='button'
            className='hc-dock-grip'
            data-dock-piece
            aria-label={copy.move}
            aria-expanded={menuOpen}
            aria-controls='dock-position-options'
            title={copy.hint}
            onPointerDown={onPointerDown}
            onClick={() => {
              if (suppressClick.current) { suppressClick.current = false; return; }
              setMenuOpen(!menuOpen);
            }}
            onKeyDown={(event) => {
              const keys: Record<string, DockEdge> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'top', ArrowDown: 'bottom' };
              if (keys[event.key]) { event.preventDefault(); moveTo(keys[event.key]); }
            }}
          >
            <span aria-hidden /><span aria-hidden /><span aria-hidden /><span aria-hidden />
          </button>
          {children}
        </div>
        {menuOpen && (
          <div id='dock-position-options' className='hc-dock-options' role='group' aria-label={copy.move}>
            <span>{copy.move}</span>
            {DOCK_EDGES.map((option) => (
              <button type='button' key={option} aria-pressed={edge === option} onClick={() => { moveTo(option); handle.current?.focus(); }}>
                <span className='hc-dock-mini' data-edge={option} aria-hidden />
                {copy[option]}
              </button>
            ))}
            <small>{copy.hint}</small>
          </div>
        )}
        <span className='hc-dock-sr' role='status'>{copy.position}: {copy[edge]}</span>
      </aside>
      {DOCK_EDGES.map((option) => (
        <div key={option} className='hc-dock-preview' data-edge={option} data-active={preview === option || undefined} hidden={!dragging} aria-hidden>
          <span>{copy[option]}{preview === option ? ` · ${copy.drop}` : ''}</span>
        </div>
      ))}
    </>
  );
}
