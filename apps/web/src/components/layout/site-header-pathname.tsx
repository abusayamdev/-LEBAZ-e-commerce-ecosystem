'use client';

import { usePathname } from 'next/navigation';

import { SiteHeader } from './site-header';
import type { NavCategory } from '@/lib/catalog';

/**
 * Runtime pathname reader for the navbar active state.
 * Kept separate from SiteHeader so the server layout can stream it inside a
 * <Suspense> boundary (Next 16 Cache Components / PPR): the static header
 * shell prerenders as the fallback, then active links hydrate with the path.
 */
export function SiteHeaderWithPathname({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  return <SiteHeader categories={categories} pathname={pathname} />;
}
