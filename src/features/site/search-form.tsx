'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { TextInput } from '@astryxdesign/core/TextInput';
import type { Locale, Messages } from '@/lib/i18n';
import { Search } from '@/ui/icons/lucide';

/**
 * Site search as a plain GET form around Astryx parts: the input carries name="q" from the server render,
 * so submitting works before the page hydrates.
 */
export function SearchForm({ locale, m, className, isCompact = false, initial = '' }: { locale: Locale; m: Pick<Messages, 'heroSearch' | 'searchTitle' | 'searchBtn'>; className?: string; isCompact?: boolean; initial?: string }) {
  const [q, setQ] = useState(initial);
  const path = usePathname();
  // the search page has its own large field; a second one in the header would repeat it
  if (isCompact && path === `/${locale}/search`) return null;
  return (
    <form action={`/${locale}/search`} method="get" role="search" className={className}>
      <HStack gap={2} align="center">
        <span className="min-w-0 flex-1">
          <TextInput type="search" size={isCompact ? 'md' : 'lg'} label={m.searchTitle} isLabelHidden placeholder={m.heroSearch} value={q} onChange={setQ} htmlName="q" startIcon={<Search className="size-5" aria-hidden />} autoComplete="off" />
        </span>
        {/* in the header the field submits on Enter, as TapTap's does */}
        {!isCompact && <Button type="submit" label={m.searchBtn} variant="primary" size="lg" />}
      </HStack>
    </form>
  );
}
