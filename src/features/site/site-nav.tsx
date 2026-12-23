'use client';

import { IconButton } from '@astryxdesign/core/IconButton';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';

export type NavItem = { href: string; label: string; external?: boolean };

const active = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

export function MobileNav({ items, labels }: { items: NavItem[]; labels: { menu: string; close: string } }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  // a new page closes the menu
  const [seenPath, setSeenPath] = useState(path);
  if (seenPath !== path) { setSeenPath(path); setOpen(false); }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div className="lg:hidden">
      <IconButton label={open ? labels.close : labels.menu} variant="ghost" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} icon={open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />} />
      <div id="mobile-menu" hidden={!open} className="absolute inset-x-0 top-full animate-fade-in border-b border-border bg-surface shadow-float">
        <ul className="shell py-2">
          {items.map((i) => <li key={i.href} className="border-b border-border last:border-b-0"><Link href={i.href} {...(i.external && { target: '_blank', rel: 'noopener' })} onClick={() => setOpen(false)} className={cn('flex min-h-12 items-center text-base font-medium', active(path, i.href) && 'text-fg-brand')}>{i.label}</Link></li>)}
        </ul>
      </div>
    </div>
  );
}
