'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  Heart,
  Home,
  LayoutGrid,
  Search,
  ShoppingBag,
  Truck,
  User,
} from 'lucide-react';

import type { NavCategory } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/lib/strings';
import { cn } from '@/lib/utils';

interface SiteHeaderProps {
  categories: NavCategory[];
  /** Current pathname for active-link state; empty during the static fallback. */
  pathname?: string;
  locale?: Locale;
}

/**
 * Storefront navigation — responsive pattern (MOBILE-FIRST-DESIGN MF-01/MF-03,
 * discovery 12 §1 routes; owner-directed pattern 2026-12-18):
 * - < 1024px (phones/small screens): compact top app bar (brand + search +
 *   wishlist) and a fixed BOTTOM navigation bar (Home, Shop, Cart, Track,
 *   Account) — thumb-reachable, >= 44px targets, safe-area aware.
 * - >= 1024px (website/desktop): top navbar with inline primary nav, shop
 *   disclosure (API categories), search field and action icons.
 * Copy comes from the dictionary (OQ-05 locale seam); no business numbers here.
 */
export function SiteHeader({
  categories,
  pathname = '',
  locale = DEFAULT_LOCALE,
}: SiteHeaderProps) {
  const dict = getDictionary(locale);

  const [shopOpen, setShopOpen] = useState(false);
  const shopRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const isShopSection =
    pathname.startsWith('/shop') ||
    pathname.startsWith('/category') ||
    pathname.startsWith('/search');

  // Desktop shop disclosure: close on outside pointer down or Escape.
  useEffect(() => {
    if (!shopOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (shopRef.current && !shopRef.current.contains(event.target as Node)) {
        setShopOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShopOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [shopOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-2 px-4 sm:px-6 lg:h-[4.5rem] lg:gap-3 lg:px-8">
          <BrandMark label={dict.brandHome} name={dict.siteName} />

          {/* Desktop primary navigation (hidden on small screens — bottom bar owns mobile nav) */}
          <nav aria-label={dict.primaryNav} className="ml-4 hidden items-center gap-1 lg:flex">
            <NavLink href="/" active={isActive('/', true)}>
              {dict.home}
            </NavLink>

            <div ref={shopRef} className="relative">
              <button
                type="button"
                onClick={() => setShopOpen((open) => !open)}
                aria-expanded={shopOpen}
                aria-controls="shop-menu"
                className={cn(
                  'inline-flex h-11 items-center gap-1 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isShopSection || shopOpen
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                )}
              >
                {dict.shop}
                <ChevronDown
                  className={cn(
                    'size-4 transition-transform duration-200',
                    shopOpen && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>

              {shopOpen && (
                <div
                  id="shop-menu"
                  className="absolute left-0 top-full z-50 mt-2 w-64 origin-top-left rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95 duration-150"
                >
                  <Link
                    href="/shop"
                    onClick={() => setShopOpen(false)}
                    className="flex min-h-11 items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {dict.allProducts}
                    <span aria-hidden="true">→</span>
                  </Link>

                  {categories.length > 0 && (
                    <>
                      <div className="my-1 h-px bg-border" role="presentation" />
                      <p className="px-3 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                        {dict.categories}
                      </p>
                      <ul>
                        {categories.map((category) => (
                          <li key={category.id}>
                            <Link
                              href={`/category/${category.slug}`}
                              onClick={() => setShopOpen(false)}
                              className="flex min-h-11 items-center rounded-lg px-3 text-sm text-foreground/90 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {category.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {categories.length === 0 && (
                    <p className="px-3 py-2 text-sm text-muted-foreground">{dict.noCategories}</p>
                  )}
                </div>
              )}
            </div>

            <NavLink href="/track" active={isActive('/track')}>
              {dict.trackOrder}
            </NavLink>
          </nav>

          {/* Desktop search */}
          <form
            action="/search"
            method="get"
            role="search"
            className="ml-auto hidden min-w-0 flex-1 lg:block lg:max-w-sm"
          >
            <label htmlFor="site-search-desktop" className="sr-only">
              {dict.searchLabel}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="site-search-desktop"
                name="q"
                type="search"
                autoComplete="off"
                placeholder={dict.searchPlaceholder}
                className="h-10 w-full rounded-full border border-input bg-secondary/60 pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-ring/50"
              />
            </div>
          </form>

          {/* Action icons: mobile = search + wishlist; desktop = wishlist + account + cart */}
          <div className="ml-auto flex items-center gap-0.5 lg:ml-2">
            <IconLink
              href="/search"
              label={dict.search}
              active={pathname === '/search'}
              className="lg:hidden"
            >
              <Search className="size-5" aria-hidden="true" />
            </IconLink>
            <IconLink href="/wishlist" label={dict.wishlist} active={isActive('/wishlist')}>
              <Heart className="size-5" aria-hidden="true" />
            </IconLink>
            <IconLink
              href="/account"
              label={dict.account}
              active={isActive('/account')}
              className="hidden lg:inline-flex"
            >
              <User className="size-5" aria-hidden="true" />
            </IconLink>
            <IconLink
              href="/cart"
              label={dict.cart}
              active={isActive('/cart')}
              className="hidden lg:inline-flex"
            >
              <ShoppingBag className="size-5" aria-hidden="true" />
            </IconLink>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation (AliExpress-style) — small screens only */}
      <nav
        aria-label={dict.mobileNav}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md supports-[backdrop-filter]:bg-background/85 lg:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
          <BottomNavLink href="/" label={dict.home} active={isActive('/', true)}>
            <Home className="size-[22px]" aria-hidden="true" />
          </BottomNavLink>
          <BottomNavLink
            href="/shop"
            label={dict.shop}
            active={pathname.startsWith('/shop') || pathname.startsWith('/category')}
          >
            <LayoutGrid className="size-[22px]" aria-hidden="true" />
          </BottomNavLink>
          <BottomNavLink href="/cart" label={dict.cart} active={isActive('/cart')}>
            <ShoppingBag className="size-[22px]" aria-hidden="true" />
          </BottomNavLink>
          <BottomNavLink href="/track" label={dict.trackShort} active={isActive('/track')}>
            <Truck className="size-[22px]" aria-hidden="true" />
          </BottomNavLink>
          <BottomNavLink
            href="/account"
            label={dict.account}
            active={isActive('/account') || isActive('/wishlist')}
          >
            <User className="size-[22px]" aria-hidden="true" />
          </BottomNavLink>
        </ul>
      </nav>
    </>
  );
}

function BrandMark({ label, name }: { label: string; name: string }) {
  return (
    <Link
      href="/"
      aria-label={label}
      className="inline-flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        aria-hidden="true"
        className="grid size-8 place-items-center rounded-lg bg-primary text-base font-bold leading-none text-primary-foreground"
      >
        {name.charAt(0)}
      </span>
      <span className="text-[1.3rem] font-semibold uppercase leading-none tracking-[0.22em] text-foreground">
        {name}
      </span>
    </Link>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'inline-flex h-11 items-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active
          ? 'bg-secondary text-secondary-foreground'
          : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
      )}
    >
      {children}
    </Link>
  );
}

function IconLink({
  href,
  label,
  active,
  className,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active && 'bg-secondary',
        className,
      )}
    >
      {children}
    </Link>
  );
}

function BottomNavLink({
  href,
  label,
  active,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <li className="h-full">
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative flex h-full min-h-11 flex-col items-center justify-center gap-1 px-0.5 text-[10px] font-medium leading-none transition-colors focus-visible:bg-accent focus-visible:outline-none sm:text-[11px]',
          active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-0 h-0.5 w-8 rounded-full bg-primary transition-opacity',
            active ? 'opacity-100' : 'opacity-0',
          )}
        />
        {children}
        <span className="max-w-full truncate">{label}</span>
      </Link>
    </li>
  );
}
