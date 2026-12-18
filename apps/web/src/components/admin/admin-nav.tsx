'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FolderTree, LayoutDashboard, Package, Tag } from 'lucide-react';

import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { cn } from '@/lib/utils';

/** Admin sidebar navigation (desktop column, horizontal scroll on small screens). */
export function AdminNav() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const pathname = usePathname();

  const items = [
    { href: '/admin', label: dict.adminDashboardShort, icon: LayoutDashboard, exact: true },
    { href: '/admin/catalog/products', label: dict.adminProducts, icon: Package },
    { href: '/admin/catalog/categories', label: dict.adminCategories, icon: FolderTree },
    { href: '/admin/catalog/brands', label: dict.adminBrands, icon: Tag },
  ];

  return (
    <nav
      aria-label={dict.adminDashboard}
      className="flex gap-1 overflow-x-auto border-b border-border/70 p-2 lg:flex-col lg:border-b-0 lg:border-r lg:p-0 lg:pr-3"
    >
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active
                ? 'bg-secondary text-secondary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
