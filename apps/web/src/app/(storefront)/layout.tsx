import { Suspense, type ReactNode } from 'react';

import { SiteHeader } from '@/components/layout/site-header';
import { SiteHeaderWithPathname } from '@/components/layout/site-header-pathname';
import { getNavCategories } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

/**
 * Public storefront shell: skip link + navbar + main slot.
 * Admin routes will live under their own `/admin` subtree/layout later
 * (WEB-ARCHITECTURE §1) and must not inherit the customer navbar.
 */
export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const dict = getDictionary(DEFAULT_LOCALE);
  const categories = await getNavCategories();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {dict.skipToContent}
      </a>
      {/* Static fallback prerenders the full navbar; active-link state streams
          in once usePathname() resolves for dynamic routes (category/[slug]). */}
      <Suspense fallback={<SiteHeader categories={categories} />}>
        <SiteHeaderWithPathname categories={categories} />
      </Suspense>
      {/* Bottom padding clears the fixed mobile bottom navigation (4rem) + safe area. */}
      <main
        id="main-content"
        className="flex flex-1 flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0"
      >
        {children}
      </main>
    </div>
  );
}
