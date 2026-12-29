'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useDroppable } from '@dnd-kit/core';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useAdminQuery } from '../hooks';
import { PREVIEW_PAGE, PREVIEW_WINDOW } from './board-dnd';
import { stillPage } from './preview-page';

/** A place for an ad on the page: its box in pixels of the admin screen. */
export interface Spot { key: string; left: number; top: number; width: number; height: number }
type Props = { path: string; width: number; /** What the page shows in a slot. */ content: (key: string) => ReactNode; /** What lies over the slots, unscaled. */ children: (spots: Spot[]) => ReactNode; corner?: ReactNode; /** The slots that can be seen on the page at `path`. */ onSpots: (path: string, keys: string[]) => void };

interface Still { path: string; html: string }
async function readPage(path: string): Promise<Still> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${res.status}`);
  return { path, html: stillPage(await res.text()) };
}

/**
 * The real public page, scaled to fit. It comes in as text and is shown without scripts, so the public pages keep
 * refusing to be framed by anyone. Being on this origin, its ad slots can be filled and measured from here.
 */
export function PageFrame({ path, width, corner, ...rest }: Props) {
  const { data, error } = useAdminQuery(['ad-preview', path], () => readPage(path));
  const box = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new ResizeObserver(() => setFit({ width: el.clientWidth, height: el.clientHeight }));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  useEffect(() => { box.current?.scrollTo(0, 0); }, [path, width]);

  const shown = data?.path === path ? data : null;
  return (
    <div className="relative">
      <div ref={box} {...{ [PREVIEW_WINDOW]: '' }} className="h-[75dvh] overflow-x-hidden overflow-y-auto">
        {error && <EmptyState title="Chưa tải được trang này" description="Thử lại sau, hoặc chọn trang khác." />}
        {!shown && !error && <Skeleton height={600} />}
        {shown && fit.width > 0 && <StillFrame key={path} still={shown} width={width} scale={Math.min(1, fit.width / width)} view={fit.height} {...rest} />}
        {/* the last slot can be scrolled clear of the corner card */}
        {corner && <div className="h-40" />}
      </div>
      {corner && <div className="absolute bottom-4 right-6 w-72">{corner}</div>}
    </div>
  );
}

/**
 * The page scrolls inside its frame, as in a browser, so its header and side column stick by themselves. The
 * preview window beside it only holds a scrollbar as long as the page: on scroll the frame shows the same
 * place. Moving the sticky parts by script instead always lagged the scroll by a frame and shook (owner
 * 2026-12-28, again 2026-12-29 with a trackpad).
 */
function StillFrame({ still, width, scale, view, content, children, onSpots }: Pick<Props, 'width' | 'content' | 'children' | 'onSpots'> & { still: Still; scale: number; /** Height of the preview window. */ view: number }) {
  const { setNodeRef } = useDroppable({ id: PREVIEW_PAGE });
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(900);
  const [marks, setMarks] = useState<{ key: string; el: HTMLElement }[]>([]);
  const [spots, setSpots] = useState<Spot[]>([]);

  // the load event waits for every picture, so the slots are taken as soon as the document is there
  useEffect(() => {
    let timer = 0;
    const look = () => {
      const doc = frame.current?.contentDocument;
      if (doc?.URL !== 'about:srcdoc' || doc.readyState === 'loading') { timer = requestAnimationFrame(look); return; }
      setMarks([...doc.querySelectorAll<HTMLElement>('[data-ad-spot]')].map((el) => ({ key: el.dataset['adSpot']!, el })));
    };
    look();
    return () => cancelAnimationFrame(timer);
  }, []);

  /** Where the slots are now, in the frame's own viewport, which is what the layer over it covers. */
  const place = useCallback(() => {
    const next = marks.flatMap(({ key, el }) => {
      const r = el.getBoundingClientRect();
      return r.width ? [{ key, left: r.left * scale, top: r.top * scale, width: r.width * scale, height: r.height * scale }] : [];
    });
    setSpots(next);
    return next;
  }, [marks, scale]);

  const measure = useCallback(() => {
    const doc = frame.current?.contentDocument;
    if (!doc?.body) return;
    setHeight(doc.documentElement.scrollHeight);
    onSpots(still.path, place().map((s) => s.key));
  }, [still.path, onSpots, place]);

  // the window scrolls, the page follows: the frame never moves on screen, so nothing in it can lag
  useEffect(() => {
    const scroller = frame.current?.closest(`[${PREVIEW_WINDOW}]`);
    if (!scroller) return;
    const onScroll = () => {
      const page = frame.current?.contentDocument?.scrollingElement;
      if (page) page.scrollTop = scroller.scrollTop / scale;
      place();
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [scale, place]);

  useEffect(() => {
    const body = marks[0]?.el.ownerDocument.body;
    if (!body) return;
    const seen = new ResizeObserver(measure);
    seen.observe(body);
    marks.forEach(({ el }) => seen.observe(el));
    return () => seen.disconnect();
  }, [marks, measure]);

  const shown = Math.min(view, height * scale);
  return (
    <div style={{ height: height * scale }}>
      <div ref={setNodeRef} className="sticky top-0 mx-auto overflow-hidden" style={{ width: width * scale, height: shown }}>
        <iframe ref={frame} title="Xem trước trang công khai" srcDoc={still.html} sandbox="allow-same-origin" inert tabIndex={-1} className="block origin-top-left" style={{ width, height: shown / scale, transform: `scale(${scale})` }} />
        {marks.map(({ key, el }) => createPortal(content(key), el, key))}
        <div className="absolute inset-0">{children(spots)}</div>
      </div>
    </div>
  );
}
