'use client';

import { Pagination } from '@astryxdesign/core/Pagination';
import { useState, type FocusEvent, type KeyboardEvent } from 'react';
import { SpotlightList } from './spotlight-list';
import { SpotlightSlideView } from './spotlight-slide';
import type { SlideView, SpotlightLabels } from './types';
import { useRotation } from './use-rotation';

/**
 * The home hero, laid out like the Epic Games Store's: a large banner that moves on by itself, and
 * on desktop the list of slides beside it. Phones swipe the banner and use the dots. It stops while
 * pointed at or focused.
 */
export function SpotlightCarousel({ slides, labels }: { slides: SlideView[]; labels: SpotlightLabels }) {
  const [isHovered, setHovered] = useState(false);
  const [isFocused, setFocused] = useState(false);
  const count = slides.length;
  const { track, active, go, onScroll, onGrab, progress } = useRotation(count, isHovered || isFocused);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    // the dots handle their own arrows
    if (e.defaultPrevented) return;
    e.preventDefault();
    go(active + (e.key === 'ArrowRight' ? 1 : -1));
  };
  const onBlur = (e: FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); };

  return (
    <section
      aria-label={labels.region}
      aria-roledescription="carousel"
      className="flex flex-col gap-2"
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <div className={count > 1 ? 'grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]' : 'grid'}>
        <div ref={track} onScroll={onScroll} onPointerDown={onGrab} onWheel={onGrab} aria-live={progress === null || isHovered || isFocused ? 'polite' : 'off'} className="scrollbar-none flex min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
          {slides.map((s, i) => (
            <div key={s.id} role="group" aria-roledescription="slide" aria-label={labels.slideOf.replace('{n}', String(i + 1)).replace('{m}', String(count))} inert={i !== active} className="w-full shrink-0 snap-start snap-always">
              <SpotlightSlideView slide={s} isEager={i === 0} />
            </div>
          ))}
        </div>
        {/* the column is as tall as the banner and scrolls: ten slides would otherwise stretch the row */}
        {count > 1 && <div className="relative max-lg:hidden"><div className="scrollbar-none absolute inset-0 overflow-y-auto"><SpotlightList slides={slides} active={active} progress={progress} onSelect={go} /></div></div>}
      </div>
      {count > 1 && (
        <div className="flex justify-center">
          <Pagination variant="dots" size="sm" label={labels.region} page={active + 1} totalPages={count} onChange={(p) => go(p - 1)} />
        </div>
      )}
    </section>
  );
}
