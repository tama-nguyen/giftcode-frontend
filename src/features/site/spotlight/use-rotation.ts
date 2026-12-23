'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

export const ROTATE_MS = 7000;
const TICK_MS = 100;
const REDUCE = '(prefers-reduced-motion: reduce)';

function subscribe(cb: () => void) {
  const query = window.matchMedia(REDUCE);
  query.addEventListener('change', cb);
  return () => query.removeEventListener('change', cb);
}
const useReducedMotion = () => useSyncExternalStore(subscribe, () => window.matchMedia(REDUCE).matches, () => false);

/**
 * The carousel's state over a scroll-snap track: which slide shows, how long it has shown, and moving
 * between them. A swipe scrolls the track itself, and `onScroll` follows it. Pausing keeps the time
 * already spent; reduced motion turns the clock off.
 */
export function useRotation(count: number, isPaused: boolean) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const spent = useRef(0);
  const current = useRef(0);
  /** the slide a programmatic scroll is heading to; the positions passed on the way are not choices */
  const heading = useRef<number | null>(null);
  const isReduced = useReducedMotion();

  const show = useCallback((i: number) => {
    current.current = i;
    spent.current = 0;
    setActive(i);
    setElapsed(0);
  }, []);

  const go = useCallback((index: number) => {
    const next = (index + count) % count;
    const el = track.current;
    if (el && next !== current.current) {
      heading.current = next;
      el.scrollTo({ left: next * el.clientWidth, behavior: isReduced ? 'auto' : 'smooth' });
    }
    show(next);
  }, [count, isReduced, show]);

  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el?.clientWidth) return;
    const at = el.scrollLeft / el.clientWidth;
    const i = Math.round(at);
    if (heading.current !== null) {
      if (Math.abs(at - heading.current) < 0.02) heading.current = null;
      return;
    }
    if (i !== current.current) show(i);
  }, [show]);

  /** the reader took hold of the track: follow it again, wherever a running scroll was going */
  const onGrab = useCallback(() => { heading.current = null; }, []);

  const runs = count > 1 && !isReduced;
  useEffect(() => {
    if (!runs || isPaused) return;
    const id = setInterval(() => {
      spent.current += TICK_MS;
      if (spent.current >= ROTATE_MS) go(current.current + 1);
      else setElapsed(spent.current);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [runs, isPaused, go]);

  return { track, active, go, onScroll, onGrab, progress: runs ? (elapsed / ROTATE_MS) * 100 : null };
}
