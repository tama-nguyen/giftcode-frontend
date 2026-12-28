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

/** What stays in view while the page scrolls (header, menu, side banner). `room` is how far it may travel. */
interface Follower { el: HTMLElement; top: number; stick: number; room: number }
function followersOf(doc: Document): Follower[] {
  const view = doc.defaultView!;
  return [...doc.querySelectorAll<HTMLElement>('.sticky')].flatMap((el) => {
    const style = view.getComputedStyle(el);
    if (style.position !== 'sticky' || !el.offsetWidth) return [];
    const [own, parent] = [el.getBoundingClientRect(), el.parentElement!.getBoundingClientRect()];
    return [{ el, top: own.top, stick: parseFloat(style.top) || 0, room: Math.max(0, parent.bottom - own.bottom) }];
  });
}
/** The frame is as tall as the page and never scrolls, so what sticks is moved by hand. */
function follow(list: Follower[], scrolled: number) {
  for (const { el, top, stick, room } of list) {
    el.style.position = 'relative';
    el.style.top = `${Math.min(room, Math.max(0, scrolled + stick - top))}px`;
  }
}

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
  const [fit, setFit] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new ResizeObserver(() => setFit(el.clientWidth));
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
        {shown && fit > 0 && <StillFrame key={path} still={shown} width={width} scale={Math.min(1, fit / width)} {...rest} />}
        {/* the last slot can be scrolled clear of the corner card */}
        {corner && <div className="h-40" />}
      </div>
      {corner && <div className="absolute bottom-4 right-6 w-72">{corner}</div>}
    </div>
  );
}

/** How far the preview window is scrolled: the window is the frame's scrolling ancestor. */
const scrolledOf = (el: Element | null) => el?.closest(`[${PREVIEW_WINDOW}]`)?.scrollTop ?? 0;

function StillFrame({ still, width, scale, content, children, onSpots }: Pick<Props, 'width' | 'content' | 'children' | 'onSpots'> & { still: Still; scale: number }) {
  const { setNodeRef } = useDroppable({ id: PREVIEW_PAGE });
  const frame = useRef<HTMLIFrameElement>(null);
  const followers = useRef<Follower[]>([]);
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
    if (!doc?.body || !doc.defaultView) return;
    // positions are read with everything back in its own place, then moved to where the scroll puts it
    followers.current.forEach(({ el }) => { el.style.position = ''; el.style.top = ''; });
    setHeight(doc.body.offsetHeight);
    followers.current = followersOf(doc);
    follow(followers.current, scrolledOf(frame.current) / scale);
    onSpots(still.path, place().map((s) => s.key));
  }, [scale, still.path, onSpots, place]);

  // On scroll only what sticks moves, in the scroll event itself. Through React state the header and the side
  // column followed a frame or two after the page and shook (owner 2026-12-28).
  useEffect(() => {
    const view = frame.current?.closest(`[${PREVIEW_WINDOW}]`);
    if (!view) return;
    const onScroll = () => { follow(followers.current, view.scrollTop / scale); place(); };
    view.addEventListener('scroll', onScroll, { passive: true });
    return () => view.removeEventListener('scroll', onScroll);
  }, [scale, place]);

  useEffect(() => {
    const body = marks[0]?.el.ownerDocument.body;
    if (!body) return;
    const seen = new ResizeObserver(measure);
    seen.observe(body);
    marks.forEach(({ el }) => seen.observe(el));
    return () => seen.disconnect();
  }, [marks, measure]);

  return (
    <div ref={setNodeRef} className="relative mx-auto overflow-hidden" style={{ width: width * scale, height: height * scale }}>
      <iframe ref={frame} title="Xem trước trang công khai" srcDoc={still.html} sandbox="allow-same-origin" inert tabIndex={-1} className="block origin-top-left" style={{ width, height, transform: `scale(${scale})` }} />
      {marks.map(({ key, el }) => createPortal(content(key), el, key))}
      <div className="absolute inset-0">{children(spots)}</div>
    </div>
  );
}
