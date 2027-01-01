'use client';

import { useEffect } from 'react';
import { gaSearch } from '@/lib/ga-events';

/** GA4 `search`, on the same terms as our own count in the API: two letters or more, the first page of results. */
export function SearchEvent({ term }: { term: string }) {
  useEffect(() => { gaSearch(term.toLowerCase()); }, [term]);
  return null;
}
