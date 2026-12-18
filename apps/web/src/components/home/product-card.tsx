import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

import type { HomeProduct } from '@/lib/catalog';
import { formatBdt } from '@/lib/format';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

/**
 * Mobile-first product card (2-column grid on phones).
 * Price/availability come straight from the API payload — the card performs
 * no pricing/discount computation (strike-through shows compareAt as returned;
 * no percentage badge because discount presentation is OQ-33 OPEN).
 */
export function ProductCard({ product }: { product: HomeProduct }) {
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs transition-[box-shadow,transform] duration-200 hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-secondary/70">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote media host (ImgBB PROPOSED/OQ-19) not configured in next.config; plain img keeps zero-JS/lazy loading + aspect-ratio CLS box
          <img
            src={product.imageUrl}
            alt={product.imageAlt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-full place-items-center text-muted-foreground"
          >
            <ShoppingBag className="size-8" />
          </span>
        )}

        {!product.isAvailable && (
          <span className="absolute left-2 top-2 rounded-full bg-background/95 px-2 py-0.5 text-[10px] font-medium text-foreground shadow-xs">
            {dict.outOfStock}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-0.5 p-2.5 sm:p-3">
        {product.categoryName && (
          <span className="truncate text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {product.categoryName}
          </span>
        )}
        <h3 className="line-clamp-2 text-[13px] font-medium leading-snug text-foreground sm:text-sm">
          {product.name}
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 pt-1.5">
          <span className="text-sm font-semibold text-foreground sm:text-[15px]">
            {formatBdt(product.pricePoisha, DEFAULT_LOCALE)}
          </span>
          {typeof product.compareAtPoisha === 'number' && (
            <span className="text-[11px] text-muted-foreground line-through">
              {formatBdt(product.compareAtPoisha, DEFAULT_LOCALE)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
