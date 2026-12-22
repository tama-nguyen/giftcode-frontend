import { cn } from '@/ui/lib/cn';

/** A gift-code ticket on a brand tile. */
export const LogoMark = ({ className }: { className?: string }) => (
  <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-control bg-brand text-on-brand', className)}>
    <svg viewBox="0 0 24 24" className="size-[62%]" fill="none">
      <path d="M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.7a2.5 2.5 0 0 0 0 4.6V16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1.7a2.5 2.5 0 0 0 0-4.6z" fill="currentColor" />
      <path d="M15 8.5v7" stroke="var(--brand)" strokeWidth="1.8" strokeDasharray="1.8 1.6" />
    </svg>
  </span>
);
